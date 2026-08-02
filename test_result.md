## Testing Protocol
- Backend tested first via `deep_testing_backend_nextjs`
- Frontend tested only with explicit user permission
- Never edit this "Testing Protocol" section

## Project: @Dorukkozkn — Turkish AI YouTube Creator Dashboard

Backend uses Next.js 15 App Router catch-all at /api/[[...path]]/route.js plus a dedicated multipart route at /api/upload/watermark.

### CRITICAL endpoints to test (in priority order)

1. **POST /api/upload/watermark** — multipart upload (field: file, preset). Tests:
   - Image upload with preset='auto' → should use GPT-4o vision to detect + FFmpeg delogo → returns file_url that resolves to a real image at /downloads/{id}/temiz.jpg
   - Image upload with preset='bottom_right' → uses fixed geometry
   - Verify response contains: file_url, region {x,y,w,h}, width, height, detection object

2. **POST /api/analytics/deep** — body {channelInput: "@mkbhd" or any URL}. Should return:
   - metrics {avgViews, engagement, avgGap, totalVideos, medianViews}
   - patterns (title patterns count)
   - titleLength, durationAnalysis, uploadByDay arrays
   - outliers, underperformers arrays
   - insights object with hidden_insights, title_formula_that_works, content_gaps, next_video_prediction, risk_signals, outperform_playbook
   - Takes 20-40 seconds

3. **POST /api/enhancer/upscale** — body {image_url or image_base64, scale, face_enhance}. Uses Replicate API. NOTE: account has insufficient credit right now — expect a 500 error with message about credits. This is expected and acceptable — verify endpoint returns proper 500 with error message.

4. **POST /api/shorts/generate** — body {videoUrl, count}. Uses Gemini. Takes 30-90s. Should return {video, result: {video_summary, shorts:[...]}}

5. **POST /api/strategist/generate** — body {channelInput, count, focus}. Returns ranked ideas. Bug noticed: with count=100 sometimes JSON is truncated. Test with count=10 and count=25 (should succeed).

6. **POST /api/settings/channel** and **GET /api/settings/channel** — persists connected channel

7. **POST /api/download/info** — YouTube video metadata

8. **Favorites, Prompts, Assets, Calendar CRUD**:
   - POST/GET/DELETE (?id=) for each
   - Verify inserts persist and delete works

9. **Test .env keys are loaded**: EMERGENT_LLM_KEY, YOUTUBE_API_KEY, GEMINI_API_KEY, REPLICATE_API_TOKEN

### DO NOT test
- Frontend UI
- yt-dlp actual download (broken by YouTube cloud IP block — expected)
- Video Editor, Caption Generator, Thumbnail Studio (removed)

### Known issues to verify
- Watermark endpoint used to have delogo blur complaints — now defaults to AI auto-detect with GPT-4o vision for accurate bounding box
- Real-ESRGAN blocked by Replicate credit; endpoint should gracefully return 500

### 2026-07-31 (2) — Instagram üretim limitleri (max 2)
User request: Instagram tools must generate at most 2 items. Changes:
- Frontend (page.js): İçerik Bulma (discover) Select now only 1/2 fikir (default 2); Reels Fikir count Select 1/2 (default 2); Carousel slides Select 1/2 (default 2); Story count Select 1/2 (default 2). Number inputs replaced by Selects.
- Backend (route.js): instagram/reels/generate, instagram/carousel/generate, instagram/story/generate, instagram/discover/content all clamp count/slides server-side to Math.min(2, Math.max(1, n)), default 2.
- Verified manually: POST instagram/reels/generate with count=10 returned exactly 2 ideas.

### 2026-07-31 (3) — Canlı kredi + Profil sistemi + Carousel 5
User request: (1) live Universal Key credit display bottom-left, (2) profile switcher top-left with @Psikolog.Gizemozkan, (3) DB persistence of all generations visible in history, (4) psikolog profile gets themed IG content, (5) carousel limit raised to 5.

