import { useState, useRef, useEffect } from "react";
import DropdownMenu from "../DropdownMenu";
import { ArrowLeft } from "lucide-react";

export default function ChatHeader({
  chat,
  user,
  onDeleteChat,
  onlineUsers,
  onProfileClick,
  onBack,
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

  let otherUser = users.find((u) => u?._id !== myId) || users[0];

  const isOnline =
    !chat.isGroupChat && otherUser ? onlineUsers?.has(otherUser._id) : false;

  const profileInitial = chat.isGroupChat
    ? chat.chatName?.[0]
    : otherUser?.name?.[0] || "?";

  const getAvatar = () => {
    if (!chat.isGroupChat && otherUser?.avatar) {
      return otherUser.avatar.startsWith("http")
        ? otherUser.avatar
        : `${import.meta.env.VITE_BACKEND_URL}${otherUser.avatar}`;
    }

    if (chat.isGroupChat && chat.groupAvatar) {
      return chat.groupAvatar.startsWith("http")
        ? chat.groupAvatar
        : `${import.meta.env.VITE_BACKEND_URL}${chat.groupAvatar}`;
    }

    return null;
  };

  return (
    <div className="flex justify-between items-center bg-[#18232E] px-4 py-3 border-b border-[#2a3942] text-white">
      <div className="flex items-center space-x-3">
        <button
          onClick={onBack}
          className="lg:hidden block p-2 rounded hover:bg-[#243340]"
        >
          <ArrowLeft size={22} />
        </button>

        <button
          onClick={() => onProfileClick(otherUser || user)}
          className="w-10 h-10 rounded-full overflow-hidden bg-[#32414E] flex items-center justify-center text-gray-200 hover:opacity-80 transition"
        >
          {getAvatar() ? (
            <img
              src={getAvatar()}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            profileInitial.toUpperCase()
          )}
        </button>

        <div className="flex flex-col">
          <h2 className="font-medium">
            {chat.isGroupChat ? chat.chatName : otherUser?.name || "Unknown User"}
          </h2>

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

      <div className="relative hidden lg:block z-[999]" ref={menuRef}>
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
