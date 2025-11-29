import { useState, useRef, useEffect } from "react";
import DropdownMenu from "../DropdownMenu";

export default function SidebarHeader({ onLogout }) {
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

  return (
    <div className="flex justify-between items-center p-3 bg-[#18232E] border-b border-[#2a3942]">
      <h1 className="text-teal-400 text-xl font-semibold">ChatsApp</h1>

      <div className="relative z-[999]" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((p) => !p)}
          className="text-gray-300 hover:text-white text-xl"
        >
          ⋮
        </button>

        <DropdownMenu
          open={menuOpen}
          items={[{ label: "Logout", action: onLogout }]}
          onClose={() => setMenuOpen(false)}
        />
      </div>
    </div>
  );
}