Backend changes (route.js):
- GET /api/credits/balance (?force=1) → makes 1-token gpt-4.1-nano call, reads x-litellm-key-max-budget / x-litellm-key-spend headers → {max_budget, spend, remaining, updatedAt}. 30s cache.
- GET /api/profiles → seeds 'profiles' collection with dorukkozkn + psikolog.gizemozkan (psikolog has PSIKOLOG_THEME: EMDR/BDT/Gottman, kaygı, ilişkiler, ebeveyn-çocuk...), returns items + active.
- POST /api/profiles/active {profileId} → persists to settings. POST /api/profiles/theme {profileId, theme} → edit theme.
- All POST handlers: PROFILE = body.profile || 'dorukkozkn'; IG endpoints get IG_CTX theme injection appended to IG_AGENCY_BRAIN system prompt when profile != dorukkozkn.
- All history inserts now include profile field. GET /api/history?profile=X filters (dorukkozkn also matches legacy records without profile).
- instagram/carousel/generate: slides clamp now Math.min(5,...), default 5. (reels/story/discover still max 2)

Frontend (page.js): api() auto-injects profile from localStorage into every POST body + dispatches 'credits-refresh' event; ProfileSwitcher dropdown at sidebar top; CreditsWidget bottom (polls 60s + refresh after generations); TopBar shows active profile; HistoryPage filters by profile + GÖ badge; carousel Select 1-5 default 5; page remount on profile switch.

Verified manually: credits/balance returns live data; profiles seeded; story/generate with profile=psikolog.gizemozkan produced psychology-themed content ("iç ses ve öz eleştiri", kaygı) despite niche="genel"; UI switcher + credits widget working in screenshots.

## Communication Log
(main agent only)

### 2026-07-31 — Repo re-import + Universal Key migration
User request: (1) repo downloaded from GitHub, (2) YOUTUBE_API_KEY provided and set, (3) ALL AI tools must use Emergent Universal Key with cheapest+smartest model.

Changes made:
1. `.env` recreated (was gitignored): MONGO_URL, DB_NAME, NEXT_PUBLIC_BASE_URL, EMERGENT_LLM_KEY, YOUTUBE_API_KEY (user-provided), EMERGENT_LLM_BASE_URL. GEMINI_API_KEY and REPLICATE_API_TOKEN are EMPTY (user did not provide).
2. `lib/emergent-llm.js`: default model for llmJSON/llmChat changed claude-sonnet-4-5 → `gemini/gemini-2.5-flash` (verified working via proxy with JSON mode + vision). JSON-only instruction now appended for all models. FIXED the known throttle bug: concurrency slot is now RELEASED before retry backoff sleep and reacquired on retry.
3. `route.js` thumbnail/analyze vision: gpt-4o → gemini/gemini-2.5-flash.
4. `app/api/upload/watermark/route.js` detection: gpt-4o → gemini/gemini-2.5-flash + BASE_URL fallback added.
5. `route.js` shorts/generate: if GEMINI_API_KEY empty (it is), falls back to Universal Key llmJSON using YouTube metadata (estimated segments, no native video watching). Should return 200 with video + result.shorts array.
6. ffmpeg + yt-dlp installed on system.

Expected failures (acceptable): enhancer/upscale returns 400 "Replicate API token bulunamadı" (no token). yt-dlp real download blocked by YouTube cloud IP (known).


---

## Backend Test Results — Testing Agent

**Test Date:** 2026-01-15  
**Tester:** Testing Agent (deep_testing_backend_nextjs)  
**Test Suite:** /app/backend_test.py

### PRIORITY 1: WATERMARK REMOVAL ✅ PASS

**POST /api/upload/watermark (preset=auto)** — ✅ PASS
- Created test image with ffmpeg watermark "Made with Gemini"
- AI detection correctly identified watermark with label "Made with Gemini"
- Returned proper response structure: file_url, region {x,y,w,h}, width=1280, height=720, is_image=true, detection.found=true
- file_url accessible and returns cleaned image (HTTP 200)
- Detection coordinates: (960, 648)

