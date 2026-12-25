# Updates: the app and the website

**For:** the version in hand, from its scope to its drop: screens, faults, speed, test builds.

**Its files:** `app/`, `components/`, `lib/`, `android/`, `ios/`, outside the other sections' folders.

**Its own rules:**
- Mend with the least visible change that passes. Name any fault met on the way, and mend it when it is in these files.
- One app export for each round of fixes.
- What a reader's report says is tried on the screen it names before it is called fixed.
- The gate on a test build is run by a checker, never by the chat that built it.
- No app code is pushed while a final check runs. Save it as a patch under `docs/` until the check is over.
