# Claims audit

- Date: 2026-12-15
- Source checked: `C:\GAMEBASE.0\Main` (app), commit `f33564e`, read-only.
- This is a read-only audit. No secret, key, token or project URL is in this file.
- Site checked: `index.html` in this repo at commit `e61dcda`.

Verdicts: **Backed** = the app does this. **Partly** = true with limits. **Not backed** = the app does
not do this. **Unknown** = no evidence either way.

## Table 1: claims on the site

| # | Claim (as written) | Where | Verdict | Evidence | Suggested wording |
|---|---|---|---|---|---|
| 1 | "Game library for Windows" | index.html:87 | Backed | NSIS installer for Windows only, `src-tauri/tauri.conf.json:49`; app README "Windows only", README.md:45 | - |
| 2 | "One library for your Steam and Epic games, with backlog, wishlist and stats." | index.html:90 | Partly — Fixed in Task 010 | Steam owned games come from a proxy (`src-tauri/src/steam.rs:22`); Epic's own list cannot be read, the app says so (`src/features/epic/epic-utils.ts:7-8`: "Epic's own list cannot be read by the app."). Backlog, Wishlist and Statistics pages exist (`src/app/router.tsx:38-40`) | "One library for your games: Steam, Epic and GOG, plus titles you add by hand." |
| 3 | "Everything runs on your PC." | index.html:90 | Partly — Fixed in Task 010 | Core features are local (SQLite `src-tauri/src/db/mod.rs:32`), but 4 optional features send data out: Discover (`src-tauri/src/discovery.rs:36`), wishlist prices (`src-tauri/src/price/mod.rs:33`), Steam owned games (`src-tauri/src/steam.rs:22`), Assistant (`src-tauri/src/assistant.rs:35`) | "Your library stays on your PC. A few optional features use the internet." |
| 4 | "Runs locally" (chip) | index.html:99 | Partly — Fixed in Task 010 | Same as #3. Library, backlog, wishlist, statistics, performance, Virus Guard and downloads run locally (README.md:110-137) | "Library stored on your PC" |
| 5 | "No account needed" (chip) | index.html:100 | Backed | No sign-in, session or user id anywhere. The proxies run with JWT check off and hold no user data: `supabase/functions/steam-owned-games/index.ts:3-4`, `itad-prices/index.ts:3-4`, `rawg-games/index.ts:3-4`; app README.md:7 "There is no account" | - |
| 6 | "Deep check built in" (chip) | index.html:101 | Backed | Deep check code: `src-tauri/src/virus_guard_deep.rs:1-23`; the button is on the Virus Guard page, `src/features/virus-guard/VirusGuardPage.tsx:1308-1320` | - |
| 7 | "One library for every launcher" | index.html:136 | Partly — Fixed in Task 010 | The app finds games installed by Steam, Epic, GOG, the EA app and Ubisoft Connect only (README.md:56-57) | "One library for Steam, Epic, GOG, EA and Ubisoft" |
| 8 | "Import your Steam and Epic games, add titles by hand, and see them all in one place." | index.html:137 | Partly — Fixed in Task 010 | Steam owned games are imported through the proxy, and need a Steam account signed in on this PC (`src-tauri/src/steam.rs:3-7`, `src-tauri/src/detect/steam_accounts.rs:1-8`). Installed Steam and Epic games are found on disk, read-only (`src-tauri/src/detect/steam.rs:1-5`, `detect/epic.rs:1-7`). Epic owned games can only be added by hand (`epic-utils.ts:7-8`) | "Import your Steam games, add Epic titles by hand, and see them all in one place." |
| 9 | "See what you are playing now, what you played recently, and your Steam playtime at a glance." | index.html:151 | Backed | Cards `Playing now` (`src/features/dashboard/PlayingNowCard.tsx:20`), `Recently played` (`RecentlyPlayedCard.tsx:26`), `Steam playtime` (`MostPlayedCard.tsx:23`) | - |
| 10 | "Plan what to play next and keep track of the games you want." | index.html:164 | Backed | Backlog and Wishlist pages (`src/app/router.tsx:38-39`); wishlist price check on demand (`src-tauri/src/price/mod.rs:1-5`) | - |
| 11 | "Look at your library in numbers, with statistics and performance insights." | index.html:178 | Backed | Statistics page (`src/app/router.tsx:40`), Performance page (`router.tsx:41`, `src-tauri/src/performance.rs:1-17`). Limit: GPU readings need an NVIDIA card (README.md:54-55) | - |
| 12 | "Follow your downloads with speed, estimated time and peers." | index.html:191 | Backed | Torrent rows show speed, time left and peers (`src/features/downloads/DownloadsPage.test.tsx:324-358`, `src/features/downloads/downloads-utils.ts:225`). Peers are a torrent fact; an HTTP download has none (`src-tauri/src/torrent.rs:1-25`) | - |
| 13 | "Check files, folders and .zip archives with a Deep check that runs on your PC. No online scanning service." | index.html:203 | Partly — Fixed in Task 010 | Three different jobs: one file (`virus_guard_deep.rs`), one folder (`virus_guard_folder.rs:1-14`), the inside of a `.zip` (`virus_guard_zip.rs:31-49`). A folder check inspects programs and scripts only, and counts other files as data (`virus_guard_folder.rs:8-14`). 7z and RAR are not opened (`virus_guard_zip.rs:110-120`, `virus_guard_deep.rs:2428-2432`) | "Check a file or a folder, and look inside .zip archives, with a Deep check that runs on your PC." |
| 14 | "Check a file, a folder or a .zip archive before you run it. There is no online scanning service: everything runs on your PC." | index.html:217 | Partly — Fixed in Task 010 | Same as #13. The app itself makes no network call in any Virus Guard module (`src-tauri/src/virus_guard*.rs`: no HTTP client) | "Check a file or a folder before you run it. GAMEBASE has no online scanning service: every check runs on your PC." |
| 15 | The five check names: Windows Defender, Digital signature, SHA-256, Program header, Hidden or encoded script | index.html:222-241 | Backed | `virus_guard_deep.rs:137-148` lists 12 rows, including `defender`, `signature`, `hidden`; the PE header and the text sweep are the `pe`/`strings` checks (`virus_guard_deep.rs:82-85`); SHA-256 is computed for the result (`virus_guard_deep.rs:110`). The app shows 12 rows, not five | - |
| 16 | "Folders and .zip archives" / "Scan a whole folder, or look inside a .zip file." | index.html:248-249 | Backed — Fixed in Task 010 | Folder job `src-tauri/src/virus_guard_folder.rs:1-14`; zip reader `src-tauri/src/virus_guard_zip.rs:1-29` | - |
| 17 | "Names the threat type" | index.html:256-257 | Backed — Fixed in Task 010 | Defender names are read apart per threat: `ThreatName`, `virus_guard_deep.rs:95`, `MAX_THREAT_NAMES` `virus_guard_folder.rs:48` | - |
| 18 | "Shows its evidence" / "Every flagged check says why it was flagged." | index.html:266-267 | Backed | `Evidence` label and value lines, `virus_guard_deep.rs:70-78`; the page title `Evidence`, `src/features/virus-guard/virus-guard-utils.ts:899` | - |
| 19 | "Deep check is an extra layer. It does not replace antivirus software." | index.html:271 | Backed | The app uses the same words: "These are Defender plus GAMEBASE's own checks, not 60 antivirus engines.", `virus-guard-utils.ts:886` | - |
| 20 | "v1.0.0" and "Windows" | index.html:96, 312 | Backed | `src-tauri/tauri.conf.json:4` `"version": "1.0.0"`; installer `GAMEBASE_1.0.0_x64-setup.exe` | - |

