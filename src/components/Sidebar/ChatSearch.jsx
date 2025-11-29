// src/components/Sidebar/ChatSearch.jsx
import React from "react";

export default function ChatSearch({
  searchTerm,
  onSearchChange,
  searchResults,
  onSelectUser,
  user,
}) {
  return (
    <div className="px-3 py-2 bg-[#0D141A] border-b border-[#2a3942]">
      {/* 🔍 Search Input */}
      <input
        type="text"
        placeholder="Search or start a new chat"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-[#1E2A33] text-sm placeholder-gray-400 text-white rounded-md px-3 py-2 focus:outline-none"
      />

      {/* 🧭 Search Results */}
      {searchTerm.trim() !== "" && (
        <div className="mt-2 max-h-64 overflow-y-auto bg-[#1E2A33] rounded-md border border-[#2a3942]">
          {searchResults.length > 0 ? (
            searchResults.map((u) => (
              <div
                key={u._id}
                onClick={() => onSelectUser(u._id)}
                className="p-2 hover:bg-[#2a3942] cursor-pointer rounded flex flex-col"
              >
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">{u.name}</span>
                  {u._id === user.id && (
                    <span className="text-xs text-gray-400">(you)</span>
                  )}
                </div>
                <div className="text-xs text-gray-500">{u.email}</div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm text-center p-3">
              No users found
            </p>
          )}
        </div>
      )}
    </div>
  );
}
