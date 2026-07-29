#!/usr/bin/env python3
"""
LLM Retry & Concurrency Limiter Test
Tests the fix for 429 concurrent_request_limit errors
"""
import requests
import time
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime

BASE_URL = "https://github-installer-5.preview.emergentagent.com/api"

def log(msg):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}")

def test_sequential_call():
    """Test 1: Sequential call - should work without issues"""
    log("=" * 60)
    log("TEST 1: SEQUENTIAL CALL")
    log("=" * 60)
    
    try:
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/instagram/reels/generate",
            json={"niche": "kebap", "count": 2},
            timeout=120
        )
        elapsed = time.time() - start
        
        log(f"Status: {response.status_code}")
        log(f"Time: {elapsed:.2f}s")
        
        if response.status_code == 200:
            data = response.json()
            if "ideas" in data and len(data["ideas"]) > 0:
                idea = data["ideas"][0]
                log(f"✅ SUCCESS: Got {len(data['ideas'])} ideas")
                log(f"   - Title: {idea.get('title', 'N/A')[:60]}")
                log(f"   - Has hook_variants: {'hook_variants' in idea}")
                log(f"   - Has cta_variants: {'cta_variants' in idea}")
                return True
            else:
                log(f"❌ FAIL: No ideas in response")
                return False
        else:
            log(f"❌ FAIL: Status {response.status_code}")
            log(f"   Response: {response.text[:200]}")
            return False
            
    except Exception as e:
        log(f"❌ EXCEPTION: {str(e)}")
        return False

def make_concurrent_request(endpoint, payload, name):
    """Helper function to make a single request"""
    try:
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/{endpoint}",
            json=payload,
            timeout=180  # Extended timeout for queued requests
        )
        elapsed = time.time() - start
        
        return {
            "name": name,
            "status": response.status_code,
            "elapsed": elapsed,
            "success": response.status_code == 200,
            "response": response.json() if response.status_code == 200 else response.text[:200]
        }
    except Exception as e:
        return {
            "name": name,
            "status": 0,
            "elapsed": 0,
            "success": False,
            "error": str(e)
        }

def test_concurrent_calls():
    """Test 2: Concurrent calls - THE MOST IMPORTANT TEST"""
    log("\n" + "=" * 60)
    log("TEST 2: CONCURRENT CALLS (4 PARALLEL REQUESTS)")
    log("=" * 60)
    log("This simulates rate limit scenario - all should succeed eventually")
    
    requests_config = [
        ("instagram/reels/generate", {"niche": "kafe", "count": 2}, "Reels Generate"),
        ("instagram/caption/generate", {"topic": "kahve"}, "Caption Generate"),
        ("instagram/trends/explore", {"niche": "moda"}, "Trends Explore"),
        ("instagram/discover/content", {"category": "Yemek", "subtopic": "pizza", "count": 2}, "Discover Content")
    ]
    
    log(f"Starting {len(requests_config)} parallel requests at {datetime.now().strftime('%H:%M:%S')}")
    
    results = []
    with ThreadPoolExecutor(max_workers=4) as executor:
        futures = [
            executor.submit(make_concurrent_request, endpoint, payload, name)
            for endpoint, payload, name in requests_config
        ]
        
        for future in as_completed(futures):
            result = future.result()
            results.append(result)
            status_icon = "✅" if result["success"] else "❌"
            log(f"{status_icon} {result['name']}: Status {result['status']}, Time: {result['elapsed']:.2f}s")
    
    # Analyze results
    log("\n" + "-" * 60)
    log("CONCURRENT TEST RESULTS:")
    log("-" * 60)
    
    success_count = sum(1 for r in results if r["success"])
    fail_count = len(results) - success_count
    avg_time = sum(r["elapsed"] for r in results) / len(results)
    
    log(f"Total requests: {len(results)}")
    log(f"✅ Successful: {success_count}")
    log(f"❌ Failed: {fail_count}")
    log(f"Average response time: {avg_time:.2f}s")
    
    # Check for 429 errors
    has_429 = any(r["status"] == 429 for r in results)
    has_500 = any(r["status"] == 500 for r in results)
    
    if has_429:
        log("⚠️  WARNING: Found 429 errors - retry mechanism may not be working")
    if has_500:
        log("⚠️  WARNING: Found 500 errors - check backend logs")
    
    # Detailed failure info
    if fail_count > 0:
        log("\nFailed requests details:")
        for r in results:
            if not r["success"]:
                log(f"  - {r['name']}: Status {r['status']}")
                if "error" in r:
                    log(f"    Error: {r['error']}")
                elif "response" in r:
                    log(f"    Response: {r['response']}")
    
    return success_count == len(results)

