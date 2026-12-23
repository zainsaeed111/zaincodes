---
title: Google Play's Feb 2027 Deadlines: Trader Status, 16 KB, Memory
slug: google-play-february-2027-deadlines-checklist
category: mobile-development
tags: Android, Google Play, Play Console, R8, App Quality
seoTitle: Google Play February 2027 Deadlines: Full Checklist
seoDescription: Three Google Play deadlines land in February 2027: trader status and 16 KB pages on Feb 1, memory and DEX rules on Feb 15. Full checklist inside.
excerpt: February 2027 brings three Google Play deadlines within two weeks: trader status, 16 KB page sizes, and new memory/DEX limits. What each rule says, who it applies to, and the order to fix things in.
featuredImageUrl: https://images.pexels.com/photos/11773871/pexels-photo-11773871.jpeg?auto=compress&w=1260&h=750&dpr=1
featuredImageAlt: Close-up of a hand marking a date on a calendar with a pen, representing the Google Play February 2027 deadlines
authorName: Zain Saeed
authorBio: Software Engineer specializing in mobile apps (Flutter & Android Kotlin), full-stack web admin backends, and micro-SaaS products.
status: published
publishedAt: 2026-12-23
---

If you have an app on Google Play, February 2027 is not a normal month. Three deadlines land within two weeks, from different parts of Google, and missing any one can block your updates or cut your visibility for reasons unrelated to how good your app is.

On **1 February 2027**, every active developer account must declare whether it is a "trader" or "non-trader," and updates targeting Android 15 or higher that do not support 16 KB memory page sizes can no longer be released. On **15 February 2027**, new Product Requirements put hard numbers on memory use and code optimization.

One can mean a business address, another native-library rebuilds, the third a rolling 7-day measurement — a last-day fix barely registers. Here is each rule, who it hits, and the order to work in.

## TL;DR

- **1 Feb — Trader status:** Every active account declares, even if you never distribute in Europe. Missing it may block updates and can lead to global removal. Traders on personal accounts get a phone number and address shown everywhere from 1 March 2027.
- **1 Feb — 16 KB pages:** Updates targeting Android 15+ with native code must support 16 KB pages on 64-bit devices, or they cannot be released. Pure Java/Kotlin apps are usually fine.
- **15 Feb — Memory + DEX:** Stay below Google's P90 memory thresholds; apps over 10 MB DEX (games 50 MB) need 25% on each applicable optimization metric — R8 on and working.
- **Order:** trader decision first, 16 KB check second, then memory/DEX numbers, with weeks of buffer before 15 February.

## The three deadlines at a glance

| Date | What happens | Who it applies to | If you miss it |
|---|---|---|---|
| 1 Feb 2027 | Trader declaration | Every active account, worldwide | Update blocks, possible global removal |
| 1 Feb 2027 | 16 KB page-size support | Android 15+ apps with native code | Update cannot be released — see our [16 KB fix guide](/blog/flutter-16-kb-page-size-google-play-fix-2027) |
| 15 Feb 2027 | Memory + DEX requirements | All apps/games (DEX: >10 MB, games >50 MB) | Reduced visibility, update limits, paused installs |
| 1 Mar 2027 | Trader details on listings | Trader accounts | Phone/address visible everywhere |
| April 2027 | Zero-Tap Sign-In (separate) | Apps with accounts | Calendar now, fix later |

Caveat: memory/enforcement pages are still "Preview"; below is Google's published position on 23 Dec 2026 — re-check official pages in January.

## Deadline 1: Trader status by 1 February 2027

From European/UK consumer law: Play becomes an EEA/UK "online marketplace" on 1 March 2027, and consumers must be told if a seller is a trader or private individual.

The catch: Google says the declaration "must be completed by 1 February 2027, regardless of where apps are targeted or distributed." Even if your app is only in Pakistan, Brazil, or the US, you must answer. New accounts answer at sign-up; existing ones have until 1 February.

