---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-ui-native": minor
---

Modüler paket + ikon + i18n (KIRICI kısımlar: bkz. docs/migration-0.2.md "Faz 4"):
- Alt girişler: `/charts`, `/commerce`, `/marketing`, `/iconic`, `/devtools`, `/wellness`, `/finance`, `/form` (kök barrel geriye uyumlu; Form ailesi yalnızca `/form`'da).
- `react-hook-form`, `@hookform/resolvers`, `zod` isteğe bağlı peer; `next-themes` kaldırıldı (Toaster temayı DsThemeProvider/`.dark` sınıfından okur). `tailwindcss` peer `^3.4 || ^4`.
- Tailwind v4 / Tailwind'siz kullanım için `@wowsyler/ds-ui/styles.layered.css` (`@layer ds`).
- `Icon` + `IconProvider` (web: lucide adı → bileşen haritası; native: `render(name, {size, color})`), ikon boyutları token'dan.
- `DsLocaleProvider` + `useDsMessages` (tr varsayılan, en) web ve native; 50 web + 11 native bileşenin varsayılan metinleri sözlükten. `tr` sözlüğünde İngilizce/diakritiksiz kalıntılar düzeltildi.