def test_chat_endpoint():
    """Test 3: Chat endpoint"""
    log("\n" + "=" * 60)
    log("TEST 3: CHAT ENDPOINT")
    log("=" * 60)
    
    try:
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/instagram/chat",
            json={"message": "kısaca kendini tanıt"},
            timeout=60
        )
        elapsed = time.time() - start
        
        log(f"Status: {response.status_code}")
        log(f"Time: {elapsed:.2f}s")
        
        if response.status_code == 200:
            data = response.json()
            reply = data.get("reply", "")
            log(f"✅ SUCCESS: Got reply")
            log(f"   Reply preview: {reply[:150]}...")
            
            # Check if it mentions Clavis AI
            if "Clavis" in reply or "clavis" in reply.lower():
                log(f"   ✅ Mentions 'Clavis AI'")
            else:
                log(f"   ⚠️  Does not mention 'Clavis AI'")
            
            return True
        else:
            log(f"❌ FAIL: Status {response.status_code}")
            log(f"   Response: {response.text[:200]}")
            return False
            
    except Exception as e:
        log(f"❌ EXCEPTION: {str(e)}")
        return False

def test_youtube_regression():
    """Test 4: YouTube endpoints (regression test)"""
    log("\n" + "=" * 60)
    log("TEST 4: YOUTUBE REGRESSION")
    log("=" * 60)
    
    results = []
    
    # Test health endpoint
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            log(f"✅ GET /api/health: {data.get('status')}")
            results.append(True)
        else:
            log(f"❌ GET /api/health: Status {response.status_code}")
            results.append(False)
    except Exception as e:
        log(f"❌ GET /api/health: {str(e)}")
        results.append(False)
    
    # Test YouTube channel endpoint
    try:
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/youtube/channel",
            json={"input": "@mkbhd"},
            timeout=30
        )
        elapsed = time.time() - start
        
        if response.status_code == 200:
            data = response.json()
            channel = data.get("channel", {})
            videos = data.get("videos", [])
            log(f"✅ POST /api/youtube/channel: Got {len(videos)} videos ({elapsed:.2f}s)")
            log(f"   Channel: {channel.get('title', 'N/A')}")
            results.append(True)
        else:
            log(f"❌ POST /api/youtube/channel: Status {response.status_code}")
            results.append(False)
    except Exception as e:
        log(f"❌ POST /api/youtube/channel: {str(e)}")
        results.append(False)
    
    return all(results)

def check_backend_logs():
    """Check backend logs for retry attempts"""
    log("\n" + "=" * 60)
    log("CHECKING BACKEND LOGS FOR RETRY EVIDENCE")
    log("=" * 60)
    
    import subprocess
    try:
        result = subprocess.run(
            ["tail", "-n", "100", "/var/log/supervisor/nextjs.out.log"],
            capture_output=True,
            text=True,
            timeout=5
        )
        
        logs = result.stdout
        retry_lines = [line for line in logs.split("\n") if "[LLM] retry" in line.lower()]
        
        if retry_lines:
            log(f"✅ Found {len(retry_lines)} retry log entries:")
            for line in retry_lines[:5]:  # Show first 5
                log(f"   {line.strip()}")
        else:
            log("ℹ️  No retry logs found (this is OK if no rate limits were hit)")
        
    except Exception as e:
        log(f"⚠️  Could not check logs: {str(e)}")

def main():
    log("=" * 60)
    log("LLM RETRY & CONCURRENCY LIMITER TEST SUITE")
    log("=" * 60)
    log(f"Backend URL: {BASE_URL}")
    log(f"Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    results = {
        "sequential": False,
        "concurrent": False,
        "chat": False,
        "youtube": False
    }
    
    # Run tests
    results["sequential"] = test_sequential_call()
    time.sleep(2)  # Brief pause between tests
    
    results["concurrent"] = test_concurrent_calls()
    time.sleep(2)
    
    results["chat"] = test_chat_endpoint()
    time.sleep(2)
    
    results["youtube"] = test_youtube_regression()
    
    # Check logs
    check_backend_logs()
    
    # Final summary
    log("\n" + "=" * 60)
    log("FINAL SUMMARY")
    log("=" * 60)
    
    for test_name, passed in results.items():
        icon = "✅" if passed else "❌"
        log(f"{icon} {test_name.upper()}: {'PASS' if passed else 'FAIL'}")
    
    all_passed = all(results.values())
    
    log("\n" + "=" * 60)
    if all_passed:
        log("🎉 ALL TESTS PASSED - LLM RETRY FIX IS WORKING!")
    else:
        log("⚠️  SOME TESTS FAILED - CHECK DETAILS ABOVE")
    log("=" * 60)
    
    return 0 if all_passed else 1

if __name__ == "__main__":
    exit(main())
