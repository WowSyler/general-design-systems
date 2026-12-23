---
"@wowsyler/ds-ui-native": patch
---

`@wowsyler/ds-ui-native` artık React Native 0.87+ katı tipleriyle (`types_generated`) derleniyor; uygulamanın `tsconfig`'inde `react-native-legacy-deep-imports` koşuluna gerek yok.

- Ref ve olay tipleri RN sürümünden bağımsız türetiliyor. RN 0.76–0.86'da aynı tiplere çözülür; eş bağımlılık aralığı (`react-native >=0.76`, `react >=18`) ve dışa aktarılan adlar değişmedi.
- RN 0.87+ katı tiplerinde ref'i şöyle yazın: `useRef<React.ComponentRef<typeof TextInput>>(null)`.
- Çalışma zamanı davranışı değişmedi.