A trader acts for purposes relating to their trade, business, craft, or profession. Hobby/non-commercial activity points to non-trader. Trader signs include regular earnings from paid apps, in-app purchases, or ads; steady sales; apps as part of your livelihood or a company; and business identifiers like a D-U-N-S number. There is no published revenue threshold. But Google's own page gives an important line: **if you do not distribute in the EEA or UK, you can declare as a non-trader.** For many indie developers, that settles it.

This is guidance, not legal advice; borderline cases belong with a lawyer/accountant.

From 1 March 2027, trader details appear for users **everywhere**. Organizations show business details; a **personal account** shows a phone number and an address from your payments profile, where PO boxes are not accepted. If that address is your home and you do not want it public, a legitimate business address or organization-account conversion takes days to weeks — start in December, not late January. Non-traders keep details private; EEA/UK buyers are told consumer-protection rights do not apply.

**How to declare:** Play Console > **Manage account > Account details > About you**, follow the prompts (many accounts also see a home-page card). Traders then confirm per app under **Monitor and improve > Policy and programmes > App content**, self-certify compliance, and may need a terms link. You can update the declaration later if things change — but it must be answered by 1 February. Missing it "may trigger enforcement including app update blocks and removal from the Play Store globally," in Google's words.

## Deadline 2: 16 KB page sizes from 1 February 2027

This is the deadline most February checklists forget, landing the same day as trader status. From 1 February 2027, updates targeting Android 15 (API 35)+ that do not support 16 KB memory page sizes on 64-bit devices cannot be released.

Pure Java/Kotlin apps, including their libraries, usually already comply. The risk is native `.so` libraries — your NDK code or an SDK bundling native binaries. An old SDK can quietly be your blocker.

Check APK Analyzer's `lib` alignment column and Console warnings on the uploaded bundle. Fix by updating the SDK/plugin or rebuilding native code, then test on a 16 KB emulator — our [16 KB guide](/blog/flutter-16-kb-page-size-google-play-fix-2027) covers it. Start early: a third-party SDK blocker means waiting on someone else.

## Deadline 3: Memory and DEX rules from 15 February 2027

Flagged August 2026, made enforceable **Product Requirements** on 9 December for 15 February 2027. Memory-hungry apps degrade the device; performance is now a store rule, not a ranking nudge.

### Memory below P90 thresholds

Android vitals measures two metrics. **Memory usage (Anonymous RSS + Swap)** — private working memory: objects, caches, decoded data — applies on **Android 13 (API 33)+**. **Bitmap memory** — decoded images, including ones held after the UI is gone — applies on **Android 16 (API 36)+**, per Google's Android vitals documentation. That split matters: the metrics come from different slices of your users.

Evaluation is the **daily 90th percentile over a rolling 7-day period** — your heaviest sessions, not your average. One leaky screen hit daily by a slice of users is exactly what P90 catches. Anonymous RSS + Swap limits by RAM tier:

| RAM tier | Apps fg | Apps bg | Games fg | Games bg |
|---|---|---|---|---|
| Under 4 GB | None | None | None | None |
| 4 GB | 2 GB | 1 GB | 2.25 GB | 2 GB |
| 6 GB | 2.25 GB | 1.25 GB | 2.75 GB | 2.5 GB |
| 8 GB | 2.25 GB | 1.5 GB | 3.5 GB | 2.75 GB |
| 12 GB | 3.25 GB | 1.75 GB | 4 GB | 3.2 GB |
| 16 GB | 4.25 GB | 2 GB | 5 GB | 3.5 GB |

Bitmap limits: no foreground cap, **200 MB** for user-perceived services/background, **400 MB** cached. Phones and tablets are covered. Confirm numbers on official pages before acting — checked 23 Dec 2026, still Preview.

Fixes: downsample images, release bitmaps/listeners on close, bound caches, profile the heaviest flow.

