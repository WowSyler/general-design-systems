/** `authForm` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  or: "veya",
  /** SocialAuthButtons düğme metni (0.5.3; önceden bileşende sabit Türkçe). */
  continueWith: (provider: string) => `${provider} ile devam et`,
  forgotPassword: "Şifremi unuttum",
  passwordMismatch: "Şifreler eşleşmiyor.",
  errorTitle: "Bir sorun oluştu",
  successTitle: "Başarılı",
  secureConnection: "256-bit SSL ile korunan güvenli bağlantı",
  fields: {
    name: { label: "Ad Soyad", placeholder: "Adınızı girin" },
    email: { label: "E-posta", placeholder: "ornek@eposta.com" },
    password: { label: "Şifre", placeholder: "••••••••" },
    confirmPassword: { label: "Şifre (Tekrar)", placeholder: "••••••••" },
  },
  modes: {
    login: {
      title: "Giriş Yap",
      description: "Hesabınıza erişmek için bilgilerinizi girin.",
      submit: "Giriş Yap",
      navPrompt: "Hesabınız yok mu?",
      navLabel: "Hesap oluştur",
    },
    signup: {
      title: "Hesap Oluştur",
      description: "Birkaç saniyede yeni bir hesap oluşturun.",
      submit: "Hesap Oluştur",
      navPrompt: "Zaten hesabınız var mı?",
      navLabel: "Giriş yap",
    },
    forgot: {
      title: "Şifreni mi unuttun?",
      description: "E-posta adresini gir, sıfırlama bağlantısı gönderelim.",
      submit: "Sıfırlama Bağlantısı Gönder",
      navPrompt: "",
      navLabel: "Girişe dön",
    },
    reset: {
      title: "Yeni Şifre Belirle",
      description: "Hesabın için yeni bir güçlü şifre oluştur.",
      submit: "Şifreyi Güncelle",
      navPrompt: "",
      navLabel: "Girişe dön",
    },
  },
};

const en: typeof tr = {
  or: "or",
  continueWith: (provider) => `Continue with ${provider}`,
  forgotPassword: "Forgot password",
  passwordMismatch: "Passwords do not match.",
  errorTitle: "Something went wrong",
  successTitle: "Success",
  secureConnection: "Secure connection protected by 256-bit SSL",
  fields: {
    name: { label: "Full Name", placeholder: "Enter your name" },
    email: { label: "Email", placeholder: "name@example.com" },
    password: { label: "Password", placeholder: "••••••••" },
    confirmPassword: { label: "Password (Again)", placeholder: "••••••••" },
  },
  modes: {
    login: {
      title: "Sign In",
      description: "Enter your details to access your account.",
      submit: "Sign In",
      navPrompt: "Don't have an account?",
      navLabel: "Create account",
    },
    signup: {
      title: "Create Account",
      description: "Create a new account in a few seconds.",
      submit: "Create Account",
      navPrompt: "Already have an account?",
      navLabel: "Sign in",
    },
    forgot: {
      title: "Forgot your password?",
      description: "Enter your email and we'll send you a reset link.",
      submit: "Send Reset Link",
      navPrompt: "",
      navLabel: "Back to sign in",
    },
    reset: {
      title: "Set New Password",
      description: "Create a new strong password for your account.",
      submit: "Update Password",
      navPrompt: "",
      navLabel: "Back to sign in",
    },
  },
};

export const authFormMessages = { tr, en };
