<div align="center">

# ✦ Quran App ✦

### Quran reading for Bangla beginners, step by step: **Qaida → Amma Para → Full Quran**

[![Live](https://img.shields.io/badge/🌐_Live-quran--app--bn.vercel.app-0B4F4A?style=for-the-badge)](https://quran-app-bn.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%2B_Sync-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com)

**Live site:** https://quran-app-bn.vercel.app ·
**Repository:** https://github.com/Sunjid-Ahmed/quran-app ·
**Bangla:** [README_BN.md](README_BN.md)

A free, Bangla-interface web app that teaches Quran reading from the very
first letter: Qaida lessons (letters, harakat, tanween, sukoon, madd,
tashdeed, basic tajweed), then Amma Para (Juz 30), then the complete
Quran — with real qari audio, word-by-word Bangla pronunciation and
meaning, and progress that syncs across devices.

</div>

---

## 🎬 Demo

<video controls width="720" src="https://raw.githubusercontent.com/Sunjid-Ahmed/quran-app/refs/heads/main/docs/432e31ba7e934b38d51a1d8567bac92c0a1cb73f43fad18a741941274f219eb2.mp4"></video>

📹 [Watch the demo video](https://raw.githubusercontent.com/Sunjid-Ahmed/quran-app/refs/heads/main/docs/432e31ba7e934b38d51a1d8567bac92c0a1cb73f43fad18a741941274f219eb2.mp4)



---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/home.png" alt="Home dashboard" /><br />
      <sub><b>Home dashboard</b> — streak, progress and the three learning stages</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/quran-tabs.png" alt="Full Quran browsing" /><br />
      <sub><b>Full Quran</b> — Surah / Topic / Para tabs, search, Makki–Madani filter</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/reader-playing.png" alt="Surah reader playing" /><br />
      <sub><b>Surah reader</b> — IndoPak text, pronunciation + meaning toggles, active ayah glow</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/mini-player.png" alt="Global mini player on dashboard" /><br />
      <sub><b>Global mini player</b> — surah keeps playing on the dashboard, top bar controls</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/reader.png" alt="Auto-scrolling reader" /><br />
      <sub><b>Auto line-wise scroll</b> — the playing ayah stays centred</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/qaida.png" alt="Qaida lesson" /><br />
      <sub><b>Qaida lesson</b> — letters with makhraj notes and pronunciation guide</sub>
    </td>
  </tr>
</table>

---

## ✨ Features

| Area | What you get |
| --- | --- |
| 📖 **Qaida** | Step-by-step lessons — letters & shapes, makhraj, harakat, tanween, sukoon, madd, tashdeed, basic tajweed — with quizzes, lesson unlocking and weak-letter revision |
| 🌙 **Amma Para** | Al-Fatiha + Juz 30 surahs in a beginner-friendly reader |
| 🕌 **Full Quran** | All 114 surahs organised **by surah** (search, Makki/Madani filter), **by topic** (8 topic collections: prayer & dua, patience & comfort, stories of the prophets, the afterlife, family & society, creation & nature, faith & tawhid, short surahs) and **by para** (30 juz) |
| 🔊 **Real qari audio** | Per-ayah mp3 via Quran.com (7 reciters, see below), tap any word to hear it, word highlight follows the recitation |
| ▶️ **Global mini player** | Start a surah, navigate anywhere — dashboard included — and the top bar keeps showing the surah, ayah and progress with ⏮ ▶/⏸ ⏭ ✕; auto-play advances ayah by ayah across pages; tap the title to return to the exact ayah |
| 📜 **Auto line-wise scroll** | The playing ayah smoothly scrolls to screen centre; manual scrolling pauses it briefly, then it returns to the playing line (a floating "return to current line" button appears when the active ayah is off-screen); `prefers-reduced-motion` respected |
| ⏸️ **Instant pause/resume** | Same audio element, no re-buffering or stutter; Space bar works app-wide; repeat 1/3/5/10 times, slow speed, full-surah auto-play |
| 🔤 **Bangla pronunciation** | Helper pronunciation under every word, every ayah and every Qaida line |
| 📝 **Bangla meaning** | Word-by-word meaning plus full ayah translation (Muhiuddin Khan) |
| 🎚️ **Display toggles** | Sticky pronunciation on/off and meaning on/off switches, remembered between visits (Qaida pages show pronunciation only) |
| 🎙️ **Record & compare** | Record your own voice on any ayah/line and play it back |
| 📈 **Progress** | Streak, completed lessons, bookmarks — stored locally, optionally synced with Supabase magic-link sign-in |
| 📴 **Offline mode (PWA)** | Service worker precaches the app shell and all 30 Qaida letter recordings; pages, API responses and audio you've already opened keep working without internet (stale-while-revalidate) |
| 🔖 **Continue where you left off** | Opening or playing a surah saves your exact position — the home page shows a "continue where you left off" card that jumps back to that ayah |
| 🗂️ **Bookmarks + notes** | Save any ayah with the 🔖 button, attach your own note, and find everything again in the saved list on the home page |
| ☀️ **Daily ayah** | A new ayah with Bangla meaning every day on the home page, loaded live from the Quran.com API; tap it to open the full surah |
| 🌈 **Tajweed colour coding** | Coloured tajweed text with a small legend — qalqalah, gunnah, ikhfa, idgham, iqlab, madd — parsed from the AlQuran.cloud `quran-tajweed` edition |
| 🏆 **Quiz progress + certificate** | Overall Qaida progress bar, per-quiz question progress, and a downloadable certificate PNG with your name when all lessons are complete |
| 🔎 **Search by Bangla meaning** | "search by meaning" tab on the Quran page — search the Bangla translation via the Quran.com search API and jump straight to the matching ayah |
| 🎧 **7 reciters** | Choose your qari — Mishary Rashid al-Afasy, Abdul Rahman Al-Sudais, Abu Bakr al-Shatri, Hani ar-Rifai, Mahmoud Khalil Al-Husary, Mohamed Siddiq El-Minshawi and Abdul Baset Abdul Samad (word-highlight timing stays on for Al-Afasy) |
| 🔠 **Arabic font-size slider** | 0.8×–1.6× slider in the reader toolbar, applied to Arabic words and tajweed text and remembered between visits |
| 🎯 **Para daily target** | Pick a 10/15/30/60-day plan on the home page — today's para, progress bar and a "done reading" tick to keep a Ramadan-style routine |
| 🔗 **Share preview + install** | 1200×630 Open Graph / Twitter preview image, so shared links show a proper card on Facebook/WhatsApp; web app manifest + icons let phones install it to the home screen like an app |
| 🎨 **Islamic theme** | Bright teal gradient, mosque dome/minaret silhouette, white rounded cards, mint icon tiles, girih geometry, glass toolbar, smooth animations, skeleton loading, light + dark mode, mobile-friendly |

---

## 🛠️ Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (pages router) + React 18 |
| Styling | Tailwind CSS 3 + custom Islamic theme CSS |
| Auth & sync | Supabase (magic-link email auth, Postgres + Row Level Security) |
| Quran data | Quran.com API v4 + AlQuran.cloud (live at request time) |
| Hosting | Vercel (auto-deploy from GitHub `main`) |

## 🗂️ Project structure

```
qaida-app/
├── components/   # Layout, AudioProvider (global player), MiniPlayer,
│                 # SurahReader, AyahRow, LinePlayer, DisplayToggles,
│                 # DailyAyah, ParaTarget, Certificate, ActiveLineScroll, …
├── data/         # Qaida lessons, Juz Amma list, topic collections
├── lib/          # Quran API client, Bangla pronunciation converter,
│                 # tajweed parser, bookmarks, last-read, progress + sync
├── pages/        # /  /qaida  /amma  /quran  /quran/juz  /account
├── public/       # favicon, og-image.png, manifest.json, icons, sw.js,
│                 # audio/letters/ (isolated letter-name recordings)
├── styles/       # globals.css — bright teal girih theme
├── supabase/     # schema.sql (user_progress + bookmarks, RLS)
└── docs/screenshots/
```

---

## 🚀 Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 — no API keys needed for reading; Quran text,
translation and audio load live from the public APIs below.

### Environment (optional Supabase sign-in + sync)

Copy `.env.example` to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your publishable/anon key>
```

Without these the app still works fully — progress just stays in the
browser. To enable sync:

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql)
   in the SQL editor (creates `user_progress` + `bookmarks` with
   per-user Row Level Security policies).
2. In **Authentication → URL Configuration**, set the Site URL to your
   live domain and add `https://<your-domain>/**` as a Redirect URL.

### Deploy

GitHub → Vercel with the Next.js preset. Add the two Supabase env vars in
Vercel (**Settings → Environment Variables**), deploy, then point the
Supabase Auth URLs at the production domain as above. Every push to
`main` auto-deploys.

---

## 📚 Data sources & accuracy rules

Quran text, translation and audio are **never generated, typed from
memory or edited by AI** — everything loads live from verified sources,
with attribution shown in the app:

| Content | Source |
| --- | --- |
| Arabic text (IndoPak script), word data | [Quran.com API](https://api.quran.com/api/v4) (Quran Foundation / Tanzil) |
| Bangla translation | Muhiuddin Khan, via Quran.com API |
| Recitation audio | 7 reciters (Al-Afasy, Al-Sudais, al-Shatri, ar-Rifai, Al-Husary, El-Minshawi, Abdul Baset), per-ayah + per-word files via Quran.com |
| Tajweed colour coding | [AlQuran.cloud](https://alquran.cloud) `quran-tajweed` edition |
| Bangla pronunciation | Helper generated from Quran.com Latin transliteration — not a substitute for listening to the qari |
| Qaida lessons | Qualified-qari review still pending; real recordings only — never text-to-speech |
| Qaida letter-name audio (`public/audio/letters/`) | [arabic-alphabet-audio](https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio) by razunatmohammed88-cyber, MIT License — isolated recordings saying only each letter's name |

<div align="center">

✦ ✦ ✦

*Learn to read the Quran step by step — start today.*

</div>

## License

[MIT](LICENSE) © 2026 Sunjid Ahmed Siyem. Quran text, translations, and recitation audio remain subject to their respective sources' terms.

Letter-name audio in `public/audio/letters/` is from [arabic-alphabet-audio](https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio), MIT License, Copyright (c) 2025 razunatmohammed88-cyber.