Count: 20 claims. Backed 13, Partly 7, Not backed 0, Unknown 0.

## Table 2: facts

### 1. Network

| What | Where the code is | When |
|---|---|---|
| Discover search and the Popular/Upcoming lists | `src-tauri/src/discovery.rs:36`, proxy `supabase/functions/rawg-games` | When the user searches or browses |
| Wishlist price check | `src-tauri/src/price/mod.rs:33`, proxy `supabase/functions/itad-prices` | When the user asks for a price check |
| Steam owned games | `src-tauri/src/steam.rs:22`, proxy `supabase/functions/steam-owned-games` | When the user imports owned games |
| Assistant question | `src-tauri/src/assistant.rs:35`, proxy `supabase/functions/assistant-chat` | When the user asks a question |
| Cover images from RAWG's image host | CSP `img-src https://media.rawg.io`, `src-tauri/tauri.conf.json:44` | When a Discover cover is shown |
| Torrent downloads | `src-tauri/src/torrent.rs:1-25` (DHT and trackers) | Only while a torrent downloads |
| Browser and HTTP downloads | `src-tauri/src/browser_downloads.rs` | Only when the user downloads a file |

- The four proxies call third parties server-side: RAWG (`supabase/functions/rawg-games/logic.ts:29`),
  IsThereAnyDeal (`itad-prices/logic.ts:12`), Steam Web API (key in the function, `steam-owned-games/index.ts:5-7`),
  Google Gemini (`assistant-chat/logic.ts:35`). The keys stay in the function, never in the app.
