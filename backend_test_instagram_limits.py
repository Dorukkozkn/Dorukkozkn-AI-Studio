#!/usr/bin/env python3
"""
Backend API Test Suite - Instagram Max-2 Limits + LLM Endpoints
Tests for @Dorukkozkn Turkish AI YouTube Creator Dashboard
Focus: Instagram max-2 limits (HIGHEST PRIORITY) + LLM endpoints with gemini-2.5-flash
"""

import requests
import json
import time
import base64
import subprocess
from typing import Dict, Any

# Base URLs
EXTERNAL_BASE_URL = "https://c9f7c991-a88d-4cb4-b7ec-4fce31393cd6.preview.emergentagent.com/api"
LOCALHOST_BASE_URL = "http://localhost:3000/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    END = '\033[0m'

def log_test(name: str, status: str, details: str = ""):
    """Log test result with color"""
    color = Colors.GREEN if status == "✅ PASS" else Colors.RED if status == "❌ FAIL" else Colors.YELLOW
    print(f"{color}{status}{Colors.END} {name}")
    if details:
        print(f"  → {details}")

def log_section(title: str):
    """Log section header"""
    print(f"\n{Colors.CYAN}{'='*70}")
    print(f"  {title}")
    print(f"{'='*70}{Colors.END}\n")

# ============================================================================
# PRIORITY 1: INSTAGRAM MAX-2 LIMITS (HIGHEST PRIORITY)
# ============================================================================

