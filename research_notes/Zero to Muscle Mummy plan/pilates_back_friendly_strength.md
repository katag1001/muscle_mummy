# Back-friendly beginner Pilates-style strength workouts on YouTube (for a 6-month progressive home plan)

How this was verified (run on 2026-12-09):
- Every video ID below came from a real YouTube search-results page (`youtube.com/results?search_query=...`). I parsed the page's `ytInitialData`, which gives the video ID, title, channel and length shown in the listing. No IDs were guessed.
- Every video in the main list was then checked with oEmbed (`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=ID`). All returned **HTTP 200**, so they exist and can be embedded. The title and channel in the tables are the exact oEmbed values. One candidate returned **401** and is excluded (see Gaps).
- **Duration** is the video length from the YouTube search listing, in mm:ss. It includes intro and outro, so a "15 minute" video often runs 15–18 minutes. For 9 videos I also fetched the watch page and confirmed `lengthSeconds` and the description. After that, YouTube rate-limited watch-page requests (HTTP 302), so descriptions for the rest are unverified.
- **Equipment, difficulty and back-risk flags come from the titles and descriptions, not from watching the videos.** Treat the back-risk column as "likely content / what to check", not a confirmed move-by-move audit.

Difficulty scale: VG = very gentle, G = gentle, M = moderate, S = stronger.

## Which pilates creators publish back-friendly beginner strength sessions?

### Takeaway
Jessica Valant Pilates is the strongest anchor. She is a physical therapist and Pilates teacher, with a large library of 10–17 minute beginner, back-pain, glute, leg, arm, chair, wall and standing sessions, all verified embeddable. Good supplements are: The Girl With The Pilates Mat (absolute-basics foundation series, standing and chair classes), Your Pilates Physio (physiotherapist-led), Flow with Mira (beginner and back sessions), Lindywell / Robin Long (short beginner classes), Rachel's Fit Pilates (a 7-day true-beginner series), Pilates with Ashley, and Move With Nicole for the moderate end. Pamela Reif and Move With Nicole's intermediate or HIIT videos are too intense for this user.

### Cited Findings