### DEX optimization of at least 25%

Apps with **>10 MB DEX** (games >50 MB) must reach **25% coverage across optimization, shrinking, and obfuscation**, on all form factors, for metrics available for how the app was built. Read that safely: target **25% on each applicable metric separately**, since December coverage describes them as scored separately — aiming for each costs nothing if the rule is softer. **App bundle explorer** percentages for the uploaded bundle are the truth; check the artifact, not just a local build.

Practically: is R8 enabled *and effective* in release? Near-zero percentages usually mean minification off, or keep rules so broad R8 can barely remove anything. Google recommends its Configuration Analyzer for tuning rules safely.

Failing brings **reduced visibility, update limits, or paused new installs**, starting with a Console warning naming the failed requirement. But "fix it after the warning" is risky with a rolling 7-day P90 and staged rollouts.

## Checklist, in order

**This week (~30 minutes):**
- Find the trader card in Play Console; note what your listing shows today.
- Decide trader vs non-trader (no EEA/UK distribution = Google allows non-trader).
- Trader on a personal account? Check your payments-profile address now — the long-lead item.
- Check 16 KB alignment (APK Analyzer / Console warning); note unaligned libraries and their SDKs.
- Android vitals > Memory P90s + App bundle explorer DEX percentages. Now you know: paperwork month or engineering month?

**By mid-January:**
- Submit trader declaration (account, then per-app if trader). Queues get busy near deadlines.
- Ship a 16 KB-aligned build if needed; confirm the warning is gone.
- Memory close to limits? Profile heavy screens, ship fixes in a normal release.
- Any DEX metric under 25%? Tune R8, test release thoroughly, verify percentages after upload.

**Late Jan–early Feb:**
- Declaration shows complete; vitals show a week of post-fix data before 15 Feb.
- Re-read official pages for Preview refinements. Calendar April Zero-Tap Sign-In if you have accounts.

## FAQ

**Free app, no ads — must I declare?** Yes, every active account declares. Non-commercial hobby points to non-trader, especially with no EEA/UK distribution.

**What if I miss 1 February?** Trader: possible update blocks and global removal. 16 KB: non-compliant Android 15+ updates cannot be released.

**Will my home address be shown?** Trader + personal account: phone and payments-profile address shown everywhere from 1 March 2027; PO boxes not accepted. Organizations show business details.

**How do I check memory compliance?** Play Console > Android vitals > Memory: Anonymous RSS + Swap (Android 13+) and bitmap (Android 16+) P90s vs RAM-tier thresholds, rolling 7 days.

**DEX under 10 MB — done?** Exempt from the DEX percentage only. Memory and 16 KB still apply. DEX itself applies on all form factors; memory covers phones/tablets.

**What comes after February?** April 2027 Zero-Tap Sign-In for apps with accounts. See our [Mobile Development articles](/blog).

## Bottom line

February 2027 is three deadlines in one coat: a decision plus possibly an address, a build check that can block releases, and engineering with measurement lag. None needs panic; all punish procrastination predictably. Open Play Console this week, answer the trader question, check native libraries, and read your vitals and bundle numbers. Know your February before a warning email tells you.

*Checked against Google's official pages, 23 Dec 2026. Preview rules may be refined; confirm before acting. General information, not legal advice.*

### Sources

- Trader status: https://support.google.com/googleplay/android-developer/answer/17594752?hl=en-GB
- Developer Program Deadlines: https://support.google.com/googleplay/android-developer/table/12921780?hl=en
- Android vitals (Android 13+/16+ split): https://developer.android.com/google/play/vitals
- Coverage checked 23 Dec 2026: https://nextgensoft.co/blog/google-play-developer-address/ · https://appranker.net/blog/google-play-policy-deadlines · https://medium.com/@abhimanyu-sde/google-plays-15-february-2027-memory-and-r8-rules-a-practical-audit-for-android-and-flutter-apps-5a82a6485649
