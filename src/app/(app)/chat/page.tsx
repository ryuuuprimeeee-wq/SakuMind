import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatWorkspace } from "@/components/chat/chat-workspace";

export const metadata: Metadata = {
  title: "AI Chat",
  description: "Bicara dengan SakuMind, asisten AI sehari-hari Anda.",
};

export default function ChatPage() {
  return (
    <div className="h-[calc(100dvh-11.25rem)] min-h-[540px] lg:h-[calc(100dvh-7.5rem)]">
      <Suspense fallback={<div className="h-full rounded-2xl border border-white/[0.08] bg-surface/50" />}>
        <ChatWorkspace />
      </Suspense>
    </div>
  );
}