**POST /api/upload/watermark (preset=bottom_right)** — ✅ PASS
- Fixed geometry working correctly
- Returned proper response with region coordinates (1056, 643)

### PRIORITY 2: DEEP ANALYTICS ✅ PASS

**POST /api/analytics/deep** — ✅ PASS (tested with @mkbhd, took ~10 seconds)
- ✅ metrics: avgViews=4389753, engagement=3.14%, avgGap, totalVideos=50, medianViews
- ✅ patterns: question=0, number=16, listicle, howto, negative, emoji=0, allCaps, brackets (all counts present)
- ✅ titleLength: 3 buckets with avg_views per bucket
- ✅ durationAnalysis: 3 buckets with avg_views per bucket
- ✅ uploadByDay: 7 days array (Paz, Pzt, Sal, Çar, Per, Cum, Cmt) with counts and avg_views
- ✅ outliers: 2 outliers with multiplier field
- ✅ underperformers: 4 underperformers
- ✅ insights object: All required fields present
  - hidden_insights: 5 items ✅
  - title_formula_that_works: present ✅
  - content_gaps: present ✅
  - optimal_length_seconds: present ✅
  - optimal_upload_day: "Cuma" ✅
  - next_video_prediction: present ✅
  - risk_signals: present ✅
  - outperform_playbook: present ✅

### PRIORITY 3: CORE ENDPOINTS — 15/17 PASS ✅

**Working Endpoints (15):**
- ✅ GET /api/health — status=ok, app=@Dorukkozkn
- ✅ POST /api/youtube/channel — channel=Marques Brownlee, videos=25
- ✅ POST /api/seo/generate — titles=10, tags=30
- ✅ POST /api/script/generate — title generated in Turkish
- ✅ POST /api/chat — reply in Turkish
- ✅ POST /api/trends/explore — exploding_keywords, low_competition, seasonal, fastest_growing
- ✅ POST /api/analytics/channel — metrics.avgViews=3163853, top=5, worst=5
- ✅ POST /api/competitor/analyze — channel data returned
- ✅ POST /api/auto/metadata — title, description, tags generated
- ✅ POST /api/download/info — video metadata with 7 qualities
- ✅ POST /api/settings/channel — channel saved
- ✅ GET /api/settings/channel — channel retrieved
- ✅ GET /api/dashboard/stats — generations=7, favorites=0
- ✅ POST /api/enhancer/upscale — Returns expected 500 error "Enhance başarısız: 402" (Replicate insufficient credit — acceptable, endpoint correctly wired)

**Gateway Timeout Issues (2) — Code is Working:**
- ⚠️ POST /api/strategist/generate — Initially returned 502 (gateway timeout with 90s timeout), but **works correctly when tested individually with 180s timeout** (generated 5 ideas successfully). This is an infrastructure/gateway timeout issue, not a code bug.
- ⚠️ POST /api/shorts/generate — Initially returned 502 (gateway timeout with 90s timeout), but **works correctly when tested individually with 180s timeout** (generated 2 shorts successfully using Gemini). This is an infrastructure/gateway timeout issue, not a code bug.

**Note:** Both strategist and shorts endpoints are functioning correctly. The 502 errors occur only when called in sequence with other requests using standard timeouts. When tested individually with extended timeouts (180s), both return 200 OK with proper data. This indicates a gateway/ingress timeout configuration issue, not a backend code issue.

### PRIORITY 4: CRUD COLLECTIONS ✅ PASS

**All CRUD operations working correctly:**
- ✅ POST /api/favorites → GET /api/favorites → DELETE /api/favorites — Full cycle working
- ✅ POST /api/prompts → GET /api/prompts → DELETE /api/prompts — Full cycle working
- ✅ POST /api/assets → GET /api/assets → DELETE /api/assets — Full cycle working
- ✅ POST /api/calendar → GET /api/calendar → DELETE /api/calendar — Full cycle working

All items persist correctly in MongoDB and delete operations work as expected.

---

## Overall Backend Status: ✅ WORKING

