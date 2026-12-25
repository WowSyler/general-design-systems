"use client";

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { Minus } from "lucide-react"

import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { inputOtpMessages } from "@/lib/dict/inputOtp";

/** Değeri kullanıcı yazmış gibi değiştirir: kontrollü ve kontrolsüz kullanımda `onChange` olağan yoldan çalışır. */
function typeValue(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value)
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

/**
 * Dolu alanda tarayıcı yalnız seçili (son) haneyi değiştirir. Yapıştırılan metin tam bir kodsa alanın tamamının
 * yerine geçer; aradaki boşluk ve tireler atılır. Eksik ya da uzun metin eskisi gibi tarayıcıya ve
 * `input-otp`'ye kalır.
 */
const InputOTP = React.forwardRef<
  React.ElementRef<typeof OTPInput>,
  React.ComponentPropsWithoutRef<typeof OTPInput>
>(({ className, containerClassName, onPasteCapture, ...props }, ref) => {
  const m = useDsMessagesFor({ inputOtp: inputOtpMessages })

  // Yakalama evresinde: input-otp aynı olayı (iOS'ta ya da `pasteTransformer` ile) ikinci kez işlemesin.
  const handlePasteCapture = (event: React.ClipboardEvent<HTMLInputElement>) => {
    onPasteCapture?.(event)
    if (event.defaultPrevented) return
    const input = event.currentTarget
    const text = event.clipboardData.getData("text/plain")
    const code = props.pasteTransformer ? props.pasteTransformer(text) : text.replace(/[\s-]/g, "")
    const locked = input.readOnly || input.disabled
    // Boş alana temiz kod: olağan yapıştırma zaten doğru çalışır.
    if (!locked && (code.length !== props.maxLength || (input.value === "" && code === text))) return
    event.preventDefault()
    event.stopPropagation()
    // `pattern`e uymayan kod eskisini bozmaz.
    if (!locked && code !== input.value && (!props.pattern || new RegExp(props.pattern).test(code))) {
      const wasFull = input.value.length === props.maxLength
      typeValue(input, code)
      // input-otp `onComplete`'i yalnız uzunluk artınca çağırır; dolu alanda yeni kod da tamamlanmıştır.
      if (wasFull) props.onComplete?.(code)
    }
    // Yayılma durduğu için uygulamanın kendi işleyicisi buradan çağrılır.
    props.onPaste?.(event)
  }

  return (
  <OTPInput
    ref={ref}
    // Görünür etiket verilmediğinde varsayılan erişilebilir ad
    aria-label={props["aria-labelledby"] || props.id ? undefined : m.inputOtp.label}
    containerClassName={cn(
      // group/otp: aria-invalid gizli <input>'tadır; yuvalar kardeş olduğundan
      // geçersiz durumu kapsayıcı üzerinden (group-has) okur.
      "group/otp flex items-center gap-2 has-[:disabled]:opacity-50",
      containerClassName
    )}
    className={cn("disabled:cursor-not-allowed", className)}
    {...props}
    onPasteCapture={handlePasteCapture}
  />
  )
})
InputOTP.displayName = "InputOTP"

const InputOTPGroup = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center", className)} {...props} />
))
InputOTPGroup.displayName = "InputOTPGroup"

const InputOTPSlot = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentPropsWithoutRef<"div"> & { index: number }
>(({ index, className, ...props }, ref) => {
  const inputOTPContext = React.useContext(OTPInputContext)
  const slot = inputOTPContext.slots[index]
  const char = slot?.char
  const hasFakeCaret = slot?.hasFakeCaret ?? false
  const isActive = slot?.isActive ?? false

  return (
    <div
      ref={ref}
      className={cn(
        "relative flex h-9 w-9 items-center justify-center pointer-coarse:h-11 pointer-coarse:w-11 border-y border-e border-input text-sm shadow-sm transition-all first:rounded-s-md first:border-s last:rounded-e-md group-has-[[aria-invalid=true]]/otp:border-destructive group-has-[[aria-invalid=true]]/otp:ring-destructive",
        isActive && "z-10 ring-2 ring-ring shadow-sm",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px motion-safe:animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  )
})
InputOTPSlot.displayName = "InputOTPSlot"

const InputOTPSeparator = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentPropsWithoutRef<"div">
>(({ ...props }, ref) => (
  <div ref={ref} role="separator" {...props}>
    <Minus />
  </div>
))
InputOTPSeparator.displayName = "InputOTPSeparator"

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
