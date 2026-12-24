/** `emailVerification` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "E-posta doğrulama",
  title: "E-posta adresinizi doğrulayın",
  description: "Size gönderdiğimiz e-postadaki bağlantıya tıklayın.",
  descriptionWithEmail: (email: string) => `${email} adresine gönderdiğimiz bağlantıya tıklayın.`,
};

const en: typeof tr = {
  label: "Email verification",
  title: "Verify your email address",
  description: "Click the link in the email we sent you.",
  descriptionWithEmail: (email) => `Click the link we sent to ${email}.`,
};

export const emailVerificationMessages = { tr, en };
