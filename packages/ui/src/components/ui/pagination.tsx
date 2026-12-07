"use client";

import * as React from "react"
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { paginationMessages } from "@/lib/dict/pagination";
import { ButtonProps, buttonVariants } from "@/components/ui/button"

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => {
  const m = useDsMessagesFor({ pagination: paginationMessages })
  return (
    <nav
      role="navigation"
      aria-label={m.pagination.nav}
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}
Pagination.displayName = "Pagination"

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row flex-wrap items-center justify-center gap-1", className)}
    {...props}
  />
))
PaginationContent.displayName = "PaginationContent"

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
))
PaginationItem.displayName = "PaginationItem"

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">

const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      className
    )}
    {...props}
  />
)
PaginationLink.displayName = "PaginationLink"

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const m = useDsMessagesFor({ pagination: paginationMessages })
  return (
  <PaginationLink
    aria-label={m.pagination.previousLabel}
    size="md"
    className={cn("gap-1 px-2.5 sm:pe-4", className)}
    {...props}
  >
    <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
    {/* Dar ekranda yalnız ikon (aria-label erişilebilir adı taşır) */}
    <span className="hidden sm:inline">{m.pagination.previous}</span>
  </PaginationLink>
  )
}
PaginationPrevious.displayName = "PaginationPrevious"

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const m = useDsMessagesFor({ pagination: paginationMessages })
  return (
  <PaginationLink
    aria-label={m.pagination.nextLabel}
    size="md"
    className={cn("gap-1 px-2.5 sm:ps-4", className)}
    {...props}
  >
    <span className="hidden sm:inline">{m.pagination.next}</span>
    <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
  </PaginationLink>
  )
}
PaginationNext.displayName = "PaginationNext"

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => {
  const m = useDsMessagesFor({ pagination: paginationMessages })
  return (
    <span
      aria-hidden
      className={cn("flex h-9 w-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">{m.pagination.more}</span>
    </span>
  )
}
PaginationEllipsis.displayName = "PaginationEllipsis"

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
