export default function ChatList({
  chats,
  selectedChat,
  onSelectChat,
  unreadChats,
  user,
  deletedChats = new Set(),
}) {
  const myId = user?._id || user?.id;

  // Remove local deleted chats
  const visibleChats = chats.filter((chat) => !deletedChats.has(chat._id));

  // Get display name
  const getChatName = (chat) => {
    if (chat.isGroupChat && chat.chatName) return chat.chatName;

    const users = chat.users || [];

    // Self chat
    if (users.length === 1 && users[0]?._id === myId) {
      return `${users[0]?.name || "You"} (You)`;
    }

    // Backend duplicated self chat
    if (
      users.length === 2 &&
      users[0]?._id === myId &&
      users[1]?._id === myId
    ) {
      return `${users[0]?.name || "You"} (You)`;
    }

    const other = users.find((u) => u?._id !== myId);
    return other?.name || "Unknown User";
  };

  // Last message preview
  const getLatestMessage = (chat) => {
    return chat.latestMessage?.content || "";
  };

  // Message time
  const getTimestamp = (chat) => {
    const time = chat.latestMessage?.createdAt;
    if (!time) return "";
    return new Date(time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper: build correct avatar URL
  const getAvatarUrl = (avatar) => {
    if (!avatar) return null;
    if (avatar.startsWith("http")) return avatar;
    return `${import.meta.env.VITE_BACKEND_URL}${avatar}`;
  };

  return (
    <div className="flex flex-col overflow-y-auto">
      {visibleChats.length > 0 ? (
        visibleChats.map((chat) => {
          const name = getChatName(chat);
          const avatarLetter = name.charAt(0).toUpperCase();

          // Determine avatar
          let avatarSrc = null;

          if (chat.isGroupChat) {
            avatarSrc = getAvatarUrl(chat.groupAvatar);
          } else {
            const users = chat.users || [];
            const otherUser = users.find((u) => u?._id !== myId) || users[0];
            avatarSrc = getAvatarUrl(otherUser?.avatar);
          }

          return (
            <div
              key={chat._id}
              onClick={() => onSelectChat(chat)}
              className={`p-3 flex items-center justify-between cursor-pointer hover:bg-[#1E2A33] transition ${
                selectedChat?._id === chat._id ? "bg-[#22303C]" : ""
              }`}
            >
              {/* LEFT SIDE: avatar + name + message */}
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full overflow-hidden bg-[#2A3942] flex items-center justify-center text-white font-semibold">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    avatarLetter
                  )}
                </div>

                {/* Text content */}
                <div className="flex flex-col">
                  <span className="font-medium text-sm text-gray-200 truncate w-40">
                    {name}
                  </span>
                  <span className="text-xs text-gray-400 truncate w-40">
                    {getLatestMessage(chat)}
                  </span>
                </div>
              </div>

              {/* RIGHT SIDE: time + unread badge */}
              <div className="flex flex-col items-end space-y-1">
                <span className="text-[10px] text-gray-500">
                  {getTimestamp(chat)}
                </span>

                {/* Unread badge */}
                {unreadChats[chat._id] > 0 && (
                  <div className="bg-teal-500 text-white text-xs px-2 py-[2px] rounded-full">
                    {unreadChats[chat._id]}
                  </div>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <p className="text-center text-gray-500 py-4 text-sm">
          No chats available
        </p>
      )}
    </div>
  );
}
