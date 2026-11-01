# Portfolio backup · 2026-11-01

Short note for red. Source: AppsBackup manifest + progress dump. No app code changed.

## Where things live

- **SkinScan** is in this monorepo (`tools-not-courses`). Standalone [skinscan](https://github.com/Kevinlind-Mac/skinscan) and [gongwen-skill](https://github.com/Kevinlind-Mac/gongwen-skill) repos are deprecated.
- **ScalpScan**, **CatLocker**, and **apps-batch10** are also in [AppsBackup-2026-11-01](https://drive.google.com/drive/folders/13WV9IVpwd5YHFjk3aCZZLN3S6vXuQCWe) (source tarballs; no `node_modules`, `.expo`, or local `.env`).

| App | Drive folder |
|-----|----------------|
| ScalpScan | [folder](https://drive.google.com/drive/folders/1maxHEGsua3YfBu3yrchfPh6-0shRpEY1) |
| CatLocker | [folder](https://drive.google.com/drive/folders/1vUv8819n4mI2YN6vuihfVMQ_pFr0RpOu) |
| SkinScan | [folder](https://drive.google.com/drive/folders/1EwlIH_PrTvM2iN0rUdFJyemSgsqVObww) |
| apps-batch10 | [folder](https://drive.google.com/drive/folders/1lhVaNFnhFiQU5Z-8X87_8Ul9fJPHQd_r) |

Prior Drive copies: [apps-batch10](https://drive.google.com/drive/folders/11yh4YU576DAIW9ClAmlMc8pUObjv-Zad), [MeowTrace-喵迹](https://drive.google.com/drive/folders/1hU2rR5ZsLyXIRTExqoBdzAwnGdDDXTuf). Progress doc: [Google Doc](https://docs.google.com/document/d/1oDs_njDY4_Cw5Y8ZiaR6SAfmi0zWJbSfS3xH48H3H-c/edit).

## Status

- **ScalpScan** — Expo MVP + Worker skeleton. Pricing locked: **$6.99/week** (3-day trial) + **$19.99/month**; hard wall after 3 free uses. Worker stays **MOCK and local only** (not deployed).
- **CatLocker** (was 喵迹 / MeowTrace) — rename done. Xiaohongshu D0 copy is approved; **awaiting red to self-post** (do not post on their behalf).
- **apps-batch10** — 5 Electron + 5 Expo scaffolds done. Local Mac `.dmg` / Win `.exe` still pending (`BUILD.md`).

GitHub repos for ScalpScan, CatLocker, and batch10 are not created yet. Queued, not scaffolded: ClosetSnap, CosmeTimer, CycleDay, OutfitCheck.
