import { useState, useRef, useEffect } from "react";
import DropdownMenu from "../DropdownMenu";

export default function ChatHeader({
  chat,
  user,
  onDeleteChat,
  onlineUsers,
  onProfileClick,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const myId = user?._id || user?.id;

  // ⭐ FIX: Handle self-chat and normal chat
  const users = chat?.users || [];

  let otherUser = users.find((u) => u?._id !== myId);

  // Case 1: Only one user in DM → self-chat
  if (!otherUser && users.length === 1) {
    otherUser = users[0];
  }

  // Case 2: Backend sent two entries of the same user (self-chat)
  if (
    !otherUser &&
    users.length === 2 &&
    users[0]?._id === myId &&
    users[1]?._id === myId
  ) {
    otherUser = users[0];
  }

  const isOnline = otherUser ? onlineUsers?.has(otherUser._id) : false;

  const profileInitial = chat.isGroupChat
    ? chat.chatName?.[0]
    : otherUser?.name?.[0];

  return (
    <div className="flex justify-between items-center bg-[#18232E] px-4 py-3 border-b border-[#2a3942] text-white">
      <div className="flex items-center space-x-3">
        {/* ⭐ Avatar button now correctly opens otherUser (or yourself in self-chat) */}
        <button
          onClick={() => onProfileClick(otherUser)}
          className="w-10 h-10 rounded-full bg-[#32414E] flex items-center justify-center text-gray-200 hover:opacity-80 transition"
        >
          {(profileInitial || "?").toUpperCase()}
        </button>

        <div>
          <h2 className="font-medium">
            {chat.isGroupChat
              ? chat.chatName
              : otherUser?.name || "Unknown User"}
          </h2>

          {/* Only show online status for 1-on-1 chats */}
          {!chat.isGroupChat && otherUser && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  isOnline ? "bg-green-500" : "bg-gray-500"
                }`}
              ></span>
              {isOnline ? "Online" : "Offline"}
            </p>
          )}
        </div>
      </div>

      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="text-gray-300 hover:text-white text-xl"
        >
          ⋮
        </button>

        <DropdownMenu
          open={menuOpen}
          items={[{ label: "Delete Chat", action: onDeleteChat }]}
          onClose={() => setMenuOpen(false)}
        />
      </div>
    </div>
  );
}