**Creator background (from video descriptions on the watch pages):**
- Jessica Valant is described as a "physical therapist and Pilates teacher". She recommends her back-pain routine "every day for 30 days". — [YouTube i-VOH-3fTMk](https://www.youtube.com/watch?v=i-VOH-3fTMk); [YouTube NJQH4C5M6b0](https://www.youtube.com/watch?v=NJQH4C5M6b0)
- Jessica Valant's "Gentle Pilates – 15 Minute" class is pitched at people "recently had surgery, are recovering from an injury" and "protecting your body and joints". — [YouTube CdjRQ6GG8bA](https://www.youtube.com/watch?v=CdjRQ6GG8bA)
- Jessica Valant's "Gentle Core Workout" is described as "gentle enough for anyone, including those wanting core exercises for back pain". — [YouTube QBqlh_wzFP0](https://www.youtube.com/watch?v=QBqlh_wzFP0)
- Your Pilates Physio's video is a "15 minute Pilates for back pain workout from physiotherapist Lyndsay Hirst". Her site has more videos at "more basic" and "intermediate" levels. — [YouTube 6D3HIiIPvdE](https://www.youtube.com/watch?v=6D3HIiIPvdE)
- The Girl With The Pilates Mat's Beginner Class Parts 1–4 are described as "the very first steps in practicing Pilates – perfect for absolute beginners", and are meant to be done in order. — [YouTube D9Sb1Zi7AQA](https://www.youtube.com/watch?v=D9Sb1Zi7AQA); [YouTube OgPn9asAOHg](https://www.youtube.com/watch?v=OgPn9asAOHg)

**Master list.** Everything below has oEmbed 200 and a duration from the YouTube listing, and is roughly ordered from gentlest to strongest. Equipment is "mat" unless noted.

#### Tier 1: Very gentle (weeks 1–6): foundations, back-care, chair and wall

| # | Title (exact, oEmbed) | Channel | URL | Duration | Equip. | Diff. | Focus | Back-risk notes |
|---|---|---|---|---|---|---|---|---|
| 1 | Beginner Pilates Class Part 1 of 4 - Full Beginner's Class, Absolute Basics. | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=D9Sb1Zi7AQA | 11:51 (watch page 11.9 min) | mat | VG | breathing, neutral spine, core basics | Low risk (foundations) |
| 2 | Beginner Pilates Class Part 2 of 4 - Full Beginner's Class, Absolute Basics | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=LdutGxLcP80 | 11:18 | mat | VG | foundations | Low risk |
| 3 | Beginner Pilates Class Part 3 of 4 - Full Beginner's Class, Absolute Basics! | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=OgPn9asAOHg | 11:35 | mat | VG | foundations | Low risk |
| 4 | Beginner Pilates Class Part 4 of 4 - Full Beginner's Class, Absolute Basics! | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=-Rroge5iLlM | 14:31 | mat | VG | foundations | Low risk |
| 5 | Pilates for Back Pain - 10 Minute Back Pain Relief Exercises at Home | Jessica Valant | https://www.youtube.com/watch?v=NJQH4C5M6b0 | 13:16 | mat | VG | low-back strengthen + stretch (PT-led) | Low risk; "strengthen and stretch your low back" |
| 6 | Back Pain Relief Exercises - 10 Minute Pilates for Back Pain! | Jessica Valant | https://www.youtube.com/watch?v=i-VOH-3fTMk | 10:37 | mat | VG | back stretch + strengthening | Low risk |
| 7 | Pilates for Back Pain Workout: 15 Minute Physiotherapy Clinical Pilates Exercise for Beginners | Your Pilates Physio | https://www.youtube.com/watch?v=6D3HIiIPvdE | 17:00 | mat | VG | clinical Pilates core/back (physio-led) | Low risk (clinical) |
| 8 | Gentle Pilates - 15 Minute Pilates for Beginners Workout! | Jessica Valant | https://www.youtube.com/watch?v=CdjRQ6GG8bA | 17:24 | mat | VG | full body, joint-protective | Low risk; suitable after injury or surgery per description |
| 9 | Gentle Core Workout - 15 Minute Beginner Core Workout | Jessica Valant | https://www.youtube.com/watch?v=QBqlh_wzFP0 | 15:39 | mat | VG | deep core | Low risk; pitched for back pain |
| 10 | Chair Workout - 12 Minute Seated Pilates Exercises! | Jessica Valant | https://www.youtube.com/watch?v=DXQs13e9BVA | 13:25 | chair | VG | seated core/arms/legs | Low risk |
| 11 | Chair Pilates for Seniors to build Core Strength in a Safe and Gentle Way \| 15 Minutes | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=LKQzfHYaHio | 17:46 | chair | VG | seated core | Low risk |
| 12 | Standing Beginner Pilates Workout and Stretch \| 10 Min | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=4ID-QDXOyjU | 10:41 | none (standing) | VG | standing legs/balance + stretch | Low risk |
| 13 | Pilates for Beginners Workout (no equipment needed!) | Lindywell, Pilates + Balanced Living by Robin Long | https://www.youtube.com/watch?v=SD9u0yHY6HY | 12:56 | mat | VG–G | full-body basics | Check for roll-ups/hundred (classical) |
| 14 | Back to Basics Pilates Workout | Lindywell, Pilates + Balanced Living by Robin Long | https://www.youtube.com/watch?v=yOQb_skW6mQ | 9:57 | mat | VG–G | basics | Check for roll-ups |
| 15 | Gentle Morning Pilates Routine | Lindywell, Pilates + Balanced Living by Robin Long | https://www.youtube.com/watch?v=wiYwVg8wsyI | 11:59 | mat | VG | gentle mobility + core | Low risk (more mobility than strength) |
| 16 | 15 Minute Wall Pilates Workout for Beginners | Jessica Valant | https://www.youtube.com/watch?v=rfgfCWZZ-0U | 14:20 | wall + mat | G | glutes/legs/core using wall | Low risk; wall bridges load glutes well |

#### Tier 2: Gentle (weeks 5–14): beginner full body plus targeted glutes, legs and arms

| # | Title (exact, oEmbed) | Channel | URL | Duration | Equip. | Diff. | Focus | Back-risk notes |
|---|---|---|---|---|---|---|---|---|
| 17 | Pilates for Beginners - 15 Minute Beginner Pilates Workout | Jessica Valant | https://www.youtube.com/watch?v=iY0acFOmbgI | 14:58 | mat | G | full body | Low risk |
| 18 | Basic Pilates for Beginners - 15 Minute Pilates Workout | Jessica Valant | https://www.youtube.com/watch?v=_en_PIYjveg | 16:46 | mat | G | full body basics | Low risk |
| 19 | Basic Pilates for Beginners | Jessica Valant | https://www.youtube.com/watch?v=0PK8kv-AN7g | 15:20 | mat | G | full body basics | Low risk |
| 20 | 10 Minute Pilates for Beginners - Beginner Pilates at Home | Jessica Valant | https://www.youtube.com/watch?v=xDzfWwlvUfM | 13:29 | mat | G | full body | Low risk |
| 21 | 15 Minute Beginner Core Workout - Core Strength Exercises for Everyone! | Jessica Valant | https://www.youtube.com/watch?v=N1l5YZ_g_mM | 16:31 | mat | G | core | Check: may include chest-lift/curl-up reps |
| 22 | 10 Minute PILATES CORE WORKOUT - Beginner Friendly! | Jessica Valant | https://www.youtube.com/watch?v=YQfPxu1GWmw | 12:29 | mat | G | core | Check: may include curl-ups |
| 23 | 15 Min Beginner Pilates \| Gentle Full Body Flow | Flow with Mira | https://www.youtube.com/watch?v=tov0o3mi5h8 | 16:58 | mat | G | full body | Low–moderate; check for roll-ups |
| 24 | 15 min Pilates Workout for Beginners | Flow with Mira | https://www.youtube.com/watch?v=6ZD4d3_q9Ns | 16:58 | mat | G | full body | Check for roll-ups/hundred |
| 25 | 20 min PrePilates Exercises 1 \| Beginner Workout | Flow with Mira | https://www.youtube.com/watch?v=mlSg-gPy2J0 | 18:14 | mat | VG–G | pre-Pilates fundamentals | Low risk |
| 26 | Do This 15 MINUTES Workout To Fix Your Back Pain | Flow with Mira | https://www.youtube.com/watch?v=R4V_0DCmEV8 | 18:27 | mat | G | back-care strength | Low risk (title); check content |
| 27 | Standing Full Body Workout - 15 Minute Standing Workout at Home | Jessica Valant | https://www.youtube.com/watch?v=nXY-OJCeXok | 14:05 | none (standing) | G | legs/glutes/arms standing | Low risk; good for days when floor work aggravates the back |
| 28 | 10-Minute Pilates Workout (Standing Exercises!) | Lindywell, Pilates + Balanced Living by Robin Long | https://www.youtube.com/watch?v=im3VdYZaUz8 | 11:11 | none (standing) | G | standing legs/core | Low risk |
| 29 | Standing Pilates for Strong Legs, Glutes and Core. Improve Balance & Strength  \| 10 min Pilates | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=fw2mCof8OP8 | 9:51 | none (standing) | G | legs/glutes/balance | Low risk; slightly under 10 min |
| 30 | 10 Minute Glute Workout - No Squats! | Jessica Valant | https://www.youtube.com/watch?v=CMHdLBGm5bE | 11:59 | mat | G | glutes | Low risk; check for bridges (good) and prone leg lifts (mild extension) |
| 31 | 10 Minute Glute Workout - At Home, No Equipment! | Jessica Valant | https://www.youtube.com/watch?v=83w1W1-BvEU | 10:51 | mat | G | glutes | Low risk |
| 32 | 10 Minute Pilates Workout for Legs and Hips - No Equipment Needed! | Jessica Valant | https://www.youtube.com/watch?v=U_rNh1_MYIg | 12:32 | mat | G | legs/hips (side-lying) | Low risk |
| 33 | 10 Minute Pilates Workout at Home - Gentle on Your Arms! | Jessica Valant | https://www.youtube.com/watch?v=Un4euA4WICI | 13:04 | mat | G | full body, wrist/arm-friendly | Low risk |
| 34 | 10 Minute Arm Workout - Pilates Arms Workout at Home! | Jessica Valant | https://www.youtube.com/watch?v=b1zU6ySKPs4 | 11:48 | none | G | arms/upper body (bodyweight) | Check for planks/push-ups (progress later) |
| 35 | Pilates Upper Body Workout! | Jessica Valant | https://www.youtube.com/watch?v=TGdwNXs-QU0 | 11:19 | none | G–M | upper body | Check for planks |
| 36 | 15 Minute Upper Body Pilates Workout \| Pilates for Beginners | Pilates with Ashley | https://www.youtube.com/watch?v=gc5fX4AQD-0 | 14:37 | none (title) | G | upper body | Unverified content; check for push-ups |
| 37 | 15 Minute Pilates for Back Pain \| Pilates for Beginners | Pilates with Ashley | https://www.youtube.com/watch?v=8BDdPTW4NCw | 14:02 | mat | VG–G | back-care core | Low risk (title) |
| 38 | Quick Full Body Pilates Workout | Lindywell, Pilates + Balanced Living by Robin Long | https://www.youtube.com/watch?v=kwYMSuLxRN4 | 13:22 | mat | G–M | full body | Check for roll-ups/rolling like a ball |
| 39 | 15 min Beginner Pilates | Trifecta Pilates | https://www.youtube.com/watch?v=bbsElOlWBcw | 15:45 | mat | G | classical beginner | Classical order may include hundred, roll-up, spine twist; check |
| 40 | PILATES FOR BEGINNERS: STRENGTHEN YOUR CORE IN 15 MINUTES | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=rIK-4alsZ0w | 20:00 | mat | G | core | Check for curl-ups |

#### Tier 3: Back strengthening (gentle to moderate; add once foundations feel easy)
Back-strength videos almost certainly include **prone back extension** (swimming, swan, "superman"-type moves). That is useful but should be introduced carefully and kept to small ranges if extension aggravates symptoms. This is inferred from the titles and Pilates convention, not confirmed by watching.

| # | Title (exact, oEmbed) | Channel | URL | Duration | Equip. | Diff. | Back-risk notes |
|---|---|---|---|---|---|---|---|
| 41 | 10 Minute Pilates Back Workout - Upper and Lower Back Workout! | Jessica Valant | https://www.youtube.com/watch?v=ChYOlljDZ8s | 12:18 | mat | G | Likely prone extension |
| 42 | 15 Minute Pilates Back Workout - Back Workout at Home! | Jessica Valant | https://www.youtube.com/watch?v=sacNb0RrptE | 15:05 | mat | G–M | Likely prone extension |
| 43 | 15 Minutes Back Workout Stronger Back + Better Posture \| Beginner Pilates Workout | Flow with Mira | https://www.youtube.com/watch?v=BaKbwxq6nVU | 18:47 | mat | G–M | Likely prone extension |
| 44 | Standing Pilates for a Stronger Back and Posture 15 Min | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=8Oft_tKSRag | 16:13 | none (standing) | G | Standing, so avoids prone extension; good alternative |
| 45 | Daily Pilates for Back Pain Relief \| Core & Glutes \| 15 Min | Lilly Sabri | https://www.youtube.com/watch?v=Svhe_x_f1YQ | 15:33 | mat | G–M | Lilly Sabri's general style is more intense; check |

#### Tier 4: Moderate to stronger (months 4–6)

| # | Title (exact, oEmbed) | Channel | URL | Duration | Equip. | Diff. | Back-risk notes |
|---|---|---|---|---|---|---|---|
| 46 | 15 Minute Full Body Pilates Workout - No Equipment Needed! | Jessica Valant | https://www.youtube.com/watch?v=-ZzWo-jwDIQ | 14:58 | mat | M | Check for roll-ups/planks |
| 47 | 20 Minute Full Body Pilates Workout For Beginners - No Equipment! | Jessica Valant | https://www.youtube.com/watch?v=VJT6CPSK94Q | 18:35 | mat | G–M | Low–moderate |
| 48 | 15 Minute Pilates Workout - Beginner \| Intermediate Pilates at Home | Jessica Valant | https://www.youtube.com/watch?v=sZu2sqMP7DI | 13:35 | mat | M | Check for roll-ups |
| 49 | 15 Minute Full Body Bodyweight Workout | Jessica Valant | https://www.youtube.com/watch?v=Gc6LiaPyvL8 | 13:03 | none | M | Strength-style; check for squats/lunges/planks |
| 50 | 12 Minute Booty Workout - Pilates for Legs Workout at Home! | Jessica Valant | https://www.youtube.com/watch?v=G-AAfFYzll0 | 12:29 | mat | M | Low back risk (glute-focused) |
| 51 | 10 Minute Leg Workout - Pilates For Legs and Hips! | Jessica Valant | https://www.youtube.com/watch?v=huVfhxcOLaw | 12:24 | mat | M | Low back risk |
| 52 | 12 MIN BOOTY WORKOUT \|\| Sculpting Pilates (Knee Friendly & No Squats) | Move With Nicole | https://www.youtube.com/watch?v=oYrgxnRDhIc | 14:24 | mat | M | Low back risk; quadruped and side-lying |
| 53 | 15 MIN LOWER BODY / GLUTES WORKOUT \|\| At-Home Pilates (Stretch Included) | Move With Nicole | https://www.youtube.com/watch?v=A3lhL6U0hNQ | 18:35 | mat | M | Low back risk |
| 54 | 15 min Pilates Abs & Glute Workout \| Pilates for Beginners to Transform Your Core & Lift Your Booty | Flow with Mira | https://www.youtube.com/watch?v=lkhsuTTqGXk | 15:17 | mat | M | "Abs" content: check for crunch/curl-up reps |
| 55 | 15 min Abs and Hip Workout \| Pilates for Beginners | Flow with Mira | https://www.youtube.com/watch?v=K3GLIs6yNp4 | 15:41 | mat | M | Check for crunches |
| 56 | 15 min Everyday Pilates Abs & Core \| No Crunches | Rachel's Fit Pilates | https://www.youtube.com/watch?v=S5gaAcfGWiU | 17:17 | mat | M | Explicitly "No Crunches"; good back-friendly core progression |
| 57 | 15 min Pilates Arms Toning Workout - NO Equipment \| ALL STANDING Pilates | Rachel's Fit Pilates | https://www.youtube.com/watch?v=GnKkj_BD_EM | 16:52 | none (standing) | M | Low back risk |
| 58 | 💫 15 Minute Standing Pilates Total Body Workout / No Equipment Pilates | Pilates by Deanndria | https://www.youtube.com/watch?v=pm4k0DdUmE4 | 14:37 | none (standing) | M | Low back risk; check pace |
| 59 | 15 Minute Full Body Pilates Workout \| At home \| No equipment | The Girl With The Pilates Mat | https://www.youtube.com/watch?v=kMXPmrPPSNM | 18:42 | mat | M | Check for roll-ups |
| 60 | 15 MIN EXPRESS PILATES WORKOUT \|\| At-Home Mat Pilates (No Equipment) | Move With Nicole | https://www.youtube.com/watch?v=MaQ7LZcS2ig | 18:37 | mat | M–S | Express classical-style; likely hundred, roll-up, teaser-type moves; month 6 only, modify |
| 61 | 15 Minute Full Body Pilates Workout - Intermediate Pilates at Home | Jessica Valant | https://www.youtube.com/watch?v=jV9oV-ndPo8 | 14:07 | mat | S | Intermediate; final-phase "test" session |

(A note on the channel name: oEmbed returns "Rachel’s Fit Pilates" with a typographic apostrophe.)

### Inferences
- Jessica Valant alone can cover about 60% of a 6-month plan. She is the only creator here who has PT-led back sessions alongside dedicated glute, leg, arm, chair, wall and standing sessions, so building the plan around her gives consistent cueing and pacing.
- Standing sessions (#12, 27–29, 44, 57, 58) are useful "flare-day" swaps because they avoid floor flexion and prone extension.
- For a user with back problems, the main risks are repeated flexion under load (roll-ups, the hundred, crunch-style "abs" classes), twisting under load, and prone extension. Classical-style express classes (Move With Nicole, Trifecta, Lindywell "full body") are the most likely to contain these and belong late in the plan.

### Gaps
- No video was watched end to end, so the back-risk column is inferred from titles, descriptions and creator conventions. Before final selection, someone should preview the "check" items.
- Exact equipment lists were not confirmed beyond titles and descriptions. Most Jessica Valant videos say "no equipment" in the title, but some bodyweight ones may optionally use a pillow or towel.
- Kalm Pilates "15 min Pilates Workout for Back Pain - Be Pain Free!" (https://www.youtube.com/watch?v=jITy0dQHm7I, 15:19) returned **oEmbed 401** (not embeddable), so it is excluded.
- Not covered: Pilates Anytime has only a few free YouTube mat classes in this range (e.g. "Quick At-Home Mat Pilates Workout", -geqAd-oHhY, 11:48). That one was seen in search but **not oEmbed-checked**. Kathryn Morgan, Melissa Wood, Hannah Ruth and Bailey Brown were not researched for lack of time. Pamela Reif was seen in search ("15 MIN BOOTY WORKOUT, LOW IMPACT", p-uUnrCdhR8) but excluded as too intense and not oEmbed-checked.

## For each video: URL, title, channel, duration, equipment, difficulty, back-risky moves

### Takeaway
See the four tiered tables above: 61 videos, all oEmbed-verified (200), with durations from the YouTube listings. About 45 fall into the 10–20 minute window with a gentle to moderate profile. Duration and title are confirmed. Back-risk flags are inferred, not confirmed.

### Cited Findings
- All titles and channels in the tables are the exact oEmbed `title` and `author_name` values, retrieved via `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=<ID>` (HTTP 200 for every listed ID). — [oEmbed example](https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=CdjRQ6GG8bA)
- Durations come from YouTube search-result listings, for example [search: "jessica valant 15 minute beginner pilates"](https://www.youtube.com/results?search_query=jessica+valant+15+minute+beginner+pilates) and [search: "pilates for back pain beginner 15 minute"](https://www.youtube.com/results?search_query=pilates+for+back+pain+beginner+15+minute). For NJQH4C5M6b0, i-VOH-3fTMk, 6D3HIiIPvdE, CdjRQ6GG8bA, QBqlh_wzFP0 and GWTPM Parts 1–4, the watch-page `lengthSeconds` matched: 13.3, 10.6, 17.0, 17.4, 15.7, 11.9, 11.3, 11.6 and 14.5 min.
- Rachel's Fit Pilates "15 min Everyday Pilates Abs & Core | No Crunches" explicitly avoids crunches (from the title). — [YouTube S5gaAcfGWiU](https://www.youtube.com/watch?v=S5gaAcfGWiU)
- Move With Nicole labels its "12 MIN BOOTY WORKOUT" as "Knee Friendly & No Squats". — [YouTube oYrgxnRDhIc](https://www.youtube.com/watch?v=oYrgxnRDhIc)

### Inferences
- Suggested progression for the 6 months:
  - Months 1–1.5: Tier 1 (GWTPM Parts 1–4, then JV back-pain, gentle and core sessions, plus chair and wall).
  - Months 1.5–3.5: Tier 2 rotated across full-body, glutes/legs, arms and standing days.
  - Month 3 onward: introduce Tier 3 back-strength sessions.
  - Months 4–6: Tier 4, with #60–61 as the stretch goal.

### Gaps
- Some durations sit just under 10 min (e.g. #14 at 9:57, #29 at 9:51) or close to 20 (#40 at 20:00). Several "15 min" Move With Nicole videos run about 18–19 min including warm-up and cool-down.
- Upload dates and view counts were not collected.

## Are there multi-week beginner pilates series/playlists that already progress?

### Takeaway
Two short, ordered beginner series were found and fully verified. Several larger beginner playlists exist, but their contents could not be listed because YouTube playlist pages redirected (HTTP 302) for automated requests. I did not find a true multi-week, physio-progressed pilates series on YouTube in the 10–20 minute range.

### Cited Findings
**Series A: The Girl With The Pilates Mat, Beginner Pilates Class Parts 1→4.** All oEmbed 200, about 11–14.5 min each, meant to be done in order.
1. https://www.youtube.com/watch?v=D9Sb1Zi7AQA (11:51)
2. https://www.youtube.com/watch?v=LdutGxLcP80 (11:18)
3. https://www.youtube.com/watch?v=OgPn9asAOHg (11:35)
4. https://www.youtube.com/watch?v=-Rroge5iLlM (14:31)

It sits inside the playlist "Pilates Foundation Course | Start Your Pilates Journey Here | Absolute Beginners Pilates": https://www.youtube.com/playlist?list=PLiAecv7YEF5iXVJNoh8RtpAFcMr_ISEqw. The full playlist contents were not listed. — [search results](https://www.youtube.com/results?search_query=girl+with+the+pilates+mat+beginner+pilates+class+part+2+of+4)

**Series B: Rachel's Fit Pilates, "7 Day True Beginner Pilates Challenge for Weight Loss".** Playlist: https://www.youtube.com/playlist?list=PL6F8elYp4eOFQq1Cz_W8ohx7PSxdk1wdW. Each day is oEmbed 200. The "weight loss" framing is marketing; the sessions themselves are low-impact pilates (inferred from titles).
1. Day 1, Full Body: https://www.youtube.com/watch?v=86xpLkFp0LM (15:47)
2. Day 2, Abs + Arms: https://www.youtube.com/watch?v=LqCU6TvPPdw (11:59). Check for crunches.
3. Day 3, Glutes + Thighs: https://www.youtube.com/watch?v=S_K11rxY4FA (13:15)
4. Day 4, Stretch & Flexibility: https://www.youtube.com/watch?v=-nvGeebjehc (11:52). This is a stretch day, not strength.
5. Day 5, Full Body Workout: https://www.youtube.com/watch?v=h_lwc_zFaG4 (14:45)
6. Day 6, Standing Arms + Abs: https://www.youtube.com/watch?v=EkRa_-ay4MQ (15:38)
7. Day 7, Glutes, Thighs & Abs: https://www.youtube.com/watch?v=O5ZRzN9hCLE (18:07)

Source: [search results](https://www.youtube.com/results?search_query=rachel%27s+fit+pilates+7+day+beginner+pilates+challenge+day+3)

**Other playlists.** Their IDs were seen in search results, but their contents and order were not retrieved:
- Jessica Valant, "Beginner": https://www.youtube.com/playlist?list=PLU9JyXjaxVhZz2CspinQj8Mi_R1BEEUi3
- Jessica Valant, "Back pain": https://www.youtube.com/playlist?list=PLU9JyXjaxVhYkgrmM18FZt1hBu3sZRzsq
- Jessica Valant, "Arms": https://www.youtube.com/playlist?list=PLU9JyXjaxVhadN87slx-ntQfVRITJ-Dzm
- Flow with Mira, "Pilates for Beginners | Start Here": https://www.youtube.com/playlist?list=PLLLK9RFD5Lln2i5407nnCLxhIKwBz4tU1
- Rachel's Fit Pilates, "28 Day Beginner Pilates Challenge for Weight Loss + Strength": https://www.youtube.com/playlist?list=PL6F8elYp4eOFCIMT4EzJbWX8llDIRqtyq. Day 1 is "Beginner Pilates for Weight Loss & Strength 28 Day Challenge Day 1", XFZNWYohDH0, 17:29; not oEmbed-checked. Some days run 20–28 min.
- Rachel's Fit Pilates, "7 Day Wall Pilates Challenge": https://www.youtube.com/playlist?list=PL6F8elYp4eOEnmfBnBwIKUx5WOh2Gp48M
- Move With Nicole, "10-15 Minutes": https://www.youtube.com/playlist?list=PLipSZg1JNsC_uKB9PQoIlTao6ZCWlnZPE

### Inferences
- Neither verified series spans 6 months. A practical structure is GWTPM Parts 1–4 (weeks 1–2), then Rachel's 7-day series (weeks 3–4, possibly repeated), then the creator-mixed tiers above for months 2–6.
- Rachel's Fit Pilates has several "28 Day" challenges with overlapping "Day N" titles: weight-loss, Pilates x Strength, and wall pilates. Their day numbering is ambiguous in search, so they should not be sequenced without viewing the playlist.

### Gaps
- Playlist page contents (order, full membership) could not be fetched because of HTTP 302 redirects for automated requests. Ordering for the "other playlists" is unknown.
- No physio-designed multi-week progressive YouTube series in the 10–20 minute range was found. The NHS "Introduction to Pilates – Workout 1" (44HquH6QyXc, 31:23) and HSE "Pilates for Beginners: Session 1" (HTtqxCOuV60, 28:23) were seen but are about 30 min and were not oEmbed-checked.
