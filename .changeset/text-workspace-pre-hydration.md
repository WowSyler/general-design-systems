---
"@wowsyler/ds-ui": minor
---

TextWorkspace: hidrasyon sürerken yazılan metin kaybolmuyor. Önceden mount efekti, render'da okuduğu eski değeri textarea'ya geri yazıyordu; arada basılan tuşlar siliniyor, hidrasyon render'ı baştan başlarsa ya da React sunucu HTML'ini atıp sayfayı yeniden çizerse metnin tamamı gidiyordu. Metin ve imleç artık ilk hidrasyon render'ından mount'a kadar izleniyor; DOM'daki daha yeni bir değer (sonradan basılan tuş, uygulamanın yazdığı metin) hiçbir zaman ezilmiyor. `onValueChange` yine bir kez çağrılır. API ve görünüm aynı. Kapsam dışı: React sunucu HTML'ini, bileşen hiç render edilmeden (ör. tembel yüklenen parçası gelmeden) atarsa.
