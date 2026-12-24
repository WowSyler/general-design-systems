/** `twoFactorSetup` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  qrLabel: "Doğrulama uygulaması için QR kodu",
  stepApp: "Telefonunuzda bir doğrulama uygulaması açın.",
  stepScan: "QR kodunu okutun ya da anahtarı elle girin.",
  stepCode: (length: number) => `Uygulamanın gösterdiği ${length} haneli kodu aşağıya yazın.`,
  manual: "QR kodunu okutamıyor musunuz? Bu anahtarı girin:",
  secret: "Kurulum anahtarı",
  codeLabel: "Doğrulama kodu",
  verify: "Doğrula ve etkinleştir",
  verifying: "Doğrulanıyor…",
  cancel: "Vazgeç",
};

const en: typeof tr = {
  qrLabel: "QR code for your authenticator app",
  stepApp: "Open an authenticator app on your phone.",
  stepScan: "Scan the QR code, or enter the key by hand.",
  stepCode: (length) => `Enter the ${length}-digit code from the app below.`,
  manual: "Can't scan the QR code? Enter this key:",
  secret: "Setup key",
  codeLabel: "Verification code",
  verify: "Verify and turn on",
  verifying: "Verifying…",
  cancel: "Cancel",
};

export const twoFactorSetupMessages = { tr, en };
