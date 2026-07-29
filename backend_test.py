#!/usr/bin/env python3
"""
Backend API Regression Test Suite
Tests all endpoints after Gemini API key migration
Verifies: 200 responses, valid JSON, no budget errors, no JSON parse errors
"""

import requests
import json
import time
import sys
from typing import Dict, Any, Tuple

# Base URL
BASE_URL = "https://ai-studio-392.preview.emergentagent.com"

# Test results tracking
test_results = []
total_tests = 0
passed_tests = 0
failed_tests = 0

def log_test(test_name: str, endpoint: str, status_code: int, response_snippet: str, passed: bool, error_msg: str = ""):
    """Log test result"""
    global total_tests, passed_tests, failed_tests
    total_tests += 1
    if passed:
        passed_tests += 1
        result = "✅ PASS"
    else:
        failed_tests += 1
        result = "❌ FAIL"
    
    test_results.append({
        "test": test_name,
        "endpoint": endpoint,
        "status": status_code,
        "response_snippet": response_snippet[:200],
        "result": result,
        "error": error_msg
    })
    
    print(f"\n{'='*80}")
    print(f"TEST: {test_name}")
    print(f"Endpoint: {endpoint}")
    print(f"Status: {status_code}")
    print(f"Result: {result}")
    if error_msg:
        print(f"Error: {error_msg}")
    print(f"Response snippet: {response_snippet[:200]}")
    print(f"{'='*80}")

def check_budget_error(response_text: str) -> bool:
    """Check if response contains budget exceeded error"""
    budget_keywords = ["budget has been exceeded", "budget exceeded", "bütçe aşıldı", "bütçe doldu"]
    return any(keyword.lower() in response_text.lower() for keyword in budget_keywords)

def test_endpoint(test_name: str, method: str, endpoint: str, body: Dict[Any, Any] = None, expected_field: str = None, min_count: int = None) -> Tuple[bool, str]:
    """
    Test an endpoint
    Returns: (passed, error_message)
    """
    url = f"{BASE_URL}{endpoint}"
    
    try:
        if method == "GET":
            response = requests.get(url, timeout=90)
        elif method == "POST":
            response = requests.post(url, json=body, timeout=90)
        else:
            return False, f"Unsupported method: {method}"
        
        status_code = response.status_code
        response_text = response.text
        
        # Check for budget error (CRITICAL REGRESSION)
        if check_budget_error(response_text):
            log_test(test_name, endpoint, status_code, response_text, False, "CRITICAL: Budget has been exceeded error detected!")
            return False, "Budget exceeded error"
        
        # Check status code
        if status_code != 200:
            log_test(test_name, endpoint, status_code, response_text, False, f"Expected 200, got {status_code}")
            return False, f"Status code {status_code}"
        
        # Try to parse JSON
        try:
            data = response.json()
        except json.JSONDecodeError as e:
            log_test(test_name, endpoint, status_code, response_text, False, f"JSON parse error: {str(e)}")
            return False, "JSON parse error"
        
        # Check for expected field if specified
        if expected_field:
            if expected_field not in data:
                log_test(test_name, endpoint, status_code, response_text, False, f"Missing expected field: {expected_field}")
                return False, f"Missing field: {expected_field}"
            
            # Check if field is populated
            field_value = data[expected_field]
            if not field_value:
                log_test(test_name, endpoint, status_code, response_text, False, f"Field '{expected_field}' is empty")
                return False, f"Empty field: {expected_field}"
            
            # Check min count if specified
            if min_count is not None and isinstance(field_value, list):
                if len(field_value) < min_count:
                    log_test(test_name, endpoint, status_code, response_text, False, f"Field '{expected_field}' has {len(field_value)} items, expected >= {min_count}")
                    return False, f"Insufficient items in {expected_field}"
        
        # Success
        log_test(test_name, endpoint, status_code, json.dumps(data)[:200], True)
        return True, ""
        
    except requests.exceptions.Timeout:
        log_test(test_name, endpoint, 0, "", False, "Request timeout (90s)")
        return False, "Timeout"
    except Exception as e:
        log_test(test_name, endpoint, 0, "", False, str(e))
        return False, str(e)

