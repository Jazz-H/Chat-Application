import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import type { Timestamp } from "firebase/firestore";
import { auth } from "../../../shared/services/firebase";
import { db } from "../../../shared/services/firestore";
import { ROOMS } from "../models/rooms";
import { useChat } from "../hooks/chat";
import Logo from "../../../shared/components/Logo";
import Avatar from "../../../shared/components/Avatar";

interface Conversation {
  id: string;
  peerUid: string;
  peerName: string;
  updatedAt: number;
}

interface SidebarNavProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const SidebarNav = ({ mobileOpen, onClose }: SidebarNavProps) => {
  const [open, setOpen] = useState(true);
  const [dms, setDms] = useState<Conversation[]>([]);
  const [showAllDms, setShowAllDms] = useState(false);
  const DM_LIMIT = 10;
  const { active, openRoom, openDm } = useChat();
  const myUid = auth.currentUser?.uid;

  useEffect(() => {
    if (!myUid) return;
    const q = query(
      collection(db, "conversations"),
      where("members", "array-contains", myUid),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Conversation[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as {
            members: string[];
            memberInfo?: Record<string, { name?: string }>;
            updatedAt?: Timestamp | null;
          };
          const peerUid = data.members.find((m) => m !== myUid);
          if (!peerUid) return;
          list.push({
            id: docSnap.id,
            peerUid,
            peerName: data.memberInfo?.[peerUid]?.name || "Unknown",
            updatedAt: data.updatedAt?.toMillis() ?? 0,
          });
        });
        list.sort((a, b) => b.updatedAt - a.updatedAt);
        setDms(list);
      },
      () => undefined,
    );
    return () => unsubscribe();
  }, [myUid]);

  const itemClass = (isActive: boolean) =>
    `flex w-full items-center rounded-xl p-2.5 text-sm font-medium transition ${
      open ? "gap-3" : "justify-center"
    } ${
      isActive
        ? "bg-gradient-to-r from-blue-600/40 to-blue-500/20 text-white ring-1 ring-inset ring-blue-400/30"
        : "text-white/60 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <aside
      className={`${open ? "w-64" : "w-20"} fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col border-r border-blue-500/20 bg-slate-950/95 backdrop-blur-xl transition-transform duration-300 md:static md:z-auto md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div
        className={`flex items-center gap-2 border-b border-blue-500/20 p-4 ${
          open ? "justify-between" : "justify-center"
        }`}
      >
        {open && (
          <div className="flex items-center gap-2 overflow-hidden">
            <Logo className="h-9 w-9 shrink-0 rounded-xl shadow-lg shadow-blue-500/30" />
            <h1 className="bg-gradient-to-r from-blue-300 to-blue-500 bg-clip-text text-lg font-bold text-transparent">
              Chat App
            </h1>
          </div>
        )}
        {/* Collapse toggle (desktop) */}
        <button
          type="button"
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
          onClick={() => setOpen(!open)}
          className="hidden rounded-lg p-2 text-lg leading-none text-blue-200/70 hover:bg-blue-500/10 hover:text-white md:inline-flex"
        >
          {open ? "«" : "»"}
        </button>
        {/* Close drawer (mobile) */}
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="rounded-lg p-2 text-lg leading-none text-blue-200/70 hover:bg-blue-500/10 hover:text-white md:hidden"
        >
          ✕
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {open && (
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-blue-200/40">
            Channels
          </p>
        )}
        <ul className="space-y-1">
          {ROOMS.map((room) => {
            const isActive = active.kind === "room" && active.id === room.id;
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => {
                    openRoom(room);
                    onClose();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  title={room.name}
                  className={itemClass(isActive)}
                >
                  <span className="text-lg">{room.icon}</span>
                  {open && <span className="truncate">{room.name}</span>}
                </button>
              </li>
            );
          })}
        </ul>

        {dms.length > 0 && (
          <>
            {open && (
              <p className="mb-2 mt-5 px-2 text-xs font-semibold uppercase tracking-wider text-blue-200/40">
                Direct Messages
              </p>
            )}
            <ul className="mt-2 space-y-1">
              {(showAllDms ? dms : dms.slice(0, DM_LIMIT)).map((dm) => {
                const isActive = active.kind === "dm" && active.id === dm.id;
                return (
                  <li key={dm.id}>
                    <button
                      type="button"
                      onClick={() => {
                        openDm(dm.peerUid, dm.peerName);
                        onClose();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      title={dm.peerName}
                      className={itemClass(isActive)}
                    >
                      <Avatar name={dm.peerName} uid={dm.peerUid} size={22} />
                      {open && <span className="truncate">{dm.peerName}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {dms.length > DM_LIMIT && open && (
              <button
                type="button"
                onClick={() => setShowAllDms((v) => !v)}
                className="mt-1 w-full px-2 text-left text-xs text-blue-300/60 hover:text-blue-300"
              >
                {showAllDms ? "Show less" : `+${dms.length - DM_LIMIT} more`}
              </button>
            )}
          </>
        )}
      </nav>
    </aside>
  );
};

export default SidebarNav;
