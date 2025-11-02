import { useState, useRef, useEffect } from "react";
import DropdownMenu from "../DropdownMenu";

export default function ChatHeader({ chat, user, onDeleteChat, onlineUsers }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // get the other participant
  const otherUser = chat.users?.find((u) => u._id !== user.id);
  const isOnline = onlineUsers?.has(otherUser?._id);

  return (
    <div className="flex justify-between items-center bg-[#18232E] px-4 py-3 border-b border-[#2a3942] text-white">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-[#32414E] flex items-center justify-center text-gray-200">
          {otherUser?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="font-medium">{otherUser?.name}</h2>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                isOnline ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            {isOnline ? "Online" : "Offline"}
          </p>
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
