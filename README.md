# Pulim ketdi

Firibgarlikka uchragan odamga birinchi 30 daqiqada nima qilishni ko'rsatadigan PWA.
O'zbek (lotin) va rus tilida. Oflayn ishlaydi. Hech qanday ma'lumot serverga yuborilmaydi.

## Buyruqlar

| Buyruq | Nima qiladi |
|---|---|
| `npm run dev` | Ishlab chiqish serveri (service worker o'chiq) |
| `npm run build` | `out/` ga statik eksport + CSP + `sw.js` + `.nojekyll` |
| `npm test` | Content, ariza va build natijasi testlari |
| `npm run test:all` | Build + testlar |
| `npm run test:offline` | Chrome/Edge'da haqiqiy oflayn tekshiruv (avval `build`) |
| `npm run serve` | `out/` ni `http://localhost:4173` da ochish |
| `STRICT_CONTENT=1 npm test` | Birorta `TEKSHIRILSIN` qolgan bo'lsa xato (chiqarishdan oldin) |

GitHub Pages uchun: `BASE_PATH=/repo-nomi npm run build`. `.github/workflows/pages.yml` buni avtomatik qiladi
(Settings → Pages → Source: GitHub Actions).

## Matn va raqamlar

Hammasi bitta faylda: [`content/content.ts`](content/content.ts).

Tasdiqlanmagan raqam yoki rasmiy tartib `check: { status: "TEKSHIRILSIN", source: "" }` bilan belgilangan
va ilovada sariq **TEKSHIRILSIN** belgisi bilan ko'rinadi. Rasmiy manba bilan tekshirgach:

```ts
check: { status: "TASDIQLANGAN", source: "https://..." }
```

`source` bo'sh bo'lsa, test o'tmaydi.

Hozir tekshirilishi kerak:
- `contacts.police` — 102 raqami
- `contacts.bank`, `contacts.operator` — izoh matni (raqam foydalanuvchining o'zida)
- `contacts.telegram` — yordam sahifasi havolasi
- "ichki ishlar organlariga xabar qilish" va "begona to'lovni bankka aytish" qadamlari
- `ariza` — qabul qiluvchi organ nomi va ariza shakli

## Xavfsizlik

- Karta raqami, SMS-kod, PIN, parol uchun maydon yo'q. Ariza tavsifiga yozilsa, darhol
  `[O'CHIRILDI]` bilan almashtiriladi (`lib/ariza.ts`).
- Katakchalar va ariza qoralamasi faqat `localStorage` da. "Kiritilgan ma'lumotni o'chirish" tugmasi bor.
- Analitika, tashqi skript, tashqi shrift yo'q (`tests/build.test.ts` tekshiradi).
- **CSP** har bir HTML'ga `<meta http-equiv>` orqali qo'yiladi (`scripts/postbuild.mjs`).
  Next.js inline skriptlari SHA-256 hash bilan ruxsat etiladi, `unsafe-inline` yo'q.
  `connect-src 'self'` — tashqi serverga so'rov yuborib bo'lmaydi.
- Meta teg cheklovi: `frame-ancestors`, `report-uri` va `sandbox` meta orqali ishlamaydi.
  GitHub Pages HTTP sarlavha qo'yishga imkon bermaydi, shuning uchun clickjacking himoyasi yo'q.
  Kerak bo'lsa, sarlavha qo'ya oladigan hosting (Cloudflare Pages, Netlify) ishlating.

## Oflayn

`sw.js` build paytida yaratiladi va barcha fayllarni birinchi ochilishda keshlaydi.
Yangi build chiqsa, kesh versiyasi o'zgaradi va eski kesh o'chiriladi.