def test_strategist_job() -> Tuple[bool, str]:
    """
    Test K: Strategist job pattern
    K1) POST /api/strategist/generate -> 202, jobId
    K2) Poll GET /api/strategist/status/{jobId} every 4-5s, max 3 min
    K3) status="done", result.result.ideas.length >= 4 (requested 5, min 4 acceptable)
    """
    test_name = "K) Strategist Job Pattern"
    
    # K1: Create job
    url = f"{BASE_URL}/api/strategist/generate"
    body = {"channelInput": "@MrBeast", "count": 5}
    
    try:
        print(f"\n{'='*80}")
        print(f"TEST: {test_name}")
        print(f"K1) Creating strategist job...")
        
        response = requests.post(url, json=body, timeout=90)
        status_code = response.status_code
        response_text = response.text
        
        # Check for budget error
        if check_budget_error(response_text):
            log_test(test_name, "/api/strategist/generate", status_code, response_text, False, "CRITICAL: Budget has been exceeded error detected!")
            return False, "Budget exceeded error"
        
        # Check status code (should be 202)
        if status_code != 202:
            log_test(test_name, "/api/strategist/generate", status_code, response_text, False, f"Expected 202, got {status_code}")
            return False, f"Status code {status_code}"
        
        # Parse JSON
        try:
            data = response.json()
        except json.JSONDecodeError as e:
            log_test(test_name, "/api/strategist/generate", status_code, response_text, False, f"JSON parse error: {str(e)}")
            return False, "JSON parse error"
        
        # Get jobId
        job_id = data.get("jobId")
        if not job_id:
            log_test(test_name, "/api/strategist/generate", status_code, response_text, False, "Missing jobId in response")
            return False, "Missing jobId"
        
        print(f"✓ Job created: {job_id}")
        
        # K2: Poll for status
        print(f"K2) Polling for job status (max 3 min)...")
        status_url = f"{BASE_URL}/api/strategist/status/{job_id}"
        max_wait = 180  # 3 minutes
        poll_interval = 5  # 5 seconds
        start_time = time.time()
        
        while time.time() - start_time < max_wait:
            time.sleep(poll_interval)
            
            poll_response = requests.get(status_url, timeout=30)
            poll_status_code = poll_response.status_code
            poll_response_text = poll_response.text
            
            # Check for budget error
            if check_budget_error(poll_response_text):
                log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, "CRITICAL: Budget has been exceeded error detected!")
                return False, "Budget exceeded error"
            
            if poll_status_code != 200:
                log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, f"Poll failed with status {poll_status_code}")
                return False, f"Poll status {poll_status_code}"
            
            try:
                poll_data = poll_response.json()
            except json.JSONDecodeError as e:
                log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, f"JSON parse error: {str(e)}")
                return False, "JSON parse error"
            
            job_status = poll_data.get("status")
            progress = poll_data.get("progress", "")
            print(f"  Status: {job_status} - {progress}")
            
            if job_status == "done":
                # K3: Check result
                print(f"K3) Job completed, checking result...")
                result = poll_data.get("result")
                if not result:
                    log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, "Missing result in completed job")
                    return False, "Missing result"
                
                # Check ideas count
                ideas = result.get("result", {}).get("ideas", [])
                ideas_count = len(ideas)
                print(f"  Ideas generated: {ideas_count}")
                
                if ideas_count < 4:
                    log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, f"Expected >= 4 ideas, got {ideas_count}")
                    return False, f"Insufficient ideas: {ideas_count}"
                
                # Success
                log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, json.dumps(poll_data)[:200], True)
                return True, ""
            
            elif job_status == "error":
                error_msg = poll_data.get("error", "Unknown error")
                log_test(test_name, f"/api/strategist/status/{job_id}", poll_status_code, poll_response_text, False, f"Job failed: {error_msg}")
                return False, f"Job error: {error_msg}"
        
        # Timeout
        log_test(test_name, f"/api/strategist/status/{job_id}", 0, "", False, "Job polling timeout (3 min)")
        return False, "Polling timeout"
        
    except Exception as e:
        log_test(test_name, "/api/strategist/generate", 0, "", False, str(e))
        return False, str(e)

