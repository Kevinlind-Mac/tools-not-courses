# SkinScan — ingredient-label scanner (Expo MVP)

Photograph a skincare **ingredient list** → get a verdict for *your* skin type
(**Good match / Use with care / Not recommended**) → share a clean result card.
We never photograph faces.

**Business decisions (locked):** $6.99/week with a 3-day free trial · Expo client ·
paid-conversion read at **500 installs**.

---

## Run it

```bash
cd skinscan
npm install            # already done on the box
cp .env.example .env   # defaults = full mock mode (no keys needed)
npx expo start         # press i / a / w, or scan the QR with Expo Go
```

- **Expo Go / web**: works end-to-end in mock mode (mock analyzer + mock purchases).
- **Real RevenueCat purchases** need a dev build (native module):
  `npx expo run:ios` / `npx expo run:android`, or `npx eas-cli@latest build --profile development`.
- Dev shortcuts: paywall has **Skip (dev)**; scan screen has **Use demo label (dev)**;
  History has **Reset app (dev)** (wipes profile, history, mock entitlement).

Checks:

```bash
npm run typecheck   # tsc --noEmit (strict + noUncheckedIndexedAccess, noUnused*)
npm run test:mock   # runs the mock analyzer over every sample label × skin type
npx expo-doctor     # 20/20 passing at scaffold time
```

## Env variables (`.env`)

| Var | Default | Purpose |
|---|---|---|
| `EXPO_PUBLIC_ANALYZE_WORKER_URL` | – | Cloudflare Worker base URL; app calls `POST {url}/v1/analyze` |
| `EXPO_PUBLIC_USE_MOCK_ANALYZE` | `true` | `false` → use the Worker (also requires the URL) |
| `EXPO_PUBLIC_RC_IOS_API_KEY` | – | RevenueCat public SDK key (`appl_…`) |
| `EXPO_PUBLIC_RC_ANDROID_API_KEY` | – | RevenueCat public SDK key (`goog_…`) |
| `EXPO_PUBLIC_RC_ENTITLEMENT_ID` | `pro` | Entitlement that unlocks the app |
| `EXPO_PUBLIC_RC_OFFERING_ID` | `default` | Offering holding the `$rc_weekly` package |
| `EXPO_PUBLIC_MOCK_PURCHASES` | `true` | Skip the SDK entirely (auto-on when no key / on web) |
| `EXPO_PUBLIC_ALLOW_PAYWALL_SKIP` | `false` | Show “Skip” outside `__DEV__` (keep false in prod) |

`EXPO_PUBLIC_*` values are baked into the bundle — publishable keys only, never secrets.
Restart `expo start` after editing `.env`.

## Flow & structure

```
index (gate) → onboarding (skin type → concerns) → paywall → scan (camera / library)
            → analyzing → result/[id] → history
```

```
src/
  app/                    # Expo Router routes (each file = screen)
    _layout.tsx           # Stack + RevenueCat init
    index.tsx             # launch gate: onboarded? pro?
    onboarding.tsx        # 2 steps; ?edit=1 reuses it to edit profile
    paywall.tsx           # $6.99/wk + 3-day trial UI, restore, terms, dev skip
    scan.tsx              # home: take photo / choose from library / recent
    analyzing.tsx         # calls analyzeIngredientLabel(), saves to history
    result/[id].tsx       # verdict, risk/benefit tags, ingredients, disclaimer, share
    history.tsx           # local list (max 50), clear, dev reset
  components/             # ui.tsx (Button/Chip/Card/Pill), result.tsx (ScoreBadge, ShareCard…)
  lib/
    analyze.ts            # analyzeIngredientLabel(): mock ⇄ Worker; local rule engine
    ingredients.ts        # loads assets/ingredients.json, alias matching, INCI splitting
    purchases.ts          # RevenueCat wrapper (mock mode built in)
    storage.ts            # AsyncStorage: profile, history (cap 50)
    labels.ts             # copy + colors for skin types, concerns, verdicts, tags
  data/mockLabels.ts      # fake OCR outputs for the mock analyzer
  types.ts                # AnalysisResult schema = contract for the Worker
assets/ingredients.json   # 50 stub ingredients (functions, risks, comedogenic, per-skin-type fit)
```

### Result schema (what the Worker must return)

See `src/types.ts` → `AnalysisResult` (`schemaVersion: 1`): `verdict`, `score` (0–100),
`headline`, `summary`, `tags[] {kind: risk|benefit, key, label}`,
`ingredients[] {position, raw, id, name, functions, rating: good|neutral|caution|avoid, reason}`,
`confidence`, `disclaimer`, `profile`, `productName`, `source`.

## Next steps

### 1. Hook up the Worker (`src/lib/analyze.ts → workerAnalyze`)
1. Create a Cloudflare Worker with `POST /v1/analyze` taking `multipart/form-data`
   `{ image: jpeg, profile: JSON }`.
2. In the Worker: vision LLM / OCR → INCI list → match against the ingredient DB (move
   `assets/ingredients.json` to D1/KV and grow it) → rate per profile → return `AnalysisResult`.
   `scoreInciList()` in `analyze.ts` is a working reference implementation of the rating rules.
3. Auth: send the RevenueCat `appUserID`, check the entitlement server-side (RevenueCat REST
   API or webhooks → KV) and rate-limit, so the API can't be used for free.
4. Set `EXPO_PUBLIC_ANALYZE_WORKER_URL`, `EXPO_PUBLIC_USE_MOCK_ANALYZE=false`. Downscale the
   image client-side first (e.g. `expo-image-manipulator`, ~1280px) to keep it fast and cheap.

### 2. Hook up RevenueCat (`src/lib/purchases.ts`)
1. App Store Connect / Play Console: auto-renewable **weekly** subscription at **$6.99** with a
   **3-day free trial** as the intro offer.
2. RevenueCat: add the products, entitlement `pro`, offering `default` with the `$rc_weekly` package.
3. Put the public SDK keys in `.env`, set `EXPO_PUBLIC_MOCK_PURCHASES=false`, build a dev client
   (`npx expo run:ios`) and test with a sandbox account.
4. Before submission: real Terms/Privacy URLs in `paywall.tsx`, `EXPO_PUBLIC_ALLOW_PAYWALL_SKIP=false`.
   The paywall reads the price and trial from the store, so localized prices show up automatically.

## Two-week roadmap (summary)

| Days | Goal |
|---|---|
| **1–2** | Worker v0: vision model → INCI JSON; ingredient DB moved to D1 (~300 ingredients) |
| **3–4** | Wire `workerAnalyze`, image downscale, errors/retry, "couldn't read label" retake tips |
| **5–6** | RevenueCat live: products, sandbox purchases, entitlement check in the Worker |
| **7** | In-app camera (expo-camera) with a framing overlay; better share card (logo, export size) |
| **8–9** | Analytics (PostHog/Amplitude): install → onboarding → paywall view → trial → paid; crash reporting |
| **10–11** | Polish: empty/loading states, haptics, App Store screenshots, privacy labels, legal pages |
| **12–14** | TestFlight / internal testing → submit; begin buying installs; **read paid conversion at 500 installs** |

**Not in scope for the MVP:** account / cloud sync, check-ins / streaks, face photos.