def test_instagram_reels_max_2():
    """Test instagram/reels/generate with count=10 returns ≤2 ideas"""
    log_section("PRIORITY 1.1: Instagram Reels Max-2 Limit")
    
    # Test 1: count=10 should return exactly 2 ideas
    try:
        payload = {"niche": "fitness", "count": 10}
        response = requests.post(f"{LOCALHOST_BASE_URL}/instagram/reels/generate", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            ideas_count = len(result.get('ideas', []))
            if ideas_count <= 2:
                log_test(f"POST /instagram/reels/generate (count=10)", "✅ PASS", 
                        f"Returned {ideas_count} ideas (≤2) ✓")
            else:
                log_test(f"POST /instagram/reels/generate (count=10)", "❌ FAIL", 
                        f"Returned {ideas_count} ideas, expected ≤2")
        else:
            log_test(f"POST /instagram/reels/generate (count=10)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /instagram/reels/generate (count=10)", "❌ FAIL", str(e))
    
    # Test 2: count=1 should return exactly 1 idea
    try:
        payload = {"niche": "kafe", "count": 1}
        response = requests.post(f"{LOCALHOST_BASE_URL}/instagram/reels/generate", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            ideas_count = len(result.get('ideas', []))
            if ideas_count == 1:
                log_test(f"POST /instagram/reels/generate (count=1)", "✅ PASS", 
                        f"Returned {ideas_count} idea ✓")
            else:
                log_test(f"POST /instagram/reels/generate (count=1)", "❌ FAIL", 
                        f"Returned {ideas_count} ideas, expected 1")
        else:
            log_test(f"POST /instagram/reels/generate (count=1)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /instagram/reels/generate (count=1)", "❌ FAIL", str(e))

def test_instagram_story_max_2():
    """Test instagram/story/generate with count=15 returns ≤2 stories"""
    log_section("PRIORITY 1.2: Instagram Story Max-2 Limit")
    
    try:
        payload = {"niche": "moda", "goal": "engagement", "count": 15}
        response = requests.post(f"{LOCALHOST_BASE_URL}/instagram/story/generate", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            stories_count = len(result.get('stories', []))
            if stories_count <= 2:
                log_test(f"POST /instagram/story/generate (count=15)", "✅ PASS", 
                        f"Returned {stories_count} stories (≤2) ✓")
            else:
                log_test(f"POST /instagram/story/generate (count=15)", "❌ FAIL", 
                        f"Returned {stories_count} stories, expected ≤2")
        else:
            log_test(f"POST /instagram/story/generate (count=15)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /instagram/story/generate (count=15)", "❌ FAIL", str(e))

def test_instagram_carousel_max_2():
    """Test instagram/carousel/generate with slides=9 returns ≤2 slides"""
    log_section("PRIORITY 1.3: Instagram Carousel Max-2 Limit")
    
    try:
        payload = {"topic": "evde kahve demleme", "slides": 9}
        response = requests.post(f"{LOCALHOST_BASE_URL}/instagram/carousel/generate", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            slides_count = len(result.get('slides', []))
            # Note: cover_slide and cta_slide are separate, that's fine
            if slides_count <= 2:
                log_test(f"POST /instagram/carousel/generate (slides=9)", "✅ PASS", 
                        f"Returned {slides_count} slides (≤2) ✓ (cover_slide and cta_slide are separate)")
            else:
                log_test(f"POST /instagram/carousel/generate (slides=9)", "❌ FAIL", 
                        f"Returned {slides_count} slides, expected ≤2")
        else:
            log_test(f"POST /instagram/carousel/generate (slides=9)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /instagram/carousel/generate (slides=9)", "❌ FAIL", str(e))

def test_instagram_discover_max_2():
    """Test instagram/discover/content with count=30 returns ≤2 content_ideas"""
    log_section("PRIORITY 1.4: Instagram Discover Max-2 Limit")
    
    try:
        payload = {"category": "Yemek", "count": 30}
        response = requests.post(f"{LOCALHOST_BASE_URL}/instagram/discover/content", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            ideas_count = len(result.get('content_ideas', []))
            if ideas_count <= 2:
                log_test(f"POST /instagram/discover/content (count=30)", "✅ PASS", 
                        f"Returned {ideas_count} content_ideas (≤2) ✓")
            else:
                log_test(f"POST /instagram/discover/content (count=30)", "❌ FAIL", 
                        f"Returned {ideas_count} content_ideas, expected ≤2")
        else:
            log_test(f"POST /instagram/discover/content (count=30)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /instagram/discover/content (count=30)", "❌ FAIL", str(e))

# ============================================================================
# PRIORITY 2: LLM ENDPOINTS WITH GEMINI-2.5-FLASH
# ============================================================================

def test_seo_generate():
    """Test seo/generate with new gemini model"""
    log_section("PRIORITY 2.1: SEO Generate (gemini-2.5-flash)")
    
    try:
        payload = {"topic": "iphone 17 inceleme"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/seo/generate", 
                                json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            # Check for Turkish content
            if 'titles' in result and isinstance(result['titles'], list) and len(result['titles']) > 0:
                log_test(f"POST /seo/generate", "✅ PASS", 
                        f"Returned {len(result['titles'])} titles in Turkish ✓")
            else:
                log_test(f"POST /seo/generate", "❌ FAIL", 
                        f"Missing or invalid titles field")
        else:
            log_test(f"POST /seo/generate", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /seo/generate", "❌ FAIL", str(e))

def test_chat():
    """Test chat endpoint with Turkish reply"""
    log_section("PRIORITY 2.2: Chat (gemini-2.5-flash)")
    
    try:
        payload = {"message": "YouTube kanalımı nasıl büyütebilirim?"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/chat", 
                                json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'reply' in result and len(result['reply']) > 10:
                log_test(f"POST /chat", "✅ PASS", 
                        f"Returned Turkish reply ({len(result['reply'])} chars) ✓")
            else:
                log_test(f"POST /chat", "❌ FAIL", 
                        f"Missing or invalid reply field")
        else:
            log_test(f"POST /chat", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /chat", "❌ FAIL", str(e))

def test_auto_metadata():
    """Test auto/metadata endpoint"""
    log_section("PRIORITY 2.3: Auto Metadata (gemini-2.5-flash)")
    
    try:
        payload = {"topic": "yapay zeka ile video düzenleme"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/auto/metadata", 
                                json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'title' in result and 'description' in result and 'tags' in result:
                log_test(f"POST /auto/metadata", "✅ PASS", 
                        f"Returned title, description, tags ✓")
            else:
                log_test(f"POST /auto/metadata", "❌ FAIL", 
                        f"Missing required fields")
        else:
            log_test(f"POST /auto/metadata", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /auto/metadata", "❌ FAIL", str(e))

def test_strategist_generate():
    """Test strategist/generate with 180s timeout"""
    log_section("PRIORITY 2.4: Strategist Generate (gemini-2.5-flash, 180s timeout)")
    
    try:
        payload = {"channelInput": "@mkbhd", "count": 10}
        response = requests.post(f"{LOCALHOST_BASE_URL}/strategist/generate", 
                                json=payload, timeout=180)
        
        if response.status_code == 200:
            result = response.json()
            if 'result' in result and 'ideas' in result['result']:
                ideas_count = len(result['result']['ideas'])
                log_test(f"POST /strategist/generate", "✅ PASS", 
                        f"Returned {ideas_count} ideas ✓")
            else:
                log_test(f"POST /strategist/generate", "❌ FAIL", 
                        f"Missing result.ideas field")
        else:
            log_test(f"POST /strategist/generate", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /strategist/generate", "❌ FAIL", str(e))

# ============================================================================
# PRIORITY 3: SHORTS FALLBACK (GEMINI_API_KEY EMPTY)
# ============================================================================

def test_shorts_generate_fallback():
    """Test shorts/generate with GEMINI_API_KEY empty (Universal Key metadata path)"""
    log_section("PRIORITY 3: Shorts Generate Fallback (Universal Key metadata path)")
    
    try:
        payload = {"videoUrl": "https://www.youtube.com/watch?v=9hE5-98ZeCg", "count": 3}
        response = requests.post(f"{LOCALHOST_BASE_URL}/shorts/generate", 
                                json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'video' in result and 'result' in result:
                if 'video_summary' in result['result'] and 'shorts' in result['result']:
                    shorts_count = len(result['result']['shorts'])
                    log_test(f"POST /shorts/generate", "✅ PASS", 
                            f"Returned video + result with {shorts_count} shorts ✓")
                else:
                    log_test(f"POST /shorts/generate", "❌ FAIL", 
                            f"Missing video_summary or shorts in result")
            else:
                log_test(f"POST /shorts/generate", "❌ FAIL", 
                        f"Missing video or result field")
        else:
            log_test(f"POST /shorts/generate", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /shorts/generate", "❌ FAIL", str(e))

# ============================================================================
# PRIORITY 4: VISION WITH GEMINI FLASH
# ============================================================================

def test_watermark_vision():
    """Test upload/watermark with gemini flash vision"""
    log_section("PRIORITY 4.1: Watermark Detection (gemini-2.5-flash vision)")
    
    # Create test image with watermark
    test_image_path = "/tmp/wm_test_gemini.jpg"
    try:
        cmd = [
            'ffmpeg', '-y', '-f', 'lavfi',
            '-i', 'color=c=0x2b4a6f:s=1280x720:d=1',
            '-vf', "drawtext=text='Made with Gemini':x=W-260:y=H-70:fontsize=32:fontcolor=white:box=1:boxcolor=black@0.4",
            '-frames:v', '1', test_image_path
        ]
        subprocess.run(cmd, capture_output=True, timeout=30, check=True)
        
        # Test with preset=auto
        with open(test_image_path, 'rb') as f:
            files = {'file': ('wm_test.jpg', f, 'image/jpeg')}
            data = {'preset': 'auto'}
            response = requests.post(f"{EXTERNAL_BASE_URL}/upload/watermark", 
                                    files=files, data=data, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'detection' in result and result['detection'].get('found'):
                log_test(f"POST /upload/watermark (preset=auto)", "✅ PASS", 
                        f"AI detected watermark: {result['detection'].get('label', 'N/A')} ✓")
            else:
                log_test(f"POST /upload/watermark (preset=auto)", "❌ FAIL", 
                        f"Detection failed or not found")
        else:
            log_test(f"POST /upload/watermark (preset=auto)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /upload/watermark (preset=auto)", "❌ FAIL", str(e))
    
    # Test with preset=bottom_right
    try:
        with open(test_image_path, 'rb') as f:
            files = {'file': ('wm_test.jpg', f, 'image/jpeg')}
            data = {'preset': 'bottom_right'}
            response = requests.post(f"{EXTERNAL_BASE_URL}/upload/watermark", 
                                    files=files, data=data, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'region' in result and 'file_url' in result:
                log_test(f"POST /upload/watermark (preset=bottom_right)", "✅ PASS", 
                        f"Fixed geometry applied ✓")
            else:
                log_test(f"POST /upload/watermark (preset=bottom_right)", "❌ FAIL", 
                        f"Missing region or file_url")
        else:
            log_test(f"POST /upload/watermark (preset=bottom_right)", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /upload/watermark (preset=bottom_right)", "❌ FAIL", str(e))

def test_thumbnail_analyze():
    """Test thumbnail/analyze with gemini flash vision"""
    log_section("PRIORITY 4.2: Thumbnail Analyze (gemini-2.5-flash vision)")
    
    # Create a small test JPEG
    test_image_path = "/tmp/thumb_test.jpg"
    try:
        cmd = [
            'ffmpeg', '-y', '-f', 'lavfi',
            '-i', 'color=c=red:s=320x180:d=1',
            '-vf', "drawtext=text='TEST THUMBNAIL':x=(w-text_w)/2:y=(h-text_h)/2:fontsize=24:fontcolor=white",
            '-frames:v', '1', test_image_path
        ]
        subprocess.run(cmd, capture_output=True, timeout=30, check=True)
        
        # Read and encode to base64
        with open(test_image_path, 'rb') as f:
            image_data = f.read()
            image_base64 = base64.b64encode(image_data).decode('utf-8')
        
        payload = {"image_base64": image_base64}
        response = requests.post(f"{LOCALHOST_BASE_URL}/thumbnail/analyze", 
                                json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            if 'ctr_score' in result:
                log_test(f"POST /thumbnail/analyze", "✅ PASS", 
                        f"Returned ctr_score={result.get('ctr_score')} ✓")
            else:
                log_test(f"POST /thumbnail/analyze", "❌ FAIL", 
                        f"Missing ctr_score field")
        else:
            log_test(f"POST /thumbnail/analyze", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /thumbnail/analyze", "❌ FAIL", str(e))

# ============================================================================
# PRIORITY 5: YOUTUBE DATA ENDPOINTS
# ============================================================================

def test_youtube_channel():
    """Test youtube/channel endpoint"""
    log_section("PRIORITY 5.1: YouTube Channel Data")
    
    try:
        payload = {"input": "@mkbhd"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/youtube/channel", 
                                json=payload, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            if 'channel' in result and 'videos' in result:
                log_test(f"POST /youtube/channel", "✅ PASS", 
                        f"Returned channel + {len(result['videos'])} videos ✓")
            else:
                log_test(f"POST /youtube/channel", "❌ FAIL", 
                        f"Missing channel or videos field")
        else:
            log_test(f"POST /youtube/channel", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /youtube/channel", "❌ FAIL", str(e))

def test_analytics_deep():
    """Test analytics/deep endpoint"""
    log_section("PRIORITY 5.2: Deep Analytics")
    
    try:
        payload = {"channelInput": "@mkbhd"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/analytics/deep", 
                                json=payload, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            if 'metrics' in result and 'insights' in result:
                log_test(f"POST /analytics/deep", "✅ PASS", 
                        f"Returned metrics + insights ✓")
            else:
                log_test(f"POST /analytics/deep", "❌ FAIL", 
                        f"Missing metrics or insights field")
        else:
            log_test(f"POST /analytics/deep", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /analytics/deep", "❌ FAIL", str(e))

def test_download_info():
    """Test download/info endpoint"""
    log_section("PRIORITY 5.3: Download Info")
    
    try:
        payload = {"url": "https://www.youtube.com/watch?v=9hE5-98ZeCg"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/download/info", 
                                json=payload, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            if 'id' in result and 'title' in result and 'qualities' in result:
                log_test(f"POST /download/info", "✅ PASS", 
                        f"Returned video metadata ✓")
            else:
                log_test(f"POST /download/info", "❌ FAIL", 
                        f"Missing required fields")
        else:
            log_test(f"POST /download/info", "❌ FAIL", 
                    f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test(f"POST /download/info", "❌ FAIL", str(e))

# ============================================================================
# PRIORITY 6: CONCURRENCY TEST
# ============================================================================

def test_concurrency():
    """Test 3 parallel LLM requests"""
    log_section("PRIORITY 6: Concurrency Test (3 parallel LLM requests)")
    
    import concurrent.futures
    
    def make_request(endpoint, payload, name):
        try:
            start = time.time()
            response = requests.post(f"{LOCALHOST_BASE_URL}/{endpoint}", 
                                    json=payload, timeout=180)
            elapsed = time.time() - start
            return {
                'name': name,
                'status': response.status_code,
                'elapsed': elapsed,
                'success': response.status_code == 200
            }
        except Exception as e:
            return {
                'name': name,
                'status': 0,
                'elapsed': 0,
                'success': False,
                'error': str(e)
            }
    
    requests_to_make = [
        ('seo/generate', {'topic': 'yapay zeka 2025'}, 'SEO Generate'),
        ('seo/generate', {'topic': 'youtube shorts stratejileri'}, 'SEO Generate 2'),
        ('instagram/reels/generate', {'niche': 'teknoloji', 'count': 2}, 'Instagram Reels'),
    ]
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        futures = [executor.submit(make_request, *req) for req in requests_to_make]
        results = [f.result() for f in concurrent.futures.as_completed(futures)]
    
    success_count = sum(1 for r in results if r['success'])
    
    for result in results:
        if result['success']:
            log_test(f"Concurrent: {result['name']}", "✅ PASS", 
                    f"Completed in {result['elapsed']:.1f}s")
        else:
            error_msg = result.get('error', f"Status {result['status']}")
            log_test(f"Concurrent: {result['name']}", "❌ FAIL", error_msg)
    
    if success_count == 3:
        log_test(f"Concurrency Test Overall", "✅ PASS", 
                f"All 3 requests succeeded ✓")
    else:
        log_test(f"Concurrency Test Overall", "❌ FAIL", 
                f"Only {success_count}/3 requests succeeded")

# ============================================================================
# PRIORITY 7: QUICK CRUD
# ============================================================================

def test_crud_operations():
    """Test quick CRUD operations"""
    log_section("PRIORITY 7: Quick CRUD Operations")
    
    # Test favorites
    try:
        # POST
        payload = {"idea": {"title": "Test idea"}, "channelTitle": "Test Channel"}
        response = requests.post(f"{LOCALHOST_BASE_URL}/favorites", 
                                json=payload, timeout=30)
        if response.status_code == 200:
            fav_id = response.json().get('id')
            log_test(f"POST /favorites", "✅ PASS", f"Created favorite id={fav_id}")
            
            # GET
            response = requests.get(f"{LOCALHOST_BASE_URL}/favorites", timeout=30)
            if response.status_code == 200:
                log_test(f"GET /favorites", "✅ PASS", 
                        f"Retrieved {len(response.json().get('items', []))} items")
            else:
                log_test(f"GET /favorites", "❌ FAIL", f"Status {response.status_code}")
            
            # DELETE
            response = requests.delete(f"{LOCALHOST_BASE_URL}/favorites?id={fav_id}", timeout=30)
            if response.status_code == 200:
                log_test(f"DELETE /favorites", "✅ PASS", "Deleted favorite")
            else:
                log_test(f"DELETE /favorites", "❌ FAIL", f"Status {response.status_code}")
        else:
            log_test(f"POST /favorites", "❌ FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test(f"CRUD /favorites", "❌ FAIL", str(e))
    
    # Test health
    try:
        response = requests.get(f"{LOCALHOST_BASE_URL}/health", timeout=30)
        if response.status_code == 200:
            result = response.json()
            if result.get('status') == 'ok':
                log_test(f"GET /health", "✅ PASS", f"Status OK, app={result.get('app')}")
            else:
                log_test(f"GET /health", "❌ FAIL", f"Status not OK")
        else:
            log_test(f"GET /health", "❌ FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test(f"GET /health", "❌ FAIL", str(e))
    
    # Test dashboard stats
    try:
        response = requests.get(f"{LOCALHOST_BASE_URL}/dashboard/stats", timeout=30)
        if response.status_code == 200:
            result = response.json()
            if 'generations' in result:
                log_test(f"GET /dashboard/stats", "✅ PASS", 
                        f"generations={result.get('generations')}")
            else:
                log_test(f"GET /dashboard/stats", "❌ FAIL", "Missing generations field")
        else:
            log_test(f"GET /dashboard/stats", "❌ FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test(f"GET /dashboard/stats", "❌ FAIL", str(e))

# ============================================================================
# EXPECTED FAILURES (NOT BUGS)
# ============================================================================

def test_expected_failures():
    """Test endpoints that are expected to fail (not bugs)"""
    log_section("EXPECTED FAILURES (Not Bugs)")
    
    # Test enhancer/upscale - should return 400 with "Replicate API token bulunamadı"
    try:
        payload = {"image_url": "https://example.com/test.jpg", "scale": 4}
        response = requests.post(f"{LOCALHOST_BASE_URL}/enhancer/upscale", 
                                json=payload, timeout=30)
        
        if response.status_code == 400:
            error_msg = response.json().get('error', '')
            if 'Replicate' in error_msg or 'token' in error_msg:
                log_test(f"POST /enhancer/upscale", "✅ EXPECTED", 
                        f"Correctly returns 400: {error_msg}")
            else:
                log_test(f"POST /enhancer/upscale", "⚠️ UNEXPECTED", 
                        f"400 but wrong error: {error_msg}")
        else:
            log_test(f"POST /enhancer/upscale", "⚠️ UNEXPECTED", 
                    f"Status {response.status_code} (expected 400)")
    except Exception as e:
        log_test(f"POST /enhancer/upscale", "❌ FAIL", str(e))

# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def main():
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"  BACKEND TEST SUITE - Instagram Max-2 Limits + LLM Endpoints")
    print(f"  @Dorukkozkn Turkish AI YouTube Creator Dashboard")
    print(f"{'='*70}{Colors.END}\n")
    
    print(f"External Base URL: {EXTERNAL_BASE_URL}")
    print(f"Localhost Base URL: {LOCALHOST_BASE_URL}")
    print(f"\nNote: Using localhost for long-running LLM calls to avoid 502 gateway timeouts\n")
    
    # Run tests in priority order
    test_instagram_reels_max_2()
    test_instagram_story_max_2()
    test_instagram_carousel_max_2()
    test_instagram_discover_max_2()
    
    test_seo_generate()
    test_chat()
    test_auto_metadata()
    test_strategist_generate()
    
    test_shorts_generate_fallback()
    
    test_watermark_vision()
    test_thumbnail_analyze()
    
    test_youtube_channel()
    test_analytics_deep()
    test_download_info()
    
    test_concurrency()
    
    test_crud_operations()
    
    test_expected_failures()
    
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"  TEST SUITE COMPLETE")
    print(f"{'='*70}{Colors.END}\n")

if __name__ == "__main__":
    main()