- Four public proxy URLs are hard-coded in the app. The values are left out of this file on purpose.
- No telemetry, no analytics, no crash upload, no update check: README.md:112 and README.md:48
  ("No automatic updates"), and `src-tauri/Cargo.toml:26-31` lists no updater plugin.
- Virus Guard makes no network call. Defender may use its own cloud protection if the PC has it on;
  GAMEBASE does not set that. `src-tauri/src/virus_guard.rs:7-11` runs `MpCmdRun.exe` locally.
- Works with no internet: Library, Backlog, Wishlist (without price check), Statistics, Performance,
  Achievements, Tools, Virus Guard, Social, local downloads. Fails with a clear message:
  Discover, price check, Steam owned games, Assistant, torrents.

### 2. Accounts

- No sign-in, registration, session or user id in the app or the proxies. `src/lib/steam.ts:9` says
  "Session-only" about Steam commands, not about a login.
- The Assistant proxy limits calls per caller with a hashed IP and a daily counter,
  `supabase/migrations/20261209180000_assistant_usage.sql:1-11`. No account, no raw address stored.
- Steam owned games needs a Steam account already signed in on this PC, `src-tauri/src/detect/steam_accounts.rs:1-8`.
  That is a Steam login, not a GAMEBASE account.

### 3. Data

