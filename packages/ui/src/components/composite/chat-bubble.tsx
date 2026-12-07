/**
 * ChatBubble — AI stilist sohbet balonu (Dolap).
 * Kullanici mesajlari sagda birincil renkte, asistan mesajlari solda
 * muted arka planla gosterilir. ChatList mesajlari dikey listeler.
 */
"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chatBubbleMessages } from "@/lib/dict/chatBubble";

type ChatRole = "user" | "assistant";

export interface ChatBubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  role: ChatRole;
  avatar?: React.ReactNode;
  timestamp?: React.ReactNode;
  children: React.ReactNode;
  /**
   * Ekran okuyucuda balonun önüne okunan konuşan adı (0.5.3). Verilmezse sözlükten ("Kullanıcı"/"User",
   * "Asistan"/"Assistant"); `null` okutmaz (ör. konuşan zaten görünür bir başlıkta yazılıysa).
   */
  speakerLabel?: string | null;
}

const bubbleClasses: Record<ChatRole, string> = {
  user: "bg-primary text-primary-foreground rounded-2xl rounded-ee-sm shadow-sm",
  assistant: "bg-muted text-foreground rounded-2xl rounded-es-sm shadow-sm",
};

const wrapperClasses: Record<ChatRole, string> = {
  user: "ms-auto flex-row-reverse self-end",
  assistant: "me-auto self-start",
};

const timestampAlignClasses: Record<ChatRole, string> = {
  user: "text-end",
  assistant: "text-start",
};

const ChatBubble = React.forwardRef<HTMLDivElement, ChatBubbleProps>(
  ({ role, avatar, timestamp, children, speakerLabel, className, ...props }, ref) => {
    const m = useDsMessagesFor({ chatBubble: chatBubbleMessages });
    const speaker = speakerLabel === undefined ? m.chatBubble.speaker[role] : speakerLabel;
    return (
    <div
      ref={ref}
      className={cn("flex max-w-[80%] items-end gap-2", wrapperClasses[role], className)}
      {...props}
    >
      {avatar ? <div className="shrink-0" aria-hidden="true">{avatar}</div> : null}
      <div className="flex min-w-0 flex-col gap-1">
        {speaker ? <span className="sr-only">{speaker}:</span> : null}
        <div className={cn("px-4 py-2.5 text-sm", bubbleClasses[role])}>{children}</div>
        {timestamp ? (
          <div className={cn("text-xs text-muted-foreground", timestampAlignClasses[role])}>
            {timestamp}
          </div>
        ) : null}
      </div>
    </div>
    );
  }
);
ChatBubble.displayName = "ChatBubble";

export interface ChatListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const ChatList = React.forwardRef<HTMLDivElement, ChatListProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-3", className)} {...props}>
      {children}
    </div>
  )
);
ChatList.displayName = "ChatList";

export { ChatBubble, ChatList };
