import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border bg-card text-card-foreground shadow",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

/** CardTitle'ın render edebileceği öğeler. */
export type CardTitleElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "div"

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /**
   * Render edilecek öğe. Varsayılan `div` (geriye uyumluluk; başlık semantiği yok).
   * Kart başlığı sayfanın başlık hiyerarşisinin parçasıysa uygun düzeyi verin
   * (ör. `as="h3"`) — WCAG 1.3.1 (Bilgi ve İlişkiler): görsel başlık, ekran
   * okuyucuda da başlık olarak duyurulmalıdır.
   */
  as?: CardTitleElement
  /**
   * Tek çocuğu (ör. `<h2>` ya da `<Link>`) Radix `Slot` ile kök yapar; sınıflar ve
   * ref çocuğa aktarılır. `asChild` verildiğinde `as` yok sayılır.
   */
  asChild?: boolean
}

/**
 * Kart başlığı. Varsayılan olarak `div` render eder; erişilebilir başlık
 * hiyerarşisi için `as="h2"`…`"h6"` (çoğunlukla `as="h3"`) ya da `asChild` kullanın.
 *
 * @example <CardTitle as="h3">Aylık özet</CardTitle>
 */
const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, as = "div", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : as
    return (
      <Comp
        ref={ref}
        className={cn("font-semibold leading-none tracking-tight", className)}
        {...props}
      />
    )
  }
)
CardTitle.displayName = "CardTitle"

/** CardDescription'ın render edebileceği öğeler (0.5.2). */
export type CardDescriptionElement = "div" | "p"

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Render edilecek öğe (0.5.2). Varsayılan `div` (geriye uyumluluk); açıklama düz metinse
   * `as="p"` paragraf semantiği verir. İçinde blok öğe (liste, `div`) varsa `div` bırakın.
   */
  as?: CardDescriptionElement
}

const CardDescription = React.forwardRef<HTMLDivElement, CardDescriptionProps>(
  ({ className, as: Comp = "div", ...props }, ref) => (
    <Comp
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
)
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