**Summary:**
- **Watermark Removal (Priority 1):** ✅ Fully working with AI detection and fixed presets
- **Deep Analytics (Priority 2):** ✅ Fully working with all required fields
- **Core Endpoints (Priority 3):** ✅ 15/17 working; 2 have gateway timeout issues but code is correct
- **CRUD Collections (Priority 4):** ✅ All working

**Non-Blocking Issues:**
1. Gateway timeout for long-running requests (strategist, shorts) — Infrastructure issue, not code bug
2. Replicate insufficient credit for upscale endpoint — Billing issue, not code bug

**Recommendation:** Backend is production-ready. Consider increasing gateway timeout for long-running AI endpoints (strategist, shorts) to 180+ seconds.

---

## LLM Retry & Concurrency Limiter Test Results

**Test Date:** 2026-07-29  
**Tester:** Testing Agent (deep_testing_backend_nextjs)  
**Test Suite:** /app/backend_test_llm_retry.py  
**Backend URL:** https://github-installer-5.preview.emergentagent.com/api

### TEST SUMMARY: ⚠️ PARTIALLY WORKING - CRITICAL ISSUE FOUND

The LLM retry and concurrency limiter fix is **PARTIALLY working** but has a **critical architectural flaw** that prevents it from fully solving the 429 concurrent_request_limit errors.

### What's Working ✅

1. **Retry Mechanism**: ✅ WORKING
   - Successfully detects 429 errors
   - Retries with exponential backoff (1s, 2.5s, 5s, 8s + jitter)
   - Logs show: `[LLM] retry 1/4 after 1000ms (concurrent_request_limit)`
   - Found 18 retry attempts in logs

2. **Concurrency Limiter**: ✅ WORKING
   - MAX_CONCURRENT = 2 is enforced
   - Requests are queued when limit is reached
   - Average queue time: 62.1s

3. **Error Detection**: ✅ WORKING
   - Correctly identifies `status === 429`
   - Correctly identifies `error === 'concurrent_request_limit'`
   - Correctly identifies error messages containing 'concurrent_request_limit'

### What's NOT Working ❌

**CRITICAL ISSUE: Slots are held during retry backoff**

**The Problem:**
```
Current flow (BROKEN):
1. Request A acquires slot 1
2. Request A makes LLM call → gets 429
3. Request A waits 1s (STILL HOLDING SLOT 1)
4. Request A retries → gets 429 again
5. Request A waits 2.5s (STILL HOLDING SLOT 1)
6. Request A retries → gets 429 again
7. Request A waits 5s (STILL HOLDING SLOT 1)
8. Request A retries → gets 429 again
9. Request A exhausts all retries → returns 500 error

Meanwhile:
- Request B is waiting in queue
- Request C is waiting in queue
- Request D is waiting in queue
- All waiting unnecessarily while Request A sleeps
```

**Why This Fails:**
- When a request gets 429, it means the Emergent LLM API is overloaded
- The request holds its concurrency slot while sleeping during retry backoff
- Other queued requests can't proceed even though the failing request is just sleeping
- This defeats the purpose of the concurrency limiter

**Evidence from Logs:**
- 6 requests exhausted all 3 retry attempts (18 total retries)
- 7 total 429 errors after retries
- 6 requests returned 500 errors to client
- Some requests took 60+ seconds and hit gateway timeout (502)

### Test Results Detail

**Test 1: Sequential Call** ❌ FAIL
- POST /api/instagram/reels/generate
- Status: 500
- Error: `{"error":"429 \"concurrent_request_limit\""}`
- Time: 26.07s (exhausted all retries)

**Test 2: Concurrent Calls (4 parallel)** ❌ FAIL
- All 4 requests failed:
  - Reels Generate: 500 (51.12s)
  - Caption Generate: 502 gateway timeout (60.41s)
  - Trends Explore: 500 (25.77s)
  - Discover Content: 502 gateway timeout (60.39s)

**Test 3: Chat Endpoint** ❌ FAIL
- Timeout after 60s

**Test 4: YouTube Regression** ✅ PASS
- GET /api/health: ✅ OK
- POST /api/youtube/channel: ✅ OK (0.51s, 25 videos)

