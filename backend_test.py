#!/usr/bin/env python3
"""
CRITICAL JSON Parse Error Fix Verification Test Suite
Tests all LLM endpoints to ensure NO JSON parse errors occur.
Budget: max 20 credits, 90s timeout per LLM call
"""

import requests
import json
import time
import sys
from typing import Dict, Any, Tuple

# Base URL from environment
BASE_URL = "https://ai-studio-392.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# Test results tracking
test_results = []
total_tests = 0
passed_tests = 0

def log_test(name: str, passed: bool, status_code: int = None, response_preview: str = "", error: str = ""):
    """Log test result"""
    global total_tests, passed_tests
    total_tests += 1
    if passed:
        passed_tests += 1
    
    result = {
        "name": name,
        "passed": passed,
        "status_code": status_code,
        "response_preview": response_preview[:300] if response_preview else "",
        "error": error
    }
    test_results.append(result)
    
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"\n{status} - {name}")
    if status_code:
        print(f"  Status: {status_code}")
    if response_preview:
        print(f"  Response: {response_preview[:200]}...")
    if error:
        print(f"  Error: {error}")

def check_json_errors(response_text: str) -> Tuple[bool, str]:
    """Check for JSON parse errors in response"""
    error_patterns = [
        "Model did not return valid JSON",
        "Expected ',' or ']'",
        "SyntaxError",
        "JSON.parse",
        "Unexpected token",
        "Unexpected end of JSON"
    ]
    
    for pattern in error_patterns:
        if pattern in response_text:
            return False, f"JSON parse error detected: {pattern}"
    
    return True, ""

def test_endpoint(name: str, method: str, path: str, body: Dict[Any, Any] = None, timeout: int = 90) -> bool:
    """Test an endpoint and verify response"""
    url = f"{API_BASE}/{path}"
    
    try:
        if method == "GET":
            response = requests.get(url, timeout=timeout)
        elif method == "POST":
            response = requests.post(url, json=body, timeout=timeout)
        else:
            log_test(name, False, error=f"Unsupported method: {method}")
            return False
        
        # Check status code
        if response.status_code not in [200, 202]:
            log_test(name, False, response.status_code, response.text[:300], 
                    f"Expected 200/202, got {response.status_code}")
            return False
        
        # Check for JSON parse errors in response text
        no_json_errors, error_msg = check_json_errors(response.text)
        if not no_json_errors:
            log_test(name, False, response.status_code, response.text[:300], error_msg)
            return False
        
        # Try to parse JSON
        try:
            data = response.json()
        except json.JSONDecodeError as e:
            log_test(name, False, response.status_code, response.text[:300], 
                    f"Failed to parse JSON: {str(e)}")
            return False
        
        # Check for empty response
        if not data:
            log_test(name, False, response.status_code, str(data), "Empty response")
            return False
        
        log_test(name, True, response.status_code, json.dumps(data)[:300])
        return True
        
    except requests.exceptions.Timeout:
        log_test(name, False, error=f"Timeout after {timeout}s")
        return False
    except Exception as e:
        log_test(name, False, error=f"Exception: {str(e)}")
        return False

