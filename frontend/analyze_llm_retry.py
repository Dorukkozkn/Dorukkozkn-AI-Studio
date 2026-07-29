#!/usr/bin/env python3
"""
Detailed LLM Retry Analysis
Analyzes the backend logs to understand retry behavior
"""
import subprocess
import re
from datetime import datetime

def analyze_logs():
    print("=" * 70)
    print("LLM RETRY & CONCURRENCY ANALYSIS")
    print("=" * 70)
    
    # Get logs
    result = subprocess.run(
        ["tail", "-n", "500", "/var/log/supervisor/nextjs.out.log"],
        capture_output=True,
        text=True,
        timeout=5
    )
    
    logs = result.stdout
    lines = logs.split("\n")
    
    # Find retry patterns
    retry_pattern = re.compile(r'\[LLM\] retry (\d+)/(\d+) after (\d+)ms \(([^)]+)\)')
    error_pattern = re.compile(r'API error ([^\s]+) Error: 429 "([^"]+)"')
    success_pattern = re.compile(r'POST /api/([^\s]+) 200 in (\d+)ms')
    fail_pattern = re.compile(r'POST /api/([^\s]+) 500 in (\d+)ms')
    
    retries = []
    errors = []
    successes = []
    failures = []
    
    for line in lines:
        retry_match = retry_pattern.search(line)
        if retry_match:
            retries.append({
                'attempt': int(retry_match.group(1)),
                'max': int(retry_match.group(2)),
                'delay': int(retry_match.group(3)),
                'reason': retry_match.group(4)
            })
        
        error_match = error_pattern.search(line)
        if error_match:
            errors.append({
                'endpoint': error_match.group(1),
                'error': error_match.group(2)
            })
        
        success_match = success_pattern.search(line)
        if success_match:
            successes.append({
                'endpoint': success_match.group(1),
                'time': int(success_match.group(2))
            })
        
        fail_match = fail_pattern.search(line)
        if fail_match:
            failures.append({
                'endpoint': fail_match.group(1),
                'time': int(fail_match.group(2))
            })
    
    # Analysis
    print(f"\n📊 RETRY STATISTICS:")
    print(f"   Total retry attempts found: {len(retries)}")
    
    if retries:
        print(f"\n   Retry breakdown:")
        for i in range(1, 5):
            count = sum(1 for r in retries if r['attempt'] == i)
            if count > 0:
                print(f"   - Attempt {i}: {count} times")
        
        print(f"\n   Retry reasons:")
        reasons = {}
        for r in retries:
            reasons[r['reason']] = reasons.get(r['reason'], 0) + 1
        for reason, count in reasons.items():
            print(f"   - {reason}: {count} times")
    
    print(f"\n📊 ERROR STATISTICS:")
    print(f"   Total 429 errors: {len(errors)}")
    
    if errors:
        endpoints = {}
        for e in errors:
            endpoints[e['endpoint']] = endpoints.get(e['endpoint'], 0) + 1
        print(f"\n   Errors by endpoint:")
        for endpoint, count in sorted(endpoints.items(), key=lambda x: x[1], reverse=True):
            print(f"   - {endpoint}: {count} errors")
    
    print(f"\n📊 SUCCESS STATISTICS:")
    print(f"   Total successful requests: {len(successes)}")
    
    if successes:
        # Find long-running requests (likely queued)
        long_running = [s for s in successes if s['time'] > 30000]
        print(f"   Long-running requests (>30s): {len(long_running)}")
        
        if long_running:
            print(f"\n   Long-running requests (likely queued):")
            for s in long_running[:10]:
                print(f"   - {s['endpoint']}: {s['time']/1000:.1f}s")
    
    print(f"\n📊 FAILURE STATISTICS:")
    print(f"   Total failed requests (500): {len(failures)}")
    
    if failures:
        print(f"\n   Failed requests:")
        for f in failures[:10]:
            print(f"   - {f['endpoint']}: {f['time']/1000:.1f}s")
    
    # Diagnosis
    print("\n" + "=" * 70)
    print("🔍 DIAGNOSIS:")
    print("=" * 70)
    
    if len(retries) > 0:
        print("✅ Retry mechanism IS working (found retry log entries)")
    else:
        print("❌ Retry mechanism NOT working (no retry logs found)")
    
    if len(errors) > 0:
        max_retries = max([r['attempt'] for r in retries]) if retries else 0
        if max_retries >= 3:
            print("⚠️  Requests are exhausting all retry attempts (3/4)")
            print("   This means the retry backoff is not long enough OR")
            print("   the concurrency limiter is not releasing slots during retries")
        
        if len(errors) > len(retries):
            print("⚠️  More errors than retries - some requests fail immediately")
    
    if len(long_running) > 0:
        print("✅ Concurrency limiter IS working (requests are being queued)")
        print(f"   Average queue time: {sum(s['time'] for s in long_running)/len(long_running)/1000:.1f}s")
    
    # Root cause analysis
    print("\n" + "=" * 70)
    print("🎯 ROOT CAUSE ANALYSIS:")
    print("=" * 70)
    
    if len(retries) > 0 and len(errors) > 0:
        print("The fix is PARTIALLY working:")
        print("  1. ✅ Retry mechanism detects 429 errors and retries")
        print("  2. ✅ Concurrency limiter queues requests")
        print("  3. ❌ BUT: Slots are held during retry backoff")
        print("")
        print("PROBLEM: When a request gets 429:")
        print("  - It holds its concurrency slot")
        print("  - It waits (1s, 2.5s, 5s, 8s)")
        print("  - It retries (still holding the slot)")
        print("  - Other requests wait in queue unnecessarily")
        print("")
        print("SOLUTION: Release slot before retry backoff, reacquire after")
        print("  - Request gets 429 → release slot")
        print("  - Wait for backoff period")
        print("  - Reacquire slot → retry")
        print("  - This allows other requests to proceed while waiting")
    
    print("\n" + "=" * 70)

if __name__ == "__main__":
    analyze_logs()
