#!/usr/bin/env python3
"""
Backend API Testing Script for CreatorOS AI Studio
Tests FIX 1, FIX 2, FIX 3 and regression smoke tests
"""
import requests
import time
import json
import sys

BASE_URL = "https://ai-studio-392.preview.emergentagent.com"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def log_test(name, status, details=""):
    """Log test result with color"""
    color = Colors.GREEN if status == "PASS" else Colors.RED if status == "FAIL" else Colors.YELLOW
    print(f"{color}[{status}]{Colors.END} {name}")
    if details:
        print(f"      {details}")

def test_fix1_api_root():
    """FIX 1: Test GET /api and GET /api/ redirect loop fix"""
    print(f"\n{Colors.BLUE}=== FIX 1: GET /api and /api/ redirect loop ==={Colors.END}")
    
    # Test GET /api
    try:
        resp = requests.get(f"{BASE_URL}/api", timeout=10, allow_redirects=False)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('status') == 'ok' and data.get('app') == '@Dorukkozkn':
                log_test("GET /api", "PASS", f"Status: {resp.status_code}, Response: {json.dumps(data)}")
            else:
                log_test("GET /api", "FAIL", f"Status: {resp.status_code}, Expected status:ok and app:@Dorukkozkn, Got: {data}")
        else:
            log_test("GET /api", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("GET /api", "FAIL", f"Error: {str(e)}")
    
    # Test GET /api/
    try:
        resp = requests.get(f"{BASE_URL}/api/", timeout=10, allow_redirects=False)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('status') == 'ok' and data.get('app') == '@Dorukkozkn':
                log_test("GET /api/", "PASS", f"Status: {resp.status_code}, Response: {json.dumps(data)}")
            else:
                log_test("GET /api/", "FAIL", f"Status: {resp.status_code}, Expected status:ok and app:@Dorukkozkn, Got: {data}")
        else:
            log_test("GET /api/", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("GET /api/", "FAIL", f"Error: {str(e)}")

def test_fix2_strategist_job():
    """FIX 2: Test Strategist job-based pattern to avoid gateway timeout"""
    print(f"\n{Colors.BLUE}=== FIX 2: Strategist gateway timeout (job pattern) ==={Colors.END}")
    
    # Test POST /api/strategist/generate
    try:
        payload = {"channelInput": "@MrBeast", "count": 3}
        resp = requests.post(f"{BASE_URL}/api/strategist/generate", json=payload, timeout=10)
        
        if resp.status_code == 202:
            data = resp.json()
            if 'jobId' in data and data.get('status') == 'pending':
                job_id = data['jobId']
                log_test("POST /api/strategist/generate", "PASS", f"Status: 202, JobId: {job_id}, Status: pending")
                
                # Poll for job completion
                max_wait = 180  # 3 minutes
                poll_interval = 3  # 3 seconds
                elapsed = 0
                job_done = False
                
                print(f"      Polling job status (max {max_wait}s)...")
                while elapsed < max_wait:
                    time.sleep(poll_interval)
                    elapsed += poll_interval
                    
                    try:
                        status_resp = requests.get(f"{BASE_URL}/api/strategist/status/{job_id}", timeout=10)
                        if status_resp.status_code == 200:
                            status_data = status_resp.json()
                            current_status = status_data.get('status')
                            progress = status_data.get('progress', '')
                            
                            print(f"      [{elapsed}s] Status: {current_status}, Progress: {progress}")
                            
                            if current_status == 'done':
                                result = status_data.get('result', {})
                                ideas = result.get('result', {}).get('ideas', [])
                                if len(ideas) == 3:
                                    log_test("GET /api/strategist/status/{jobId}", "PASS", f"Job completed, Ideas count: {len(ideas)}")
                                    job_done = True
                                    break
                                else:
                                    log_test("GET /api/strategist/status/{jobId}", "FAIL", f"Job done but ideas count: {len(ideas)}, Expected: 3")
                                    job_done = True
                                    break
                            elif current_status == 'error':
                                error = status_data.get('error', 'Unknown error')
                                log_test("GET /api/strategist/status/{jobId}", "FAIL", f"Job failed with error: {error}")
                                job_done = True
                                break
                        else:
                            log_test("GET /api/strategist/status/{jobId}", "FAIL", f"Status: {status_resp.status_code}, Expected: 200")
                            break
                    except Exception as e:
                        log_test("GET /api/strategist/status/{jobId}", "FAIL", f"Polling error: {str(e)}")
                        break
                
                if not job_done:
                    log_test("GET /api/strategist/status/{jobId}", "FAIL", f"Job did not complete within {max_wait}s")
            else:
                log_test("POST /api/strategist/generate", "FAIL", f"Status: 202 but missing jobId or status. Response: {data}")
        else:
            log_test("POST /api/strategist/generate", "FAIL", f"Status: {resp.status_code}, Expected: 202")
    except Exception as e:
        log_test("POST /api/strategist/generate", "FAIL", f"Error: {str(e)}")
    
    # Test error path: POST without channelInput
    try:
        resp = requests.post(f"{BASE_URL}/api/strategist/generate", json={}, timeout=10)
        if resp.status_code == 400:
            data = resp.json()
            if 'Kanal gerekli' in data.get('error', ''):
                log_test("POST /api/strategist/generate (no channel)", "PASS", f"Status: 400, Error: {data.get('error')}")
            else:
                log_test("POST /api/strategist/generate (no channel)", "FAIL", f"Status: 400 but wrong error message: {data}")
        else:
            log_test("POST /api/strategist/generate (no channel)", "FAIL", f"Status: {resp.status_code}, Expected: 400")
    except Exception as e:
        log_test("POST /api/strategist/generate (no channel)", "FAIL", f"Error: {str(e)}")
    
    # Test error path: GET nonexistent job
    try:
        resp = requests.get(f"{BASE_URL}/api/strategist/status/xxx-nonexistent", timeout=10)
        if resp.status_code == 404:
            data = resp.json()
            if 'Job bulunamadı' in data.get('error', ''):
                log_test("GET /api/strategist/status/nonexistent", "PASS", f"Status: 404, Error: {data.get('error')}")
            else:
                log_test("GET /api/strategist/status/nonexistent", "FAIL", f"Status: 404 but wrong error message: {data}")
        else:
            log_test("GET /api/strategist/status/nonexistent", "FAIL", f"Status: {resp.status_code}, Expected: 404")
    except Exception as e:
        log_test("GET /api/strategist/status/nonexistent", "FAIL", f"Error: {str(e)}")

def test_fix3_429_retry():
    """FIX 3: Test 429 concurrent_request_limit retry mechanism"""
    print(f"\n{Colors.BLUE}=== FIX 3: 429 concurrent_request_limit retry ==={Colors.END}")
    
    # Test POST /api/instagram/caption/generate
    try:
        payload = {
            "topic": "Kahve yapımı ipuçları",
            "tone": "engaging",
            "niche": "yemek",
            "includeHashtags": True
        }
        resp = requests.post(f"{BASE_URL}/api/instagram/caption/generate", json=payload, timeout=60)
        
        if resp.status_code == 200:
            data = resp.json()
            if 'captions' in data:
                log_test("POST /api/instagram/caption/generate", "PASS", f"Status: 200, Captions generated")
            else:
                log_test("POST /api/instagram/caption/generate", "FAIL", f"Status: 200 but no captions in response: {data}")
        else:
            log_test("POST /api/instagram/caption/generate", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("POST /api/instagram/caption/generate", "FAIL", f"Error: {str(e)}")
    
    # Test POST /api/chat
    try:
        payload = {"messages": [{"role": "user", "content": "selam"}]}
        resp = requests.post(f"{BASE_URL}/api/chat", json=payload, timeout=30)
        
        if resp.status_code == 200:
            data = resp.json()
            if 'reply' in data:
                log_test("POST /api/chat", "PASS", f"Status: 200, Reply: {data['reply'][:50]}...")
            else:
                log_test("POST /api/chat", "FAIL", f"Status: 200 but no reply in response: {data}")
        else:
            log_test("POST /api/chat", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("POST /api/chat", "FAIL", f"Error: {str(e)}")

def test_regression_smoke():
    """Regression smoke tests"""
    print(f"\n{Colors.BLUE}=== REGRESSION SMOKE TESTS ==={Colors.END}")
    
    # GET /api/health
    try:
        resp = requests.get(f"{BASE_URL}/api/health", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            log_test("GET /api/health", "PASS", f"Status: 200, Response: {json.dumps(data)}")
        else:
            log_test("GET /api/health", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("GET /api/health", "FAIL", f"Error: {str(e)}")
    
    # GET /api/dashboard/stats
    try:
        resp = requests.get(f"{BASE_URL}/api/dashboard/stats", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            log_test("GET /api/dashboard/stats", "PASS", f"Status: 200, Stats: {json.dumps(data)}")
        else:
            log_test("GET /api/dashboard/stats", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("GET /api/dashboard/stats", "FAIL", f"Error: {str(e)}")
    
    # GET /api/favorites
    try:
        resp = requests.get(f"{BASE_URL}/api/favorites", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            log_test("GET /api/favorites", "PASS", f"Status: 200, Items: {len(data.get('items', []))}")
        else:
            log_test("GET /api/favorites", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("GET /api/favorites", "FAIL", f"Error: {str(e)}")
    
    # POST /api/youtube/channel (ONLY ONCE - quota limit)
    try:
        payload = {"input": "@MrBeast"}
        resp = requests.post(f"{BASE_URL}/api/youtube/channel", json=payload, timeout=15)
        if resp.status_code == 200:
            data = resp.json()
            if 'channel' in data:
                log_test("POST /api/youtube/channel", "PASS", f"Status: 200, Channel: {data['channel'].get('title', 'N/A')}")
            else:
                log_test("POST /api/youtube/channel", "FAIL", f"Status: 200 but no channel in response")
        else:
            log_test("POST /api/youtube/channel", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("POST /api/youtube/channel", "FAIL", f"Error: {str(e)}")
    
    # POST /api/seo/generate
    try:
        payload = {"topic": "kahve"}
        resp = requests.post(f"{BASE_URL}/api/seo/generate", json=payload, timeout=30)
        if resp.status_code == 200:
            data = resp.json()
            if 'titles' in data:
                log_test("POST /api/seo/generate", "PASS", f"Status: 200, Titles count: {len(data.get('titles', []))}")
            else:
                log_test("POST /api/seo/generate", "FAIL", f"Status: 200 but no titles in response")
        else:
            log_test("POST /api/seo/generate", "FAIL", f"Status: {resp.status_code}, Expected: 200")
    except Exception as e:
        log_test("POST /api/seo/generate", "FAIL", f"Error: {str(e)}")

def main():
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Backend API Testing - CreatorOS AI Studio{Colors.END}")
    print(f"{Colors.BLUE}Base URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    # Run all tests
    test_fix1_api_root()
    test_fix2_strategist_job()
    test_fix3_429_retry()
    test_regression_smoke()
    
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing Complete{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}\n")

if __name__ == "__main__":
    main()
