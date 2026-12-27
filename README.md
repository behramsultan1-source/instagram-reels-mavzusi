# instagram-reels-mavzusi

@heat_uz uchun 3D reels: **"Elektr qozon oyiga qancha tok yeydi?"** (38 soniya, 1080×1920, 24 kadr/s).

Tayyor video: `heat_uz_elektr_qozon_3d.mp4`

## Fayllar
- `main.js`: 3D sahnalar, kamera va ekrandagi matnlar (`TX` ro'yxati)
- `index.html`: sahifa va matn uslublari
- `audio.py`: musiqa va effektlar
- `render.js`: kadrlarni chiqaradi
- `sheet.sh`: sinov kadrlari, masalan `bash sheet.sh 1,5,10,24`
- `build.sh`: videoni to'liq yig'adi

## Qayta yig'ish
Node.js, Playwright (Chromium bilan), Python 3 + numpy va ffmpeg kerak.

```bash
npm install
npm run build
```

Shrift: Inter (SIL Open Font License).
