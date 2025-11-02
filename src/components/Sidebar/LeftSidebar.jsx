import { MessageSquare, Settings } from "lucide-react";

export default function LeftSidebar({ onProfileClick, initials }) {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="w-[4rem] bg-[#1E2A32] flex flex-col justify-between items-center py-4 border-r border-[#243340]">
      {/* Top Icons */}
      <div className="flex flex-col gap-6">
        <MessageSquare
          size={24}
          className="cursor-pointer hover:text-[#25D366]"
        />
        <Settings size={24} className="cursor-pointer hover:text-[#25D366]" />
      </div>

      {/* Bottom Profile Button */}
      <button
        onClick={onProfileClick}
        className="w-10 h-10 rounded-full bg-[#25D366] text-[#0D141A] font-semibold flex items-center justify-center hover:opacity-90 transition"
      >
        {initials}
      </button>
    </div>
  );
}
