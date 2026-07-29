#!/usr/bin/env python3
"""
Backend API Test Suite for @Dorukkozkn Turkish AI YouTube Creator Dashboard
Tests Next.js 15 API routes in priority order
"""

import requests
import json
import time
import subprocess
import os
from typing import Dict, Any

# Base URL from .env
BASE_URL = "https://ai-creator-studio-64.preview.emergentagent.com/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def log_test(name: str, status: str, details: str = ""):
    """Log test result with color"""
    color = Colors.GREEN if status == "PASS" else Colors.RED if status == "FAIL" else Colors.YELLOW
    print(f"{color}[{status}]{Colors.END} {name}")
    if details:
        print(f"  → {details}")

def test_watermark_removal():
    """PRIORITY 1: Test watermark removal endpoint"""
    print(f"\n{Colors.BLUE}{'='*60}")
    print("PRIORITY 1: WATERMARK REMOVAL")
    print(f"{'='*60}{Colors.END}\n")
    
    # Create test image with fake watermark using ffmpeg
    test_image_path = "/tmp/wm_test.jpg"
    try:
        cmd = [
            'ffmpeg', '-y', '-f', 'lavfi',
            '-i', 'color=c=0x2b4a6f:s=1280x720:d=1',
            '-vf', "drawtext=text='Made with Gemini':x=W-260:y=H-70:fontsize=32:fontcolor=white:box=1:boxcolor=black@0.4",
            '-frames:v', '1', test_image_path
        ]
        result = subprocess.run(cmd, capture_output=True, timeout=30)
        if result.returncode != 0:
            log_test("Create test watermark image", "FAIL", f"ffmpeg error: {result.stderr.decode()}")
            return
        log_test("Create test watermark image", "PASS", f"Created {test_image_path}")
    except Exception as e:
        log_test("Create test watermark image", "FAIL", str(e))
        return
    
    # Test 1: Upload with preset=auto (AI detection)
    try:
        with open(test_image_path, 'rb') as f:
            files = {'file': ('wm_test.jpg', f, 'image/jpeg')}
            data = {'preset': 'auto'}
            response = requests.post(f"{BASE_URL}/upload/watermark", files=files, data=data, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            # Verify response structure
            required_fields = ['file_url', 'region', 'width', 'height', 'is_image', 'detection']
            missing = [f for f in required_fields if f not in result]
            if missing:
                log_test("Watermark removal (preset=auto)", "FAIL", f"Missing fields: {missing}")
            else:
                # Verify values
                checks = []
                if not result['file_url'].startswith('/downloads/'):
                    checks.append("file_url doesn't start with /downloads/")
                if result['width'] != 1280:
                    checks.append(f"width={result['width']}, expected 1280")
                if result['height'] != 720:
                    checks.append(f"height={result['height']}, expected 720")
                if not result['is_image']:
                    checks.append("is_image is not true")
                if 'region' not in result or not all(k in result['region'] for k in ['x','y','w','h']):
                    checks.append("region missing x,y,w,h")
                if 'detection' not in result or not result['detection'].get('found'):
                    checks.append("detection.found is not true")
                elif 'label' not in result['detection']:
                    checks.append("detection.label missing")
                elif 'gemini' not in result['detection']['label'].lower():
                    checks.append(f"detection.label='{result['detection']['label']}' doesn't mention Gemini")
                
                if checks:
                    log_test("Watermark removal (preset=auto)", "FAIL", "; ".join(checks))
                    print(f"  Response: {json.dumps(result, indent=2)}")
                else:
                    # Verify file_url resolves
                    file_url = f"https://ai-creator-studio-64.preview.emergentagent.com{result['file_url']}"
                    try:
                        file_resp = requests.get(file_url, timeout=10)
                        if file_resp.status_code == 200:
                            log_test("Watermark removal (preset=auto)", "PASS", 
                                   f"AI detected watermark at ({result['region']['x']},{result['region']['y']}), "
                                   f"label='{result['detection']['label']}', file accessible")
                        else:
                            log_test("Watermark removal (preset=auto)", "FAIL", 
                                   f"file_url returned {file_resp.status_code}")
                    except Exception as e:
                        log_test("Watermark removal (preset=auto)", "FAIL", f"file_url not accessible: {e}")
        else:
            log_test("Watermark removal (preset=auto)", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("Watermark removal (preset=auto)", "FAIL", str(e))
    
    # Test 2: Upload with preset=bottom_right (fixed geometry)
    try:
        with open(test_image_path, 'rb') as f:
            files = {'file': ('wm_test.jpg', f, 'image/jpeg')}
            data = {'preset': 'bottom_right'}
            response = requests.post(f"{BASE_URL}/upload/watermark", files=files, data=data, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            if 'file_url' in result and 'region' in result:
                log_test("Watermark removal (preset=bottom_right)", "PASS", 
                       f"Fixed geometry at ({result['region']['x']},{result['region']['y']})")
            else:
                log_test("Watermark removal (preset=bottom_right)", "FAIL", 
                       f"Missing file_url or region: {json.dumps(result)}")
        else:
            log_test("Watermark removal (preset=bottom_right)", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("Watermark removal (preset=bottom_right)", "FAIL", str(e))
    
    # Cleanup
    try:
        os.remove(test_image_path)
    except Exception:
        pass

def test_deep_analytics():
    """PRIORITY 2: Test deep analytics endpoint"""
    print(f"\n{Colors.BLUE}{'='*60}")
    print("PRIORITY 2: DEEP ANALYTICS")
    print(f"{'='*60}{Colors.END}\n")
    
    try:
        payload = {"channelInput": "@mkbhd"}
        print("  Sending request (this takes ~25 seconds)...")
        response = requests.post(f"{BASE_URL}/analytics/deep", json=payload, timeout=120)
        
        if response.status_code == 200:
            result = response.json()
            
            # Check required top-level fields
            required = ['metrics', 'patterns', 'titleLength', 'durationAnalysis', 'uploadByDay', 
                       'outliers', 'underperformers', 'insights']
            missing = [f for f in required if f not in result]
            if missing:
                log_test("Deep analytics structure", "FAIL", f"Missing fields: {missing}")
                return
            
            # Check metrics fields
            metrics_fields = ['avgViews', 'engagement', 'avgGap', 'totalVideos', 'medianViews']
            metrics_missing = [f for f in metrics_fields if f not in result['metrics']]
            if metrics_missing:
                log_test("Deep analytics metrics", "FAIL", f"Missing metrics: {metrics_missing}")
            else:
                log_test("Deep analytics metrics", "PASS", 
                       f"avgViews={result['metrics']['avgViews']}, "
                       f"engagement={result['metrics']['engagement']}%, "
                       f"totalVideos={result['metrics']['totalVideos']}")
            
            # Check patterns
            pattern_fields = ['question', 'number', 'listicle', 'howto', 'negative', 'emoji', 'allCaps', 'brackets']
            patterns_missing = [f for f in pattern_fields if f not in result['patterns']]
            if patterns_missing:
                log_test("Deep analytics patterns", "FAIL", f"Missing patterns: {patterns_missing}")
            else:
                log_test("Deep analytics patterns", "PASS", 
                       f"question={result['patterns']['question']}, "
                       f"number={result['patterns']['number']}, "
                       f"emoji={result['patterns']['emoji']}")
            
            # Check arrays
            if not isinstance(result['titleLength'], list) or len(result['titleLength']) == 0:
                log_test("Deep analytics titleLength", "FAIL", "titleLength not a non-empty array")
            else:
                log_test("Deep analytics titleLength", "PASS", f"{len(result['titleLength'])} buckets")
            
            if not isinstance(result['durationAnalysis'], list) or len(result['durationAnalysis']) == 0:
                log_test("Deep analytics durationAnalysis", "FAIL", "durationAnalysis not a non-empty array")
            else:
                log_test("Deep analytics durationAnalysis", "PASS", f"{len(result['durationAnalysis'])} buckets")
            
            if not isinstance(result['uploadByDay'], list) or len(result['uploadByDay']) != 7:
                log_test("Deep analytics uploadByDay", "FAIL", f"uploadByDay length={len(result.get('uploadByDay', []))}, expected 7")
            else:
                days = [d['day'] for d in result['uploadByDay']]
                log_test("Deep analytics uploadByDay", "PASS", f"7 days: {', '.join(days)}")
            
            # Check outliers
            if not isinstance(result['outliers'], list):
                log_test("Deep analytics outliers", "FAIL", "outliers not an array")
            else:
                if len(result['outliers']) > 0 and 'multiplier' not in result['outliers'][0]:
                    log_test("Deep analytics outliers", "FAIL", "outliers missing 'multiplier' field")
                else:
                    log_test("Deep analytics outliers", "PASS", f"{len(result['outliers'])} outliers")
            
            # Check underperformers
            if not isinstance(result['underperformers'], list):
                log_test("Deep analytics underperformers", "FAIL", "underperformers not an array")
            else:
                log_test("Deep analytics underperformers", "PASS", f"{len(result['underperformers'])} underperformers")
            
            # Check insights object
            insights_fields = ['hidden_insights', 'title_formula_that_works', 'content_gaps', 
                             'optimal_length_seconds', 'optimal_upload_day', 'next_video_prediction', 
                             'risk_signals', 'outperform_playbook']
            insights_missing = [f for f in insights_fields if f not in result['insights']]
            if insights_missing:
                log_test("Deep analytics insights", "FAIL", f"Missing insights fields: {insights_missing}")
            else:
                # Check hidden_insights has 5 items
                if not isinstance(result['insights']['hidden_insights'], list):
                    log_test("Deep analytics insights.hidden_insights", "FAIL", "not an array")
                elif len(result['insights']['hidden_insights']) < 5:
                    log_test("Deep analytics insights.hidden_insights", "FAIL", 
                           f"only {len(result['insights']['hidden_insights'])} items, expected 5")
                else:
                    log_test("Deep analytics insights", "PASS", 
                           f"All fields present, hidden_insights={len(result['insights']['hidden_insights'])}, "
                           f"optimal_day={result['insights']['optimal_upload_day']}")
        else:
            log_test("Deep analytics", "FAIL", f"Status {response.status_code}: {response.text[:300]}")
    except Exception as e:
        log_test("Deep analytics", "FAIL", str(e))

def test_core_endpoints():
    """PRIORITY 3: Test core endpoints"""
    print(f"\n{Colors.BLUE}{'='*60}")
    print("PRIORITY 3: CORE ENDPOINTS")
    print(f"{'='*60}{Colors.END}\n")
    
    # Health check
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get('status') == 'ok' and data.get('app') == '@Dorukkozkn':
                log_test("GET /api/health", "PASS", f"status=ok, app={data['app']}")
            else:
                log_test("GET /api/health", "FAIL", f"Unexpected response: {data}")
        else:
            log_test("GET /api/health", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("GET /api/health", "FAIL", str(e))
    
    # YouTube channel
    try:
        payload = {"input": "@mkbhd"}
        response = requests.post(f"{BASE_URL}/youtube/channel", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'channel' in data and 'videos' in data and isinstance(data['videos'], list):
                log_test("POST /api/youtube/channel", "PASS", 
                       f"channel={data['channel'].get('title')}, videos={len(data['videos'])}")
            else:
                log_test("POST /api/youtube/channel", "FAIL", f"Missing channel or videos: {list(data.keys())}")
        else:
            log_test("POST /api/youtube/channel", "FAIL", f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/youtube/channel", "FAIL", str(e))
    
    # Strategist generate (with count=10 to avoid truncation)
    try:
        payload = {"channelInput": "@mkbhd", "count": 10}
        print("  Sending strategist request (takes ~15-30 seconds)...")
        response = requests.post(f"{BASE_URL}/strategist/generate", json=payload, timeout=90)
        if response.status_code == 200:
            data = response.json()
            if 'result' in data and 'ideas' in data['result']:
                ideas = data['result']['ideas']
                if len(ideas) == 10:
                    # Check if ideas have scores and estimates
                    if all('scores' in idea and 'estimates' in idea for idea in ideas):
                        log_test("POST /api/strategist/generate", "PASS", 
                               f"Generated {len(ideas)} ideas with scores + estimates")
                    else:
                        log_test("POST /api/strategist/generate", "FAIL", 
                               "Some ideas missing scores or estimates")
                else:
                    log_test("POST /api/strategist/generate", "FAIL", 
                           f"Expected 10 ideas, got {len(ideas)}")
            else:
                log_test("POST /api/strategist/generate", "FAIL", 
                       f"Missing result.ideas: {list(data.keys())}")
        else:
            log_test("POST /api/strategist/generate", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/strategist/generate", "FAIL", str(e))
    
    # Shorts generate (Gemini, takes 30-60s)
    try:
        payload = {"videoUrl": "https://youtu.be/jNQXAC9IVRw", "count": 3}
        print("  Sending shorts request (takes ~30-60 seconds)...")
        response = requests.post(f"{BASE_URL}/shorts/generate", json=payload, timeout=120)
        if response.status_code == 200:
            data = response.json()
            if 'result' in data and 'shorts' in data['result']:
                shorts = data['result']['shorts']
                if isinstance(shorts, list) and len(shorts) > 0:
                    log_test("POST /api/shorts/generate", "PASS", 
                           f"Generated {len(shorts)} shorts suggestions")
                else:
                    log_test("POST /api/shorts/generate", "FAIL", 
                           f"shorts array empty or invalid: {shorts}")
            else:
                log_test("POST /api/shorts/generate", "FAIL", 
                       f"Missing result.shorts: {list(data.keys())}")
        else:
            log_test("POST /api/shorts/generate", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/shorts/generate", "FAIL", str(e))
    
    # SEO generate
    try:
        payload = {"topic": "AI ajanı"}
        response = requests.post(f"{BASE_URL}/seo/generate", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'titles' in data and 'description' in data and 'tags' in data:
                log_test("POST /api/seo/generate", "PASS", 
                       f"titles={len(data['titles'])}, tags={len(data['tags'])}")
            else:
                log_test("POST /api/seo/generate", "FAIL", 
                       f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/seo/generate", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/seo/generate", "FAIL", str(e))
    
    # Script generate
    try:
        payload = {"topic": "AI", "style": "educational", "length": "short"}
        response = requests.post(f"{BASE_URL}/script/generate", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'title' in data and 'hook' in data and 'script' in data:
                log_test("POST /api/script/generate", "PASS", 
                       f"title='{data['title'][:50]}...'")
            else:
                log_test("POST /api/script/generate", "FAIL", 
                       f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/script/generate", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/script/generate", "FAIL", str(e))
    
    # Chat
    try:
        payload = {"session_id": "test1", "message": "Merhaba"}
        response = requests.post(f"{BASE_URL}/chat", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'reply' in data and isinstance(data['reply'], str) and len(data['reply']) > 0:
                log_test("POST /api/chat", "PASS", f"reply='{data['reply'][:60]}...'")
            else:
                log_test("POST /api/chat", "FAIL", f"Invalid reply: {data}")
        else:
            log_test("POST /api/chat", "FAIL", f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/chat", "FAIL", str(e))
    
    # Trends explore
    try:
        payload = {"topic": "teknoloji"}
        response = requests.post(f"{BASE_URL}/trends/explore", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'exploding_keywords' in data or 'low_competition' in data:
                log_test("POST /api/trends/explore", "PASS", f"keys={list(data.keys())}")
            else:
                log_test("POST /api/trends/explore", "FAIL", f"Unexpected structure: {list(data.keys())}")
        else:
            log_test("POST /api/trends/explore", "FAIL", f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/trends/explore", "FAIL", str(e))
    
    # Analytics channel
    try:
        payload = {"channelInput": "@mkbhd"}
        response = requests.post(f"{BASE_URL}/analytics/channel", json=payload, timeout=60)
        if response.status_code == 200:
            data = response.json()
            if 'channel' in data and 'metrics' in data and 'top' in data and 'worst' in data and 'insights' in data:
                log_test("POST /api/analytics/channel", "PASS", 
                       f"metrics.avgViews={data['metrics'].get('avgViews')}, "
                       f"top={len(data['top'])}, worst={len(data['worst'])}")
            else:
                log_test("POST /api/analytics/channel", "FAIL", 
                       f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/analytics/channel", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/analytics/channel", "FAIL", str(e))
    
    # Competitor analyze (same as analytics/channel)
    try:
        payload = {"channelInput": "@mkbhd"}
        response = requests.post(f"{BASE_URL}/competitor/analyze", json=payload, timeout=60)
        if response.status_code == 200:
            data = response.json()
            if 'channel' in data and 'metrics' in data:
                log_test("POST /api/competitor/analyze", "PASS", 
                       f"channel={data['channel'].get('title')}")
            else:
                log_test("POST /api/competitor/analyze", "FAIL", 
                       f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/competitor/analyze", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/competitor/analyze", "FAIL", str(e))
    
    # Auto metadata
    try:
        payload = {"topic": "AI 2025"}
        response = requests.post(f"{BASE_URL}/auto/metadata", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'title' in data and 'description' in data and 'tags' in data:
                log_test("POST /api/auto/metadata", "PASS", f"title='{data['title'][:50]}...'")
            else:
                log_test("POST /api/auto/metadata", "FAIL", f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/auto/metadata", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/auto/metadata", "FAIL", str(e))
    
    # Download info
    try:
        payload = {"url": "https://youtu.be/jNQXAC9IVRw"}
        response = requests.post(f"{BASE_URL}/download/info", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'id' in data and 'title' in data and 'qualities' in data:
                log_test("POST /api/download/info", "PASS", 
                       f"title='{data['title'][:50]}...', qualities={len(data['qualities'])}")
            else:
                log_test("POST /api/download/info", "FAIL", f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/download/info", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/download/info", "FAIL", str(e))
    
    # Settings channel POST
    try:
        payload = {"channelInput": "@mkbhd"}
        response = requests.post(f"{BASE_URL}/settings/channel", json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'channel' in data and 'connectedAt' in data:
                log_test("POST /api/settings/channel", "PASS", 
                       f"channel={data['channel'].get('title')}")
            else:
                log_test("POST /api/settings/channel", "FAIL", f"Missing fields: {list(data.keys())}")
        else:
            log_test("POST /api/settings/channel", "FAIL", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/settings/channel", "FAIL", str(e))
    
    # Settings channel GET
    try:
        response = requests.get(f"{BASE_URL}/settings/channel", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if 'channel' in data:
                if data['channel']:
                    log_test("GET /api/settings/channel", "PASS", 
                           f"channel={data['channel'].get('title')}")
                else:
                    log_test("GET /api/settings/channel", "PASS", "channel=null (not set)")
            else:
                log_test("GET /api/settings/channel", "FAIL", f"Missing 'channel' field")
        else:
            log_test("GET /api/settings/channel", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("GET /api/settings/channel", "FAIL", str(e))
    
    # Dashboard stats
    try:
        response = requests.get(f"{BASE_URL}/dashboard/stats", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if 'generations' in data and 'favorites' in data:
                log_test("GET /api/dashboard/stats", "PASS", 
                       f"generations={data['generations']}, favorites={data['favorites']}")
            else:
                log_test("GET /api/dashboard/stats", "FAIL", f"Missing fields: {list(data.keys())}")
        else:
            log_test("GET /api/dashboard/stats", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("GET /api/dashboard/stats", "FAIL", str(e))
    
    # Enhancer upscale (expected to fail with 500 due to insufficient Replicate credit)
    try:
        payload = {"image_url": "https://picsum.photos/200"}
        response = requests.post(f"{BASE_URL}/enhancer/upscale", json=payload, timeout=90)
        if response.status_code == 500:
            data = response.json()
            error_msg = data.get('error', '').lower()
            if 'credit' in error_msg or 'insufficient' in error_msg or 'billing' in error_msg:
                log_test("POST /api/enhancer/upscale", "PASS", 
                       f"Expected 500 with credit error: {data['error'][:80]}")
            else:
                log_test("POST /api/enhancer/upscale", "WARN", 
                       f"Got 500 but unexpected error: {data['error'][:80]}")
        elif response.status_code == 200:
            log_test("POST /api/enhancer/upscale", "PASS", 
                   "Unexpectedly succeeded (Replicate credit available)")
        else:
            log_test("POST /api/enhancer/upscale", "WARN", 
                   f"Status {response.status_code}: {response.text[:200]}")
    except Exception as e:
        log_test("POST /api/enhancer/upscale", "FAIL", str(e))

def test_crud_collections():
    """PRIORITY 4: Test CRUD collections"""
    print(f"\n{Colors.BLUE}{'='*60}")
    print("PRIORITY 4: CRUD COLLECTIONS")
    print(f"{'='*60}{Colors.END}\n")
    
    # Favorites
    try:
        # POST
        payload = {
            "idea": {
                "title": "Test Video Fikri",
                "hook": "İlk 8 saniye kancası",
                "scores": {"overall": 80},
            },
            "channelTitle": "Test Kanalı"
        }
        response = requests.post(f"{BASE_URL}/favorites", json=payload, timeout=10)
        if response.status_code == 200:
            data = response.json()
            fav_id = data.get('id')
            if fav_id:
                log_test("POST /api/favorites", "PASS", f"Created id={fav_id}")
                
                # GET
                response = requests.get(f"{BASE_URL}/favorites", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    items = data.get('items', [])
                    found = any(item['id'] == fav_id for item in items)
                    if found:
                        log_test("GET /api/favorites", "PASS", f"Found item id={fav_id}")
                        
                        # DELETE
                        response = requests.delete(f"{BASE_URL}/favorites?id={fav_id}", timeout=10)
                        if response.status_code == 200:
                            log_test("DELETE /api/favorites", "PASS", f"Deleted id={fav_id}")
                        else:
                            log_test("DELETE /api/favorites", "FAIL", 
                                   f"Status {response.status_code}")
                    else:
                        log_test("GET /api/favorites", "FAIL", f"Item id={fav_id} not found")
                else:
                    log_test("GET /api/favorites", "FAIL", f"Status {response.status_code}")
            else:
                log_test("POST /api/favorites", "FAIL", "No id in response")
        else:
            log_test("POST /api/favorites", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("Favorites CRUD", "FAIL", str(e))
    
    # Prompts
    try:
        # POST
        payload = {
            "title": "Test Prompt",
            "body": "Prompt içeriği",
            "category": "Genel"
        }
        response = requests.post(f"{BASE_URL}/prompts", json=payload, timeout=10)
        if response.status_code == 200:
            data = response.json()
            prompt_id = data.get('id')
            if prompt_id:
                log_test("POST /api/prompts", "PASS", f"Created id={prompt_id}")
                
                # GET
                response = requests.get(f"{BASE_URL}/prompts", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    items = data.get('items', [])
                    found = any(item['id'] == prompt_id for item in items)
                    if found:
                        log_test("GET /api/prompts", "PASS", f"Found item id={prompt_id}")
                        
                        # DELETE
                        response = requests.delete(f"{BASE_URL}/prompts?id={prompt_id}", timeout=10)
                        if response.status_code == 200:
                            log_test("DELETE /api/prompts", "PASS", f"Deleted id={prompt_id}")
                        else:
                            log_test("DELETE /api/prompts", "FAIL", 
                                   f"Status {response.status_code}")
                    else:
                        log_test("GET /api/prompts", "FAIL", f"Item id={prompt_id} not found")
                else:
                    log_test("GET /api/prompts", "FAIL", f"Status {response.status_code}")
            else:
                log_test("POST /api/prompts", "FAIL", "No id in response")
        else:
            log_test("POST /api/prompts", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("Prompts CRUD", "FAIL", str(e))
    
    # Assets
    try:
        # POST
        payload = {
            "title": "Test Asset",
            "content": "Asset içeriği"
        }
        response = requests.post(f"{BASE_URL}/assets", json=payload, timeout=10)
        if response.status_code == 200:
            data = response.json()
            asset_id = data.get('id')
            if asset_id:
                log_test("POST /api/assets", "PASS", f"Created id={asset_id}")
                
                # GET
                response = requests.get(f"{BASE_URL}/assets", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    items = data.get('items', [])
                    found = any(item['id'] == asset_id for item in items)
                    if found:
                        log_test("GET /api/assets", "PASS", f"Found item id={asset_id}")
                        
                        # DELETE
                        response = requests.delete(f"{BASE_URL}/assets?id={asset_id}", timeout=10)
                        if response.status_code == 200:
                            log_test("DELETE /api/assets", "PASS", f"Deleted id={asset_id}")
                        else:
                            log_test("DELETE /api/assets", "FAIL", 
                                   f"Status {response.status_code}")
                    else:
                        log_test("GET /api/assets", "FAIL", f"Item id={asset_id} not found")
                else:
                    log_test("GET /api/assets", "FAIL", f"Status {response.status_code}")
            else:
                log_test("POST /api/assets", "FAIL", "No id in response")
        else:
            log_test("POST /api/assets", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("Assets CRUD", "FAIL", str(e))
    
    # Calendar
    try:
        # POST
        payload = {
            "title": "Test Etkinlik",
            "date": "2026-01-15"
        }
        response = requests.post(f"{BASE_URL}/calendar", json=payload, timeout=10)
        if response.status_code == 200:
            data = response.json()
            cal_id = data.get('id')
            if cal_id:
                log_test("POST /api/calendar", "PASS", f"Created id={cal_id}")
                
                # GET
                response = requests.get(f"{BASE_URL}/calendar", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    items = data.get('items', [])
                    found = any(item['id'] == cal_id for item in items)
                    if found:
                        log_test("GET /api/calendar", "PASS", f"Found item id={cal_id}")
                        
                        # DELETE
                        response = requests.delete(f"{BASE_URL}/calendar?id={cal_id}", timeout=10)
                        if response.status_code == 200:
                            log_test("DELETE /api/calendar", "PASS", f"Deleted id={cal_id}")
                        else:
                            log_test("DELETE /api/calendar", "FAIL", 
                                   f"Status {response.status_code}")
                    else:
                        log_test("GET /api/calendar", "FAIL", f"Item id={cal_id} not found")
                else:
                    log_test("GET /api/calendar", "FAIL", f"Status {response.status_code}")
            else:
                log_test("POST /api/calendar", "FAIL", "No id in response")
        else:
            log_test("POST /api/calendar", "FAIL", f"Status {response.status_code}")
    except Exception as e:
        log_test("Calendar CRUD", "FAIL", str(e))

def main():
    print(f"\n{Colors.BLUE}{'='*60}")
    print("@Dorukkozkn Backend API Test Suite")
    print(f"Base URL: {BASE_URL}")
    print(f"{'='*60}{Colors.END}\n")
    
    # Run tests in priority order
    test_watermark_removal()
    test_deep_analytics()
    test_core_endpoints()
    test_crud_collections()
    
    print(f"\n{Colors.BLUE}{'='*60}")
    print("TESTING COMPLETE")
    print(f"{'='*60}{Colors.END}\n")

if __name__ == "__main__":
    main()
