import { useState } from "react";
import ChatProvider from "./features/conversations/components/ChatProvider";
import { useChat, chatPathFor } from "./features/conversations/hooks/chat";
import SidebarNav from "./features/conversations/components/SidebarNav";
import Header from "./features/conversations/components/Header";
import Chat from "./features/messages/components/Chat";
import TypingIndicator from "./features/messages/components/TypingIndicator";
import SendMessage from "./features/messages/components/SendMessage";

const ChatShell = () => {
  const { active } = useChat();
  const chatPath = chatPathFor(active);
  const key = chatPath.join("/");
  const placeholder =
    active.kind === "room"
      ? `Message #${active.name}`
      : `Message ${active.name}`;

  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden text-white">
      <SidebarNav mobileOpen={navOpen} onClose={() => setNavOpen(false)} />

      {/* Backdrop for the mobile drawer. */}
      {navOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setNavOpen(false)}
          aria-hidden
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Header active={active} onMenu={() => setNavOpen(true)} />
        {/* Remount on conversation change so message/pagination state resets. */}
        <Chat key={key} chatPath={chatPath} />
        <TypingIndicator chatPath={chatPath} />
        <SendMessage chatPath={chatPath} placeholder={placeholder} />
      </div>
    </div>
  );
};

const ChatLayout = () => (
  <ChatProvider>
    <ChatShell />
  </ChatProvider>
);

export default ChatLayout;
