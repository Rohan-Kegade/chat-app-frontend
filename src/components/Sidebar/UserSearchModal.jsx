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
    <div className="absolute inset-0 bg-[#111b21] bg-opacity-95 p-4 z-20 flex flex-col">
      {/* Search input */}
      <div className="flex mb-3">
        <input
          className="flex-1 bg-[#1E2A33] border border-[#2a3942] text-white p-2 rounded"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
        />
        <button
          className="ml-2 bg-[#2a3942] hover:bg-[#3b4a54] text-white px-3 rounded"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* Search results */}
      <div className="flex-1 overflow-y-auto">
        {searchResults.length > 0 ? (
          searchResults.map((u) => (
            <div
              key={u._id}
              className="p-2 hover:bg-[#202c33] cursor-pointer rounded"
              onClick={() => onSelectUser(u._id)}
            >
              <div className="font-medium text-white">{u.name}</div>
              {u._id === user.id && (
                <span className="text-sm text-gray-400">(you)</span>
              )}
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
