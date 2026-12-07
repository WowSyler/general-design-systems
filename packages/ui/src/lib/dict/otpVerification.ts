/** `otpVerification` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Doğrulama kodunu girin",
  verify: "Doğrula",
  verifying: "Doğrulanıyor...",
  sentPrefix: "Kod",
  sentSuffix: "adresine gönderildi.",
  inputLabel: (length: number) => `${length} haneli doğrulama kodu`,
  notReceived: "Kod gelmedi mi?",
  resend: "Kodu tekrar gönder",
  resendIn: (countdown: string) => `Tekrar gönder (${countdown})`,
};

const en: typeof tr = {
  title: "Enter the verification code",
  verify: "Verify",
  verifying: "Verifying...",
  sentPrefix: "The code was sent to",
  sentSuffix: "",
  inputLabel: (length) => `${length}-digit verification code`,
  notReceived: "Didn't get the code?",
  resend: "Resend code",
  resendIn: (countdown) => `Resend (${countdown})`,
};

export const otpVerificationMessages = { tr, en };
