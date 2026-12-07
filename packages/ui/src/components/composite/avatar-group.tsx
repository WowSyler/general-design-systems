"use client";

/**
 * AvatarGroup — Üst üste binen avatar yığını.
 * Ekip üyeleri veya katılımcıları kompakt biçimde gösterir;
 * limit aşımında "+N" dairesi ile kalan sayıyı belirtir.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { avatarGroupMessages } from "@/lib/dict/avatarGroup";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface AvatarGroupItem {
  initials: string;
  label?: string;
}

export interface AvatarGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  items: AvatarGroupItem[];
  max?: number;
  size?: "sm" | "md";
}

const sizeClasses: Record<NonNullable<AvatarGroupProps["size"]>, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
};

const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ items, max = 4, size = "md", className, ...props }, ref) => {
    const m = useDsMessagesFor({ avatarGroup: avatarGroupMessages });
    const visible = items.slice(0, max);
    const overflow = items.length - visible.length;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={m.avatarGroup.label(items.length)}
        className={cn("flex items-center -space-x-2 rtl:space-x-reverse", className)}
        {...props}
      >
        {visible.map((item, index) => (
          <Avatar
            key={`${item.initials}-${index}`}
            title={item.label}
            className={cn("ring-2 ring-background", sizeClasses[size])}
          >
            <AvatarFallback className="font-medium">
              {item.initials}
            </AvatarFallback>
          </Avatar>
        ))}
        {overflow > 0 ? (
          <div
            aria-label={m.avatarGroup.overflow(overflow)}
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
              sizeClasses[size]
            )}
          >
            +{overflow}
          </div>
        ) : null}
      </div>
    );
  }
);
AvatarGroup.displayName = "AvatarGroup";

export { AvatarGroup };
