#!/usr/bin/env python3
"""
Comprehensive backend API testing for CreatorOS (Next.js 15 + MongoDB)
Tests all endpoints through the FastAPI proxy -> Next.js flow
Base URL: https://ai-studio-392.preview.emergentagent.com
"""

import requests
import json
import time
from datetime import datetime

# Base URL from environment
BASE_URL = "https://ai-studio-392.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# Test results tracking
test_results = {
    "passed": [],
    "failed": [],
    "skipped": []
}

def log_test(name, status, details=""):
    """Log test result"""
    timestamp = datetime.now().strftime("%H:%M:%S")
    result = {
        "name": name,
        "status": status,
        "details": details,
        "timestamp": timestamp
    }
    
    if status == "PASS":
        test_results["passed"].append(result)
        print(f"✅ [{timestamp}] {name}")
        if details:
            print(f"   → {details}")
    elif status == "FAIL":
        test_results["failed"].append(result)
        print(f"❌ [{timestamp}] {name}")
        print(f"   → {details}")
    else:
        test_results["skipped"].append(result)
        print(f"⏭️  [{timestamp}] {name} - {details}")

def test_get_endpoint(path, expected_status=200, expected_keys=None):
    """Test a GET endpoint"""
    try:
        url = f"{API_BASE}/{path}"
        response = requests.get(url, timeout=30)
        
        if response.status_code != expected_status:
            log_test(f"GET /{path}", "FAIL", 
                    f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
            return None
        
        data = response.json()
        
        if expected_keys:
            missing_keys = [k for k in expected_keys if k not in data]
            if missing_keys:
                log_test(f"GET /{path}", "FAIL", 
                        f"Missing keys: {missing_keys}. Response: {json.dumps(data)[:200]}")
                return None
        
        log_test(f"GET /{path}", "PASS", 
                f"Status: {response.status_code}, Keys: {list(data.keys())[:5]}")
        return data
    except Exception as e:
        log_test(f"GET /{path}", "FAIL", f"Exception: {str(e)}")
        return None

def test_post_endpoint(path, body, expected_status=200, expected_keys=None, timeout=120):
    """Test a POST endpoint"""
    try:
        url = f"{API_BASE}/{path}"
        response = requests.post(url, json=body, timeout=timeout)
        
        if response.status_code != expected_status:
            log_test(f"POST /{path}", "FAIL", 
                    f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:300]}")
            return None
        
        data = response.json()
        
        if expected_keys:
            missing_keys = [k for k in expected_keys if k not in data]
            if missing_keys:
                log_test(f"POST /{path}", "FAIL", 
                        f"Missing keys: {missing_keys}. Response: {json.dumps(data)[:200]}")
                return None
        
        log_test(f"POST /{path}", "PASS", 
                f"Status: {response.status_code}, Keys: {list(data.keys())[:5]}")
        return data
    except requests.exceptions.Timeout:
        log_test(f"POST /{path}", "FAIL", f"Request timeout after {timeout}s")
        return None
    except Exception as e:
        log_test(f"POST /{path}", "FAIL", f"Exception: {str(e)}")
        return None

def print_section(title):
    """Print section header"""
    print(f"\n{'='*80}")
    print(f"  {title}")
    print(f"{'='*80}\n")