- Everything is in `%APPDATA%\com.gamebase.desktop`: `gamebase.db`, `backups\`, `covers\`
  (README.md:100-103, `src-tauri/src/db/mod.rs:32`).
- Sent off the PC: the Discover words typed; wishlist titles or Steam app ids plus a two-letter
  country code (`src-tauri/src/price/mod.rs:36-40`); the 17-digit SteamID64 (`steam.rs:3-7`); the
  Assistant question and up to 50 titles when the box is ticked (`assistant.rs:3-6, 47`). README.md:114-124.
- No user data is uploaded, and no library is stored on a server: README.md:7-8, `assistant.rs:3-6`.
- Optional, off by default: play-session tracking and Virus Guard standby (README.md:33-39).

### 4. Steam and Epic import

- Steam, installed games: read-only from `steamapps\libraryfolders.vdf` and `appmanifest_*.acf`.
  No key, no login, no internet. `src-tauri/src/detect/steam.rs:1-5`.
- Steam, owned games: the user picks an account detected on this PC; the app sends its SteamID64 to
  the proxy, which adds the Steam Web API key. Needs internet. The list is not stored; only playtime
  is kept on a game already in the Library. `src-tauri/src/steam.rs:1-12`, `src/lib/steam.ts:48-58`.
- Epic: read-only from the launcher's `*.item` manifest files (`src-tauri/src/detect/epic.rs:1-7`).
  Epic's owned list cannot be read; the user adds Epic titles by hand
  (`src/features/epic/epic-utils.ts:7-8`). Epic games launch through Epic's own link (`epic.rs:30-35`).
- Other launchers detected: GOG, EA app, Ubisoft Connect (README.md:56-57).

### 5. The other pages

- **Assistant**: one short question (2 to 500 characters), manual only, answer cut to 1500 characters,
  nothing saved. Needs internet and the deployed proxy. `src-tauri/src/assistant.rs:3-23`.
- **Social**: builds a plain-text summary of your library and copies it to the clipboard. No upload,
  no account. `src/features/social/SocialPage.tsx:20-24`.
- **Achievements**: 12 goals computed from your own library, not Steam achievements.
  `README.md:30`; `src/features/achievements/achievements-utils.ts`.
- **Discover**: searches RAWG by title, plus Popular and Upcoming, and can add a game to the Library
  or Wishlist. Needs internet, no account. `src/features/discovery/DiscoveryPage.tsx:189-190`.
- **Performance**: live CPU, memory, disk, network, power and CPU clock from `sysinfo` on this PC;
  GPU only on an NVIDIA card. Local, no internet. `src-tauri/src/performance.rs:1-17`, README.md:54-55.
- **Tools**: the "What should I play?" picker, local (`src/features/tools/ToolsPage.tsx`).

### 6. Deep check limits

- One file: reads up to 64 MB (`READ_CAP`, `virus_guard_deep.rs:33`); 60 s per header or text check
  (`CHECK_TIMEOUT`, line 35); 20 min for the Defender row (line 37); 30 min for the SHA-256 (line 39).
- Program header rows apply to `exe, dll, sys, msi, scr, ocx, cpl, drv` (`virus_guard.rs:46`). Other
  file types are still swept for text; the header rows are marked skipped.
- `.zip` only: up to 100,000 entries, 64 MB per entry, 4 GB decompressed per job, 120 s per archive
  (`virus_guard_zip.rs:31-49`). ZIP64, 7z and RAR are not opened (`virus_guard_zip.rs:110-118`).
- Folder: 3 workers, 500 flagged files kept, 200 signature checks, programs and scripts only
  (`virus_guard_folder.rs:41-53`).
- Defender missing or not in normal mode: the row says so and the other checks still run
  (`src-tauri/src/virus_guard.rs:768`; a failed Defender call is "could not check", `virus_guard.rs:10-11`).

### 7. System requirements

- Windows only; NSIS `x64` installer (`src-tauri/tauri.conf.json:49`, installer file name).
- WebView2 is needed; it is part of Windows 10 and 11, and the installer downloads the bootstrapper
  when it is missing. `README.md:70-72`. No `webviewInstallMode` key in `tauri.conf.json`, so the
  Tauri default applies.
- Minimum Windows version: not stated in the config or code. **Not found.**
- Install for the current user only, into `%LOCALAPPDATA%\GAMEBASE`, no administrator prompt
  (`README.md:64-66`). That is the NSIS default; no `installMode` key in the config.
- No tray icon, no background service, no auto-start, no auto-update: `src-tauri/Cargo.toml:26-31`
  lists only the dialog and single-instance plugins. There is a game overlay window
  (`tauri.conf.json:25-41`), not a tray.
- 64-bit only: the installer is `x64`; no 32-bit target in the build.

### 8. Installer

- File: `src-tauri\target\release\bundle\nsis\GAMEBASE_1.0.0_x64-setup.exe`
- Size: 5,501,247 bytes
- Last write: 2026-12-14 22:53:58
- Product version: 1.0.0 (File version 1.0.0, product name GAMEBASE)
- Authenticode: **NotSigned** (no certificate)
- SHA-256 (2026-12-15): `EF15D8BC6C5D037A97EDE2B8D72469B850E98BEE9921E839C72D1A203AD1E464`
  This changes on every rebuild, so recompute it at release time.

### 9. Licence and price

- `C:\GAMEBASE.0\LICENSE` line 1: MIT License, Copyright (c) 2026 SachiYa.
- No licence check, no trial, no payment, no premium or subscription code anywhere in the app.
- The app's own bundle metadata calls it "A free, local-first Windows gaming companion."
  (`src-tauri/tauri.conf.json:53-54`) and README.md:5 says "free … open source under the MIT licence".
  The website does not claim free, which stays the user's decision.

### 10. Languages

- English only. No i18n, locale files or language setting: `src/features/settings/` holds appearance,
  backup, overlay and session cards; `AppearanceCard.tsx` has theme and accent only.

## Wording I recommend changing now

1. index.html:90 "Everything runs on your PC." -> "Your library stays on your PC. A few optional
   features use the internet."
2. index.html:99 "Runs locally" -> "Library stored on your PC".
3. index.html:90 "One library for your Steam and Epic games…" -> "One library for your games: Steam,
   Epic and GOG, plus titles you add by hand."
4. index.html:136 "One library for every launcher" -> "One library for Steam, Epic, GOG, EA and Ubisoft".
5. index.html:137 "Import your Steam and Epic games…" -> "Import your Steam games, add Epic titles by
   hand, and see them all in one place."
6. index.html:203 "Check files, folders and .zip archives…" -> "Check a file or a folder, and look
   inside .zip archives, with a Deep check that runs on your PC."
7. index.html:217 -> "Check a file or a folder before you run it. GAMEBASE has no online scanning
   service: every check runs on your PC."

## Facts the Download and FAQ sections can use

- Installer: `GAMEBASE_1.0.0_x64-setup.exe`, 5,501,247 bytes, version 1.0.0, SHA-256 above.
- The installer is not code-signed, so SmartScreen shows "Windows protected your PC"
  (README.md:74-80). Give this warning next to the download.
- Installs for the current user only, in `%LOCALAPPDATA%\GAMEBASE`; no administrator prompt
  (README.md:64-66).
- Needs Windows 10 or 11 with WebView2; the installer fetches it if it is missing (README.md:70-72).
- No account, no sign-in, no telemetry, no analytics, no cloud sync, no automatic updates
  (README.md:7-8, 44-52, 112).
- The price check asks IsThereAnyDeal for one country; the default is `US` when the setting
  `prices.country` is unset (`src-tauri/src/price/mod.rs:38-40`).
- Library data stays in `%APPDATA%\com.gamebase.desktop`; the uninstaller keeps it unless
  "Delete app data" is ticked (README.md:95-106).
- MIT licence.
- Works offline except Discover, the wishlist price check, Steam owned games, the Assistant and torrents.
- Virus Guard is local and uses Windows Defender's scanner; 7z, RAR and ZIP64 archives are not opened;
  a folder check inspects programs and scripts, not every data file.
- GPU readings need an NVIDIA card.
- English only.

## Cannot determine

- The minimum Windows version: no statement in `tauri.conf.json`, `Cargo.toml` or the docs.
- Whether Defender's cloud protection is on: it depends on the PC, not on the app.
- The GOG, EA and Ubisoft import paths were not read line by line; only the README sentence that
  names them.
- Whether the Assistant proxy is deployed today: the app reports "not configured" until it is.

## Applied in Task 010

Task 010 changed only the wording below. The audit verdicts above are unchanged. The site now uses these texts.

| # | Old wording (index.html) | New wording (index.html) |
|---|---|---|
| 1 | "One library for your Steam and Epic games, with backlog, wishlist and stats. Everything runs on your PC." | "One library for your games, with backlog, wishlist and stats. Your library stays on your PC; a few optional features use the internet." |
| 2 | "Runs locally" (hero chip) | "Library stored on your PC" |
| 3 | Card title "One library for every launcher" | Card title "One library for your games" |
| 4 | "Import your Steam and Epic games, add titles by hand, and see them all in one place." | "Import your Steam games, find games installed from other launchers, and add any title by hand." |
| 5 | "Check files, folders and .zip archives with a Deep check that runs on your PC. No online scanning service." (Virus Guard feature card) | "Check a file or a folder, and look inside .zip archives, with a Deep check that runs on your PC. No online scanning service." |
| 6 | "Check a file, a folder or a .zip archive before you run it. There is no online scanning service: everything runs on your PC." (Virus Guard lead) | "Check a file or a folder before you run it, and look inside .zip archives. GAMEBASE has no online scanning service: every check runs on your PC." |
| 7 | "Scan a whole folder, or look inside a .zip file." (highlight) | "Scan a folder for programs and scripts, or look inside a .zip file." |
| 8 | "When something is flagged, the result says what kind of threat it looks like." (highlight) | "When Windows Defender flags a file, the result shows the kind of threat it names." |

Rows marked "Fixed in Task 010" in Table 1: 2, 3, 4, 7, 8, 13, 14, 16 and 17.

Still open, and not changed by Task 010: the audit's own suggested wording for the Virus Guard feature card and lead is close to what the site says now. The two "Partly" verdicts stay "Partly" because the app's limits did not change: a folder check reads programs and scripts only, and Defender may use its cloud protection if the PC has it on.

No secret, key, token or project URL was added in Task 010.
