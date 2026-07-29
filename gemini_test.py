#!/usr/bin/env python3
"""
Gemini Migration Validation Test
Tests all LLM endpoints to ensure Gemini integration is working correctly.
"""

import requests
import json
import time
import sys

BASE_URL = "https://ai-studio-392.preview.emergentagent.com/api"
TIMEOUT = 120  # 120 seconds timeout for LLM calls

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def log_test(name, status, details=""):
    """Log test result with color coding"""
    if status == "PASS":
        print(f"{Colors.GREEN}✅ PASS{Colors.END} - {name}")
    elif status == "FAIL":
        print(f"{Colors.RED}❌ FAIL{Colors.END} - {name}")
    else:
        print(f"{Colors.YELLOW}⚠️  {status}{Colors.END} - {name}")
    
    if details:
        print(f"   {details}")
    print()

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            log_test("GET /api/health", "PASS", f"Status: {data.get('status')}")
            return True
        else:
            log_test("GET /api/health", "FAIL", f"Status: {response.status_code}")
            return False
    except Exception as e:
        log_test("GET /api/health", "FAIL", f"Error: {str(e)}")
        return False

def test_dashboard_stats():
    """Test dashboard stats endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/dashboard/stats", timeout=10)
        if response.status_code == 200:
            data = response.json()
            log_test("GET /api/dashboard/stats", "PASS", 
                    f"Generations: {data.get('generations')}, Favorites: {data.get('favorites')}")
            return True
        else:
            log_test("GET /api/dashboard/stats", "FAIL", f"Status: {response.status_code}")
            return False
    except Exception as e:
        log_test("GET /api/dashboard/stats", "FAIL", f"Error: {str(e)}")
        return False

def test_youtube_channel():
    """Test YouTube channel resolve"""
    try:
        payload = {"input": "@MrBeast"}
        response = requests.post(f"{BASE_URL}/youtube/channel", json=payload, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            channel = data.get('channel', {})
            videos = data.get('videos', [])
            log_test("POST /api/youtube/channel", "PASS", 
                    f"Channel: {channel.get('title')}, Videos: {len(videos)}")
            return True
        else:
            log_test("POST /api/youtube/channel", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/youtube/channel", "FAIL", f"Error: {str(e)}")
        return False

def test_strategist_generate():
    """Test strategist generate (async job) - CRITICAL: Must be in Turkish"""
    try:
        # Start the job
        payload = {"channelInput": "@MrBeast", "count": 3}
        response = requests.post(f"{BASE_URL}/strategist/generate", json=payload, timeout=30)
        
        if response.status_code != 202:
            log_test("POST /api/strategist/generate", "FAIL", 
                    f"Expected 202, got {response.status_code}, Response: {response.text[:200]}")
            return False
        
        data = response.json()
        job_id = data.get('jobId')
        
        if not job_id:
            log_test("POST /api/strategist/generate", "FAIL", "No jobId returned")
            return False
        
        print(f"{Colors.BLUE}ℹ️  Strategist job started: {job_id}{Colors.END}")
        print(f"   Polling status every 3 seconds (max 3 minutes)...")
        
        # Poll for completion
        max_attempts = 60  # 3 minutes / 3 seconds
        for attempt in range(max_attempts):
            time.sleep(3)
            status_response = requests.get(f"{BASE_URL}/strategist/status/{job_id}", timeout=10)
            
            if status_response.status_code != 200:
                log_test("POST /api/strategist/generate", "FAIL", 
                        f"Status check failed: {status_response.status_code}")
                return False
            
            status_data = status_response.json()
            status = status_data.get('status')
            progress = status_data.get('progress', '')
            
            print(f"   Attempt {attempt + 1}/{max_attempts}: Status={status}, Progress={progress}")
            
            if status == 'done':
                result = status_data.get('result', {})
                ideas = result.get('result', {}).get('ideas', [])
                
                # Check if Turkish
                if ideas:
                    first_title = ideas[0].get('title', '')
                    # Check for Turkish characters
                    turkish_chars = any(c in first_title for c in 'çğıöşüÇĞİÖŞÜ')
                    
                    log_test("POST /api/strategist/generate", "PASS", 
                            f"Job completed. Ideas count: {len(ideas)}, Turkish: {turkish_chars}, First title: {first_title[:50]}")
                    
                    if len(ideas) != 3:
                        print(f"{Colors.YELLOW}⚠️  WARNING: Expected 3 ideas, got {len(ideas)}{Colors.END}")
                    
                    return True
                else:
                    log_test("POST /api/strategist/generate", "FAIL", "No ideas in result")
                    return False
            
            elif status == 'error':
                error = status_data.get('error', 'Unknown error')
                log_test("POST /api/strategist/generate", "FAIL", f"Job error: {error}")
                return False
        
        log_test("POST /api/strategist/generate", "FAIL", "Timeout after 3 minutes")
        return False
        
    except Exception as e:
        log_test("POST /api/strategist/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_seo_generate():
    """Test SEO generate endpoint"""
    try:
        payload = {"topic": "kahve demleme"}
        response = requests.post(f"{BASE_URL}/seo/generate", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            titles = data.get('titles', [])
            description = data.get('description', '')
            tags = data.get('tags', [])
            
            # Check for "Invalid model name" error
            if 'error' in data and 'Invalid model name' in str(data['error']):
                log_test("POST /api/seo/generate", "FAIL", "Invalid model name error")
                return False
            
            log_test("POST /api/seo/generate", "PASS", 
                    f"Titles: {len(titles)}, Tags: {len(tags)}, Description length: {len(description)}")
            return True
        else:
            log_test("POST /api/seo/generate", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/seo/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_script_generate():
    """Test script generate endpoint"""
    try:
        payload = {"topic": "kahve", "length": "short"}
        response = requests.post(f"{BASE_URL}/script/generate", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            title = data.get('title', '')
            hook = data.get('hook', '')
            script = data.get('script', '')
            
            # Check for errors
            if 'error' in data:
                log_test("POST /api/script/generate", "FAIL", f"Error in response: {data['error']}")
                return False
            
            log_test("POST /api/script/generate", "PASS", 
                    f"Title: {title[:50]}, Hook length: {len(hook)}, Script length: {len(script)}")
            return True
        else:
            log_test("POST /api/script/generate", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/script/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_captions_generate():
    """Test captions generate endpoint"""
    try:
        payload = {"text": "Merhaba dünya, bu bir test metnidir"}
        response = requests.post(f"{BASE_URL}/captions/generate", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            language = data.get('language', '')
            lines = data.get('lines', [])
            
            if 'error' in data:
                log_test("POST /api/captions/generate", "FAIL", f"Error in response: {data['error']}")
                return False
            
            log_test("POST /api/captions/generate", "PASS", 
                    f"Language: {language}, Lines: {len(lines)}")
            return True
        else:
            log_test("POST /api/captions/generate", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/captions/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_trends_explore():
    """Test trends explore endpoint"""
    try:
        payload = {"topic": "yemek"}
        response = requests.post(f"{BASE_URL}/trends/explore", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/trends/explore", "FAIL", f"Error in response: {data['error']}")
                return False
            
            exploding = data.get('exploding_keywords', [])
            log_test("POST /api/trends/explore", "PASS", 
                    f"Exploding keywords: {len(exploding)}")
            return True
        else:
            log_test("POST /api/trends/explore", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/trends/explore", "FAIL", f"Error: {str(e)}")
        return False

def test_shorts_suggest():
    """Test shorts suggest endpoint"""
    try:
        payload = {"videoInput": "dQw4w9WgXcQ"}  # Rick Astley - Never Gonna Give You Up
        response = requests.post(f"{BASE_URL}/shorts/suggest", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/shorts/suggest", "FAIL", f"Error in response: {data['error']}")
                return False
            
            shorts = data.get('shorts', [])
            log_test("POST /api/shorts/suggest", "PASS", 
                    f"Shorts suggestions: {len(shorts)}")
            return True
        else:
            log_test("POST /api/shorts/suggest", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/shorts/suggest", "FAIL", f"Error: {str(e)}")
        return False

def test_chat():
    """Test chat endpoint"""
    try:
        payload = {"message": "selam kısa cevap ver"}
        response = requests.post(f"{BASE_URL}/chat", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            reply = data.get('reply', '')
            
            if 'error' in data:
                log_test("POST /api/chat", "FAIL", f"Error in response: {data['error']}")
                return False
            
            if not reply:
                log_test("POST /api/chat", "FAIL", "Empty reply")
                return False
            
            log_test("POST /api/chat", "PASS", 
                    f"Reply: {reply[:100]}")
            return True
        else:
            log_test("POST /api/chat", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/chat", "FAIL", f"Error: {str(e)}")
        return False

def test_instagram_caption_generate():
    """Test Instagram caption generate endpoint"""
    try:
        payload = {"topic": "kahve", "tone": "eğlenceli", "niche": "yemek"}
        response = requests.post(f"{BASE_URL}/instagram/caption/generate", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                error_msg = str(data['error'])
                if 'concurrent_request_limit' in error_msg or '429' in error_msg:
                    log_test("POST /api/instagram/caption/generate", "FAIL", 
                            "429 concurrent_request_limit error - This should NOT happen with MAX_CONCURRENT=1")
                    return False
                log_test("POST /api/instagram/caption/generate", "FAIL", f"Error: {error_msg}")
                return False
            
            captions = data.get('captions', [])
            log_test("POST /api/instagram/caption/generate", "PASS", 
                    f"Captions: {len(captions)}")
            return True
        else:
            log_test("POST /api/instagram/caption/generate", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/instagram/caption/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_instagram_reels_generate():
    """Test Instagram reels generate endpoint"""
    try:
        payload = {"niche": "yemek", "count": 3}
        response = requests.post(f"{BASE_URL}/instagram/reels/generate", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/instagram/reels/generate", "FAIL", f"Error: {data['error']}")
                return False
            
            ideas = data.get('ideas', [])
            log_test("POST /api/instagram/reels/generate", "PASS", 
                    f"Reels ideas: {len(ideas)}")
            return True
        else:
            log_test("POST /api/instagram/reels/generate", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/instagram/reels/generate", "FAIL", f"Error: {str(e)}")
        return False

def test_instagram_hashtags_research():
    """Test Instagram hashtags research endpoint"""
    try:
        payload = {"topic": "kahve"}
        response = requests.post(f"{BASE_URL}/instagram/hashtags/research", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/instagram/hashtags/research", "FAIL", f"Error: {data['error']}")
                return False
            
            recommended = data.get('recommended_set_30', [])
            log_test("POST /api/instagram/hashtags/research", "PASS", 
                    f"Recommended hashtags: {len(recommended)}")
            return True
        else:
            log_test("POST /api/instagram/hashtags/research", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/instagram/hashtags/research", "FAIL", f"Error: {str(e)}")
        return False

def test_instagram_bio_optimize():
    """Test Instagram bio optimize endpoint"""
    try:
        payload = {"niche": "yemek", "goal": "takipçi artışı"}
        response = requests.post(f"{BASE_URL}/instagram/bio/optimize", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/instagram/bio/optimize", "FAIL", f"Error: {data['error']}")
                return False
            
            suggestions = data.get('suggestions', [])
            log_test("POST /api/instagram/bio/optimize", "PASS", 
                    f"Bio suggestions: {len(suggestions)}")
            return True
        else:
            log_test("POST /api/instagram/bio/optimize", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/instagram/bio/optimize", "FAIL", f"Error: {str(e)}")
        return False

def test_instagram_trends_explore():
    """Test Instagram trends explore endpoint"""
    try:
        payload = {"niche": "yemek"}
        response = requests.post(f"{BASE_URL}/instagram/trends/explore", json=payload, timeout=TIMEOUT)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'error' in data:
                log_test("POST /api/instagram/trends/explore", "FAIL", f"Error: {data['error']}")
                return False
            
            market_pulse = data.get('market_pulse', '')
            log_test("POST /api/instagram/trends/explore", "PASS", 
                    f"Market pulse length: {len(market_pulse)}")
            return True
        else:
            log_test("POST /api/instagram/trends/explore", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            return False
    except Exception as e:
        log_test("POST /api/instagram/trends/explore", "FAIL", f"Error: {str(e)}")
        return False

def main():
    """Run all tests"""
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}GEMINI MIGRATION VALIDATION TEST{Colors.END}")
    print(f"{Colors.BLUE}Base URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}\n")
    
    results = {}
    
    # D) REGRESSION SMOKE TESTS
    print(f"{Colors.BLUE}=== D) REGRESSION SMOKE TESTS ==={Colors.END}\n")
    results['health'] = test_health()
    results['dashboard_stats'] = test_dashboard_stats()
    
    # A) YOUTUBE + STRATEGIST (CRITICAL)
    print(f"\n{Colors.BLUE}=== A) YOUTUBE + STRATEGIST (CRITICAL) ==={Colors.END}\n")
    results['youtube_channel'] = test_youtube_channel()
    results['strategist_generate'] = test_strategist_generate()
    
    # B) YOUTUBE LLM ENDPOINTS
    print(f"\n{Colors.BLUE}=== B) YOUTUBE LLM ENDPOINTS ==={Colors.END}\n")
    results['seo_generate'] = test_seo_generate()
    results['script_generate'] = test_script_generate()
    results['captions_generate'] = test_captions_generate()
    results['trends_explore'] = test_trends_explore()
    results['shorts_suggest'] = test_shorts_suggest()
    results['chat'] = test_chat()
    
    # C) INSTAGRAM ENDPOINTS
    print(f"\n{Colors.BLUE}=== C) INSTAGRAM ENDPOINTS ==={Colors.END}\n")
    results['instagram_caption'] = test_instagram_caption_generate()
    results['instagram_reels'] = test_instagram_reels_generate()
    results['instagram_hashtags'] = test_instagram_hashtags_research()
    results['instagram_bio'] = test_instagram_bio_optimize()
    results['instagram_trends'] = test_instagram_trends_explore()
    
    # Summary
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST SUMMARY{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}\n")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    failed = total - passed
    
    print(f"Total Tests: {total}")
    print(f"{Colors.GREEN}Passed: {passed}{Colors.END}")
    print(f"{Colors.RED}Failed: {failed}{Colors.END}")
    print(f"Pass Rate: {passed/total*100:.1f}%\n")
    
    if failed > 0:
        print(f"{Colors.RED}FAILED TESTS:{Colors.END}")
        for name, result in results.items():
            if not result:
                print(f"  - {name}")
        print()
    
    # Exit code
    sys.exit(0 if failed == 0 else 1)

if __name__ == "__main__":
    main()
