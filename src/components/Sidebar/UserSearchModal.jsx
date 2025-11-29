// src/components/Sidebar/UserSearchModal.jsx
import React from "react";

export default function UserSearchModal({
  visible,
  onClose,
  searchTerm,
  onSearch,
  searchResults,
  onSelectUser,
  user,
}) {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 bg-[#111b21]/95 p-4 z-[1200] flex flex-col animate-fadeIn">
      {/* Search input */}
      <div className="flex mb-3">
        <input
          className="flex-1 bg-[#1E2A33] border border-[#2a3942] text-white px-3 py-2 rounded focus:outline-none"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
        />

        <button
          className="ml-2 bg-[#2a3942] hover:bg-[#3b4a54] text-white px-4 rounded text-xl flex items-center justify-center"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* Search results */}
      <div className="flex-1 overflow-y-auto space-y-1">
        {searchResults.length > 0 ? (
          searchResults.map((u) => (
            <div
              key={u._id}
              className="p-3 hover:bg-[#202c33] cursor-pointer rounded transition"
              onClick={() => onSelectUser(u._id)}
            >
              <div className="font-medium text-white flex items-center gap-2">
                {u.name}
                {u._id === (user._id || user.id) && (
                  <span className="text-sm text-gray-400">(you)</span>
                )}
              </div>

              <div className="text-xs text-gray-500">{u.email}</div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm mt-4 text-center">
            {searchTerm ? "No users found" : "Search for users to start chat"}
          </p>
        )}
      </div>
    </div>
  );
}
