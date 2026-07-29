#!/usr/bin/env python3
"""
Test long-running endpoints individually with extended timeouts
"""

import requests
import json

BASE_URL = "https://ai-creator-studio-64.preview.emergentagent.com/api"

print("\n" + "="*60)
print("Testing long-running endpoints individually")
print("="*60 + "\n")

# Test strategist/generate with extended timeout
print("1. Testing POST /api/strategist/generate (count=5 for faster response)...")
try:
    payload = {"channelInput": "@mkbhd", "count": 5}
    response = requests.post(f"{BASE_URL}/strategist/generate", json=payload, timeout=180)
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        if 'result' in data and 'ideas' in data['result']:
            print(f"   ✓ SUCCESS: Generated {len(data['result']['ideas'])} ideas")
            print(f"   First idea title: {data['result']['ideas'][0].get('title', 'N/A')[:60]}...")
        else:
            print(f"   ✗ FAIL: Missing result.ideas")
            print(f"   Response keys: {list(data.keys())}")
    else:
        print(f"   ✗ FAIL: {response.text[:300]}")
except Exception as e:
    print(f"   ✗ EXCEPTION: {e}")

print("\n" + "-"*60 + "\n")

# Test shorts/generate with extended timeout
print("2. Testing POST /api/shorts/generate (takes 30-90s)...")
try:
    payload = {"videoUrl": "https://youtu.be/jNQXAC9IVRw", "count": 2}
    response = requests.post(f"{BASE_URL}/shorts/generate", json=payload, timeout=180)
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        if 'result' in data and 'shorts' in data['result']:
            print(f"   ✓ SUCCESS: Generated {len(data['result']['shorts'])} shorts")
            if len(data['result']['shorts']) > 0:
                print(f"   First short: {data['result']['shorts'][0].get('short_title', 'N/A')[:60]}...")
        else:
            print(f"   ✗ FAIL: Missing result.shorts")
            print(f"   Response keys: {list(data.keys())}")
    else:
        print(f"   ✗ FAIL: {response.text[:300]}")
except Exception as e:
    print(f"   ✗ EXCEPTION: {e}")

print("\n" + "="*60 + "\n")