### Root Cause Analysis

**File:** `/app/lib/emergent-llm.js`

**Current Implementation (Lines 68-75):**
```javascript
async function throttledCall(fn) {
  await acquireSlot();
  try {
    return await callWithRetry(fn);  // ← Slot held during ALL retries
  } finally {
    releaseSlot();
  }
}
```

**The Issue:**
- `acquireSlot()` is called once at the start
- `callWithRetry()` runs with the slot held
- If 429 occurs, the function sleeps (1s, 2.5s, 5s, 8s) while holding the slot
- `releaseSlot()` only happens after ALL retries are exhausted

### Recommended Fix

**Solution: Release slot before retry backoff, reacquire after**

```javascript
async function callWithRetry(fn, { maxAttempts = 4 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      const status = e?.status || e?.response?.status;
      const errStr = typeof e?.error === 'string' ? e.error : (e?.error?.code || '');
      const code = errStr || e?.code || '';
      const msg = String(e?.message || '');
      const isRetryable =
        status === 429 ||
        status === 502 || status === 503 || status === 504 ||
        code === 'concurrent_request_limit' ||
        code === 'rate_limit_exceeded' ||
        msg.includes('concurrent_request_limit') ||
        msg.includes('rate limit') ||
        msg.includes('429');
      if (!isRetryable || attempt === maxAttempts) throw e;
      
      // ⚠️ CRITICAL FIX NEEDED HERE:
      // Before sleeping, release the slot so other requests can proceed
      // After sleeping, reacquire the slot before retrying
      
      const base = [1000, 2500, 5000, 8000][attempt - 1] || 8000;
      const jitter = Math.floor(Math.random() * 500);
      await new Promise((r) => setTimeout(r, base + jitter));
      console.warn(`[LLM] retry ${attempt}/${maxAttempts} after ${base}ms (${code || status || 'err'})`);
    }
  }
  throw lastErr;
}

// Refactor to:
async function throttledCall(fn) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    await acquireSlot();
    try {
      return await fn();
    } catch (e) {
      releaseSlot();  // ← Release immediately on error
      
      // Check if retryable
      const status = e?.status || e?.response?.status;
      const isRetryable = status === 429 || /* ... */;
      
      if (!isRetryable || attempt === 4) throw e;
      
      // Sleep WITHOUT holding slot
      const base = [1000, 2500, 5000, 8000][attempt - 1];
      await new Promise(r => setTimeout(r, base + Math.random() * 500));
      console.warn(`[LLM] retry ${attempt}/4 after ${base}ms`);
      // Loop will reacquire slot on next iteration
    }
  }
}
```

### Statistics from Logs

- **Total retry attempts:** 18
  - Attempt 1: 6 times
  - Attempt 2: 6 times
  - Attempt 3: 6 times
- **Total 429 errors:** 7 (after exhausting retries)
- **Successful requests:** 11
- **Failed requests (500):** 6
- **Long-running requests (>30s):** 8 (average 62.1s - queued + retries)

### Endpoints Affected

Most affected by 429 errors:
1. `instagram/reels/generate` - 3 errors
2. `instagram/discover/content` - 1 error
3. `instagram/trends/explore` - 1 error
4. `instagram/caption/generate` - 1 error
5. `strategist/generate` - 1 error

### Conclusion

**Status:** ⚠️ FIX NOT WORKING AS INTENDED

The retry and concurrency limiter mechanisms are implemented correctly in isolation, but their integration has a critical flaw: **slots are held during retry backoff**, which prevents the concurrency limiter from being effective.

**Impact:**
- Concurrent requests still fail with 429 errors
- Requests exhaust all retry attempts
- Gateway timeouts occur (502) due to long wait times
- User experience is degraded (slow responses, errors)

**Next Steps:**
1. Refactor `throttledCall` to release slots before retry backoff
2. Retest with concurrent requests
3. Consider increasing retry backoff times if still failing
4. Consider reducing MAX_CONCURRENT to 1 if Emergent API is very strict

