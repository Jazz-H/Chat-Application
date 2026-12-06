import { useState, useEffect, useRef } from "react";
import Message from "./Message";
import { auth } from "../../../shared/services/firebase";
import { db } from "../../../shared/services/firestore";
import {
  query,
  collection,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import type { ChatMessage } from "../models/message";
import { isSameDay, formatDaySeparator } from "../utils/time";

const PAGE_SIZE = 25;

type Status = "loading" | "ready" | "error";

interface ChatProps {
  chatPath: string[];
}

const style = {
  scroll: `flex-1 overflow-y-auto bg-black/40 backdrop-blur-sm`,
  inner: `flex min-h-full flex-col justify-end py-4`,
  state: `flex flex-1 flex-col items-center justify-center gap-2 py-16 text-white/70`,
  spinner: `h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white`,
  loadMore: `mx-auto my-3 rounded-full bg-white/10 px-4 py-1 text-sm text-white/80 hover:bg-white/20 disabled:opacity-50`,
};

const Chat = ({ chatPath }: ChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageLimit, setMessageLimit] = useState(PAGE_SIZE);
  const [status, setStatus] = useState<Status>("loading");
  const [hasMore, setHasMore] = useState(false);

  const bottomRef = useRef<HTMLSpanElement>(null);
  const lastMessageId = useRef<string | null>(null);
  const pathKey = chatPath.join("/");

  useEffect(() => {
    // Fetch the most recent `messageLimit` messages (descending), then
    // reverse for natural top-to-bottom display. This avoids loading the
    // entire collection on every mount.
    const q = query(
      collection(db, [...chatPath, "messages"].join("/")),
      orderBy("timestamp", "desc"),
      limit(messageLimit),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({
          ...(doc.data() as Omit<ChatMessage, "id">),
          id: doc.id,
        }));
        setHasMore(docs.length === messageLimit);
        setMessages(docs.reverse());
        setStatus("ready");
      },
      (error) => {
        // Most commonly a Firestore "permission-denied" if security rules
        // are misconfigured — surface it instead of failing silently.
        console.error("Failed to load messages:", error);
        setStatus("error");
      },
    );

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathKey, messageLimit]);

  // Auto-scroll to the bottom only when a genuinely new message arrives,
  // not when older messages are prepended via "load older".
  useEffect(() => {
    if (messages.length === 0) return;
    const newestId = messages[messages.length - 1].id;
    if (newestId !== lastMessageId.current) {
      lastMessageId.current = newestId;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (status === "loading") {
    return (
      <div className={style.scroll}>
        <div className={style.state}>
          <div className={style.spinner} />
          <p>Loading messages…</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={style.scroll}>
        <div className={style.state}>
          <p>Couldn’t load messages. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={style.scroll}>
      <div className={style.inner}>
        {messages.length === 0 ? (
          <div className={style.state}>
            <p className="text-lg">No messages yet</p>
            <p className="text-sm">Be the first to say hi 👋</p>
          </div>
        ) : (
          <>
            {hasMore && (
              <button
                type="button"
                className={style.loadMore}
                onClick={() => setMessageLimit((n) => n + PAGE_SIZE)}
              >
                Load older messages
              </button>
            )}
            {messages.map((message, i) => {
              const prev = i > 0 ? messages[i - 1] : null;
              const next = i < messages.length - 1 ? messages[i + 1] : null;
              const isOwn = message.uid === auth.currentUser?.uid;
              const showDate =
                !prev || !isSameDay(prev.timestamp, message.timestamp);
              const startGroup = showDate || prev?.uid !== message.uid;
              const endGroup =
                !next ||
                next.uid !== message.uid ||
                !isSameDay(message.timestamp, next.timestamp);

              return (
                <div key={message.id}>
                  {showDate && (
                    <div className="my-4 flex items-center justify-center">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/60">
                        {formatDaySeparator(message.timestamp)}
                      </span>
                    </div>
                  )}
                  <Message
                    message={message}
                    isOwn={isOwn}
                    startGroup={startGroup}
                    endGroup={endGroup}
                    chatPath={chatPath}
                  />
                </div>
              );
            })}
          </>
        )}
        <span ref={bottomRef}></span>
      </div>
    </div>
  );
};

export default Chat;
