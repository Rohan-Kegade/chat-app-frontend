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
  const users = chat?.users || [];

  // ----------------------------
  //  1️⃣ Determine other user safely
  // ----------------------------
  let otherUser = users.find((u) => u?._id !== myId);

  // CASE A: Self-chat (only 1 user)
  if (!otherUser && users.length === 1) {
    otherUser = users[0];
  }

  // CASE B: Backend duplicated user in chat.users
  if (
    !otherUser &&
    users.length === 2 &&
    users[0]?._id === myId &&
    users[1]?._id === myId
  ) {
    otherUser = users[0];
  }

  // ----------------------------
  //  2️⃣ Determine online status
  // ----------------------------
  const isOnline =
    !chat.isGroupChat && otherUser ? onlineUsers?.has(otherUser._id) : false;

  // ----------------------------
  //  3️⃣ Safe avatar initial
  // ----------------------------
  const profileInitial = chat.isGroupChat
    ? chat.chatName?.[0]
    : otherUser?.name?.[0] || "?";

  return (
    <div className="flex justify-between items-center bg-[#18232E] px-4 py-3 border-b border-[#2a3942] text-white">
      {/* LEFT SIDE — Avatar + name */}
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        {/* Avatar */}
        <button
          onClick={() => onProfileClick(otherUser || user)}
          className="w-10 h-10 rounded-full overflow-hidden bg-[#32414E] flex items-center justify-center text-gray-200 hover:opacity-80 transition"
        >
          {!chat.isGroupChat && otherUser?.avatar ? (
            <img
              src={
                otherUser.avatar.startsWith("http")
                  ? otherUser.avatar
                  : `${import.meta.env.VITE_BACKEND_URL}${otherUser.avatar}`
              }
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : chat.isGroupChat && chat.groupAvatar ? (
            <img
              src={
                chat.groupAvatar.startsWith("http")
                  ? chat.groupAvatar
                  : `${import.meta.env.VITE_BACKEND_URL}${chat.groupAvatar}`
              }
              alt="Group Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            profileInitial.toUpperCase()
          )}
        </button>

        {/* Name + Online Status */}
        <div>
          <h2 className="font-medium">
            {chat.isGroupChat
              ? chat.chatName
              : otherUser?.name || "Unknown User"}
          </h2>

          {/* Online Status for 1-on-1 chat only */}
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

      {/* RIGHT SIDE — Menu */}
      <div className="relative z-[999]" ref={menuRef}>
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
          position="right"
        />
      </div>
    </div>
  );
}
