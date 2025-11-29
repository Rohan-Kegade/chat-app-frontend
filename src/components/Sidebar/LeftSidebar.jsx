// src/components/Sidebar/LeftSidebar.jsx
import { MessageSquare, Settings } from "lucide-react";

export default function LeftSidebar({ onProfileClick }) {
  const user = JSON.parse(localStorage.getItem("user"));

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="w-[4rem] bg-[#1E2A32] flex flex-col justify-between items-center h-full border-r border-[#243340]">
      {/* Top Icons */}
      <div className="flex flex-col gap-6 mt-4">
        <div
          title="Chats"
          className="p-2 rounded hover:bg-[#243340] cursor-pointer transition"
        >
          <MessageSquare size={22} className="hover:text-[#25D366]" />
        </div>

        <div
          title="Settings"
          className="p-2 rounded hover:bg-[#243340] cursor-pointer transition"
        >
          <Settings size={22} className="hover:text-[#25D366]" />
        </div>
      </div>

      {/* Bottom Profile Button */}
      <button
        onClick={onProfileClick}
        className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-[#25D366] text-[#0D141A] font-semibold hover:opacity-90 transition mb-4"
        title="Profile"
      >
        {user?.avatar ? (
          <img
            src={
              user.avatar.startsWith("http")
                ? user.avatar
                : `${import.meta.env.VITE_BACKEND_URL}${user.avatar}`
            }
            alt="User Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          initials
        )}
      </button>
    </div>
  );
}