def main():
    """Run all tests"""
    print("\n" + "="*80)
    print("BACKEND API REGRESSION TEST SUITE")
    print("Testing Gemini API Direct Integration (Bypass Emergent Proxy)")
    print("="*80)
    
    # A) POST /api/chat
    test_endpoint(
        "A) Chat Endpoint",
        "POST",
        "/api/chat",
        {"message": "selam"},
        expected_field="reply"
    )
    
    # B) POST /api/seo/generate
    test_endpoint(
        "B) SEO Generate",
        "POST",
        "/api/seo/generate",
        {"topic": "kahve demleme"},
        expected_field="titles",
        min_count=3
    )
    
    # C) POST /api/script/generate
    test_endpoint(
        "C) Script Generate",
        "POST",
        "/api/script/generate",
        {"topic": "kahve", "style": "storytelling", "length": "short"},
        expected_field="script"
    )
    
    # D) POST /api/captions/generate
    test_endpoint(
        "D) Captions Generate",
        "POST",
        "/api/captions/generate",
        {"text": "Kahve demleme sanatı", "language": "Türkçe", "style": "clean"},
        expected_field="lines"
    )
    
    # E) POST /api/trends/explore
    test_endpoint(
        "E) Trends Explore",
        "POST",
        "/api/trends/explore",
        {"topic": "teknoloji"}
    )
    
    # F) POST /api/instagram/caption/generate
    test_endpoint(
        "F) Instagram Caption Generate",
        "POST",
        "/api/instagram/caption/generate",
        {"topic": "kahve", "tone": "eğlenceli", "niche": "yemek"},
        expected_field="captions"
    )
    
    # G) POST /api/instagram/reels/generate
    test_endpoint(
        "G) Instagram Reels Generate",
        "POST",
        "/api/instagram/reels/generate",
        {"niche": "yemek", "audience": "kahve severler", "count": 5},
        expected_field="ideas"
    )
    
    # H) POST /api/instagram/hashtags/research
    test_endpoint(
        "H) Instagram Hashtags Research",
        "POST",
        "/api/instagram/hashtags/research",
        {"topic": "kahve", "niche": "yemek"}
    )
    
    # I) POST /api/instagram/bio/optimize
    test_endpoint(
        "I) Instagram Bio Optimize",
        "POST",
        "/api/instagram/bio/optimize",
        {"niche": "kahve", "goal": "more followers", "currentBio": "Kahve tutkunu"}
    )
    
    # J) POST /api/instagram/trends/explore
    test_endpoint(
        "J) Instagram Trends Explore",
        "POST",
        "/api/instagram/trends/explore",
        {"niche": "yemek"}
    )
    
    # K) Strategist job pattern
    test_strategist_job()
    
    # L) GET /api/health
    test_endpoint(
        "L) Health Check",
        "GET",
        "/api/health"
    )
    
    # M) GET /api/dashboard/stats
    test_endpoint(
        "M) Dashboard Stats",
        "GET",
        "/api/dashboard/stats"
    )
    
    # Print summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests} ✅")
    print(f"Failed: {failed_tests} ❌")
    print(f"Pass Rate: {(passed_tests/total_tests*100):.1f}%")
    print("="*80)
    
    # Print failed tests details
    if failed_tests > 0:
        print("\nFAILED TESTS DETAILS:")
        print("="*80)
        for result in test_results:
            if "❌" in result["result"]:
                print(f"\n{result['test']}")
                print(f"  Endpoint: {result['endpoint']}")
                print(f"  Status: {result['status']}")
                print(f"  Error: {result['error']}")
                print(f"  Response: {result['response_snippet']}")
    
    # Check for critical regressions
    critical_issues = []
    for result in test_results:
        if "budget" in result["error"].lower():
            critical_issues.append(f"CRITICAL REGRESSION: {result['test']} - Budget exceeded error detected!")
    
    if critical_issues:
        print("\n" + "="*80)
        print("⚠️  CRITICAL REGRESSIONS DETECTED ⚠️")
        print("="*80)
        for issue in critical_issues:
            print(f"  {issue}")
        print("="*80)
    
    # Exit code
    sys.exit(0 if failed_tests == 0 else 1)

if __name__ == "__main__":
    main()