def main():
    print(f"\n🚀 Starting Backend API Tests")
    print(f"📍 Base URL: {BASE_URL}")
    print(f"⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
    
    # ========================================================================
    # 1. FAST GET ENDPOINTS (health & readonly)
    # ========================================================================
    print_section("1. FAST GET ENDPOINTS (Health & Readonly)")
    
    test_get_endpoint("", expected_status=200, expected_keys=["status", "app"])
    test_get_endpoint("health", expected_status=200, expected_keys=["status", "app"])
    test_get_endpoint("dashboard/stats", expected_status=200, 
                     expected_keys=["generations", "favorites", "prompts", "history"])
    test_get_endpoint("history", expected_status=200, expected_keys=["items"])
    test_get_endpoint("favorites", expected_status=200, expected_keys=["items"])
    test_get_endpoint("prompts", expected_status=200, expected_keys=["items"])
    test_get_endpoint("assets", expected_status=200, expected_keys=["items"])
    test_get_endpoint("calendar", expected_status=200, expected_keys=["items"])
    test_get_endpoint("settings/channel", expected_status=200, expected_keys=["channel"])
    test_get_endpoint("instagram/dashboard/stats", expected_status=200, 
                     expected_keys=["clients", "activeClients", "monthlyRevenue", "generations"])
    test_get_endpoint("instagram/clients", expected_status=200, expected_keys=["items"])
    
    # ========================================================================
    # 2. YOUTUBE CHANNEL RESOLVE (Real YouTube Data API v3)
    # ========================================================================
    print_section("2. YOUTUBE CHANNEL RESOLVE (Real API - 1 call only)")
    
    youtube_result = test_post_endpoint(
        "youtube/channel",
        {"input": "@MrBeast"},
        expected_status=200,
        expected_keys=["channel", "videos"],
        timeout=60
    )
    
    if youtube_result:
        print(f"   📊 Channel: {youtube_result.get('channel', {}).get('title', 'N/A')}")
        print(f"   📊 Videos returned: {len(youtube_result.get('videos', []))}")
    
    # ========================================================================
    # 3. CRUD ROUND-TRIP (MongoDB)
    # ========================================================================
    print_section("3. CRUD ROUND-TRIP (MongoDB)")
    
    # Test favorites
    print("\n📝 Testing FAVORITES:")
    fav_data = test_post_endpoint(
        "favorites",
        {"idea": {"title": "Test viral video idea", "score": 85}, "channelTitle": "Test Channel"},
        expected_status=200,
        expected_keys=["id", "createdAt"]
    )
    if fav_data:
        print(f"   ✓ Created favorite with ID: {fav_data.get('id', 'N/A')}")
        # Verify it appears in GET
        fav_list = test_get_endpoint("favorites", expected_status=200, expected_keys=["items"])
        if fav_list and any(f.get('id') == fav_data.get('id') for f in fav_list.get('items', [])):
            print(f"   ✓ Favorite verified in GET /favorites")
        else:
            log_test("CRUD: Verify favorite in list", "FAIL", "Created favorite not found in list")
    
    # Test prompts
    print("\n📝 Testing PROMPTS:")
    prompt_data = test_post_endpoint(
        "prompts",
        {"title": "Test Prompt A", "body": "This is a test prompt content", "category": "Test"},
        expected_status=200,
        expected_keys=["id", "createdAt"]
    )
    if prompt_data:
        print(f"   ✓ Created prompt with ID: {prompt_data.get('id', 'N/A')}")
        prompt_list = test_get_endpoint("prompts", expected_status=200, expected_keys=["items"])
        if prompt_list and any(p.get('id') == prompt_data.get('id') for p in prompt_list.get('items', [])):
            print(f"   ✓ Prompt verified in GET /prompts")
        else:
            log_test("CRUD: Verify prompt in list", "FAIL", "Created prompt not found in list")
    
    # Test assets
    print("\n📝 Testing ASSETS:")
    asset_data = test_post_endpoint(
        "assets",
        {"title": "Test Note 1", "content": "Test note content", "kind": "note"},
        expected_status=200,
        expected_keys=["id", "createdAt"]
    )
    if asset_data:
        print(f"   ✓ Created asset with ID: {asset_data.get('id', 'N/A')}")
        asset_list = test_get_endpoint("assets", expected_status=200, expected_keys=["items"])
        if asset_list and any(a.get('id') == asset_data.get('id') for a in asset_list.get('items', [])):
            print(f"   ✓ Asset verified in GET /assets")
        else:
            log_test("CRUD: Verify asset in list", "FAIL", "Created asset not found in list")
    
    # Test calendar
    print("\n📝 Testing CALENDAR:")
    calendar_data = test_post_endpoint(
        "calendar",
        {"title": "Test Video Upload", "date": "2026-08-15", "note": "Test video note"},
        expected_status=200,
        expected_keys=["id", "createdAt"]
    )
    if calendar_data:
        print(f"   ✓ Created calendar entry with ID: {calendar_data.get('id', 'N/A')}")
        calendar_list = test_get_endpoint("calendar", expected_status=200, expected_keys=["items"])
        if calendar_list and any(c.get('id') == calendar_data.get('id') for c in calendar_list.get('items', [])):
            print(f"   ✓ Calendar entry verified in GET /calendar")
        else:
            log_test("CRUD: Verify calendar in list", "FAIL", "Created calendar entry not found in list")
    
    # Test settings/channel
    print("\n📝 Testing SETTINGS/CHANNEL:")
    settings_data = test_post_endpoint(
        "settings/channel",
        {"channelInput": "@MrBeast"},
        expected_status=200,
        expected_keys=["channel", "connectedAt"],
        timeout=60
    )
    if settings_data:
        print(f"   ✓ Set channel: {settings_data.get('channel', {}).get('title', 'N/A')}")
        settings_get = test_get_endpoint("settings/channel", expected_status=200, expected_keys=["channel"])
        if settings_get and settings_get.get('channel'):
            print(f"   ✓ Channel setting verified in GET /settings/channel")
        else:
            log_test("CRUD: Verify settings/channel", "FAIL", "Channel setting not found in GET")
    
    # ========================================================================
    # 4. LLM ENDPOINTS (Light tests - 2-3 only)
    # ========================================================================
    print_section("4. LLM ENDPOINTS (Light Tests)")
    
    # Test chat
    print("\n🤖 Testing CHAT:")
    chat_result = test_post_endpoint(
        "chat",
        {"message": "Hi, explain YouTube SEO in 5 words"},
        expected_status=200,
        expected_keys=["session_id", "reply"],
        timeout=120
    )
    if chat_result:
        print(f"   📝 Reply: {chat_result.get('reply', '')[:100]}...")
    
    # Test captions/generate
    print("\n🤖 Testing CAPTIONS/GENERATE:")
    caption_result = test_post_endpoint(
        "captions/generate",
        {"text": "This is a test video about cooking", "language": "Türkçe", "style": "clean"},
        expected_status=200,
        timeout=120
    )
    if caption_result:
        print(f"   📝 Caption generated with keys: {list(caption_result.keys())}")
    
    # Test seo/generate
    print("\n🤖 Testing SEO/GENERATE:")
    seo_result = test_post_endpoint(
        "seo/generate",
        {"topic": "YouTube growth strategies 2026", "keywords": "viral, algorithm, retention"},
        expected_status=200,
        timeout=120
    )
    if seo_result:
        print(f"   📝 SEO generated with keys: {list(seo_result.keys())}")
    
    # ========================================================================
    # 5. STRATEGIST (Flagship - Long running)
    # ========================================================================
    print_section("5. STRATEGIST (Flagship - Long Running)")
    
    print("\n🎯 Testing STRATEGIST/GENERATE (count=5, timeout=180s):")
    strategist_result = test_post_endpoint(
        "strategist/generate",
        {"channelInput": "@MrBeast", "count": 5, "focus": ""},
        expected_status=200,
        expected_keys=["id", "result", "channelSummary"],
        timeout=180
    )
    if strategist_result:
        result_data = strategist_result.get('result', {})
        ideas = result_data.get('ideas', [])
        print(f"   📊 Generated {len(ideas)} video ideas")
        if ideas:
            print(f"   📊 First idea: {ideas[0].get('title', 'N/A')[:60]}...")
    
    # ========================================================================
    # 6. INSTAGRAM ENDPOINTS (Smoke tests only)
    # ========================================================================
    print_section("6. INSTAGRAM ENDPOINTS (Smoke Tests)")
    
    print("\n📸 Testing INSTAGRAM/CAPTION/GENERATE:")
    ig_caption_result = test_post_endpoint(
        "instagram/caption/generate",
        {"topic": "morning coffee routine", "tone": "funny", "niche": "lifestyle"},
        expected_status=200,
        timeout=120
    )
    if ig_caption_result:
        captions = ig_caption_result.get('captions', [])
        print(f"   📝 Generated {len(captions)} caption variants")
    
    # Already tested GET /instagram/dashboard/stats in section 1
    print("\n📸 Instagram dashboard stats already tested in section 1")
    
    # ========================================================================
    # 7. ERROR PATHS (Quick validation)
    # ========================================================================
    print_section("7. ERROR PATHS (Validation)")
    
    print("\n🚫 Testing ERROR: POST /youtube/channel with empty body:")
    test_post_endpoint(
        "youtube/channel",
        {},
        expected_status=400,
        timeout=30
    )
    
    print("\n🚫 Testing ERROR: GET /unknown/route:")
    test_get_endpoint("unknown/route/that/does/not/exist", expected_status=404)
    
    # ========================================================================
    # SUMMARY
    # ========================================================================
    print_section("TEST SUMMARY")
    
    total_tests = len(test_results["passed"]) + len(test_results["failed"]) + len(test_results["skipped"])
    pass_rate = (len(test_results["passed"]) / total_tests * 100) if total_tests > 0 else 0
    
    print(f"✅ PASSED:  {len(test_results['passed'])}")
    print(f"❌ FAILED:  {len(test_results['failed'])}")
    print(f"⏭️  SKIPPED: {len(test_results['skipped'])}")
    print(f"📊 TOTAL:   {total_tests}")
    print(f"📈 PASS RATE: {pass_rate:.1f}%")
    
    if test_results["failed"]:
        print(f"\n❌ FAILED TESTS DETAILS:")
        for fail in test_results["failed"]:
            print(f"\n  • {fail['name']}")
            print(f"    {fail['details']}")
    
    print(f"\n⏰ Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
    
    # Return exit code based on failures
    return 0 if len(test_results["failed"]) == 0 else 1

if __name__ == "__main__":
    exit(main())