def test_strategist_job():
    """Test strategist job pattern with polling"""
    name = "K) Strategist Job Pattern"
    
    try:
        # Step 1: Create job
        print(f"\n🔄 Testing {name}")
        print("  Step 1: Creating strategist job...")
        
        response = requests.post(
            f"{API_BASE}/strategist/generate",
            json={"channelInput": "@MrBeast", "count": 5},
            timeout=30
        )
        
        if response.status_code != 202:
            log_test(name, False, response.status_code, response.text[:300],
                    f"Expected 202, got {response.status_code}")
            return False
        
        data = response.json()
        if "jobId" not in data:
            log_test(name, False, response.status_code, str(data), "No jobId in response")
            return False
        
        job_id = data["jobId"]
        print(f"  Job created: {job_id}")
        
        # Step 2: Poll for completion
        print("  Step 2: Polling for completion (max 3 minutes)...")
        max_wait = 180  # 3 minutes
        poll_interval = 5
        elapsed = 0
        
        while elapsed < max_wait:
            time.sleep(poll_interval)
            elapsed += poll_interval
            
            status_response = requests.get(
                f"{API_BASE}/strategist/status/{job_id}",
                timeout=10
            )
            
            if status_response.status_code != 200:
                log_test(name, False, status_response.status_code, status_response.text[:300],
                        f"Status check failed: {status_response.status_code}")
                return False
            
            status_data = status_response.json()
            current_status = status_data.get("status", "unknown")
            
            print(f"  [{elapsed}s] Status: {current_status}")
            
            if current_status == "done":
                # Verify result
                result = status_data.get("result", {})
                if not result:
                    log_test(name, False, 200, str(status_data), "No result in done status")
                    return False
                
                result_data = result.get("result", {})
                ideas = result_data.get("ideas", [])
                analysis = result_data.get("analysis", {})
                channel_dna = analysis.get("channel_dna", "")
                
                # Check ideas count (min 3, requested 5)
                if len(ideas) < 3:
                    log_test(name, False, 200, str(status_data)[:300],
                            f"Expected >= 3 ideas, got {len(ideas)}")
                    return False
                
                # Check channel_dna
                if not channel_dna or not isinstance(channel_dna, str):
                    log_test(name, False, 200, str(status_data)[:300],
                            "channel_dna is empty or not a string")
                    return False
                
                # Check for JSON parse errors
                no_json_errors, error_msg = check_json_errors(json.dumps(status_data))
                if not no_json_errors:
                    log_test(name, False, 200, str(status_data)[:300], error_msg)
                    return False
                
                log_test(name, True, 200, 
                        f"Job completed: {len(ideas)} ideas, channel_dna: {channel_dna[:50]}...")
                return True
            
            elif current_status == "error":
                error_msg = status_data.get("error", "Unknown error")
                log_test(name, False, 200, str(status_data)[:300], f"Job failed: {error_msg}")
                return False
        
        # Timeout
        log_test(name, False, error=f"Job did not complete within {max_wait}s")
        return False
        
    except Exception as e:
        log_test(name, False, error=f"Exception: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("=" * 80)
    print("CRITICAL JSON PARSE ERROR FIX VERIFICATION")
    print("=" * 80)
    print(f"Base URL: {BASE_URL}")
    print(f"Budget: max 20 credits")
    print(f"Timeout per LLM: 90s")
    print("=" * 80)
    
    # L) Regression tests first (fast)
    print("\n" + "=" * 80)
    print("L) REGRESSION TESTS")
    print("=" * 80)
    test_endpoint("L1) GET /api/health", "GET", "health", timeout=10)
    test_endpoint("L2) GET /api/dashboard/stats", "GET", "dashboard/stats", timeout=10)
    
    # A-J) LLM endpoint tests
    print("\n" + "=" * 80)
    print("A-J) LLM ENDPOINT TESTS")
    print("=" * 80)
    
    test_endpoint(
        "A) POST /api/chat",
        "POST",
        "chat",
        {"message": "kısa selam ver"},
        timeout=90
    )
    
    test_endpoint(
        "B) POST /api/seo/generate",
        "POST",
        "seo/generate",
        {"topic": "kahve demleme"},
        timeout=90
    )
    
    test_endpoint(
        "C) POST /api/script/generate",
        "POST",
        "script/generate",
        {"topic": "kahve", "style": "storytelling", "length": "short"},
        timeout=90
    )
    
    test_endpoint(
        "D) POST /api/captions/generate",
        "POST",
        "captions/generate",
        {"text": "Kahve demleme sanatı hakkında kısa bir video", "language": "Türkçe", "style": "clean"},
        timeout=90
    )
    
    test_endpoint(
        "E) POST /api/trends/explore",
        "POST",
        "trends/explore",
        {"topic": "teknoloji"},
        timeout=90
    )
    
    test_endpoint(
        "F) POST /api/instagram/caption/generate",
        "POST",
        "instagram/caption/generate",
        {"topic": "kahve tarifleri", "tone": "eğlenceli", "niche": "yemek"},
        timeout=90
    )
    
    test_endpoint(
        "G) POST /api/instagram/reels/generate",
        "POST",
        "instagram/reels/generate",
        {"niche": "yemek", "audience": "genç yetişkinler", "count": 3, "focus": "viral içerik"},
        timeout=90
    )
    
    test_endpoint(
        "H) POST /api/instagram/hashtags/research",
        "POST",
        "instagram/hashtags/research",
        {"topic": "kahve", "niche": "yemek"},
        timeout=90
    )
    
    test_endpoint(
        "I) POST /api/instagram/bio/optimize",
        "POST",
        "instagram/bio/optimize",
        {"niche": "yemek", "goal": "more followers", "usp": "Türk mutfağı uzmanı"},
        timeout=90
    )
    
    test_endpoint(
        "J) POST /api/instagram/trends/explore",
        "POST",
        "instagram/trends/explore",
        {"niche": "yemek"},
        timeout=90
    )
    
    # K) Strategist job pattern
    print("\n" + "=" * 80)
    print("K) STRATEGIST JOB PATTERN TEST")
    print("=" * 80)
    test_strategist_job()
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {total_tests - passed_tests}")
    print(f"Pass Rate: {(passed_tests/total_tests*100):.1f}%")
    
    print("\n" + "=" * 80)
    print("DETAILED RESULTS")
    print("=" * 80)
    
    # Show failed tests first
    failed = [r for r in test_results if not r["passed"]]
    if failed:
        print("\n❌ FAILED TESTS:")
        for r in failed:
            print(f"\n  {r['name']}")
            if r['status_code']:
                print(f"    Status: {r['status_code']}")
            if r['error']:
                print(f"    Error: {r['error']}")
            if r['response_preview']:
                print(f"    Response: {r['response_preview'][:150]}...")
    
    # Show passed tests
    passed = [r for r in test_results if r["passed"]]
    if passed:
        print("\n✅ PASSED TESTS:")
        for r in passed:
            print(f"  {r['name']}")
    
    # Critical check
    print("\n" + "=" * 80)
    print("CRITICAL CHECKS")
    print("=" * 80)
    
    json_errors_found = False
    for r in test_results:
        if "JSON parse error" in r.get("error", ""):
            json_errors_found = True
            print(f"❌ JSON PARSE ERROR in {r['name']}: {r['error']}")
    
    if not json_errors_found:
        print("✅ NO JSON PARSE ERRORS DETECTED")
    
    # Exit code
    if passed_tests == total_tests and not json_errors_found:
        print("\n🎉 ALL TESTS PASSED - JSON PARSE FIX VERIFIED")
        sys.exit(0)
    else:
        print(f"\n⚠️  {total_tests - passed_tests} TESTS FAILED")
        sys.exit(1)

if __name__ == "__main__":
    main()
