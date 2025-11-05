export default function ChatList({
  chats,
  selectedChat,
  onSelectChat,
  unreadChats,
  user,
  deletedChats = new Set(),
}) {
  const myId = user?._id || user?.id;

  // ✅ filter out locally deleted chats
  const visibleChats = chats.filter((chat) => !deletedChats.has(chat._id));

  const getChatName = (chat) => {
    if (chat.isGroupChat && chat.chatName) return chat.chatName;

    const otherUser = chat.users?.find((u) => u?._id !== myId);
    return otherUser?.name || "Unknown User";
  };

  return (
    <div className="flex flex-col overflow-y-auto">
      {visibleChats.length > 0 ? (
        visibleChats.map((chat) => {
          const name = getChatName(chat);
          const firstLetter = name?.charAt(0)?.toUpperCase() || "?";

          return (
            <div
              key={chat._id}
              className={`p-3 flex items-center justify-between cursor-pointer hover:bg-[#1E2A33] ${
                selectedChat?._id === chat._id ? "bg-[#22303C]" : ""
              }`}
              onClick={() => onSelectChat(chat)}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#2A3942] rounded-full flex items-center justify-center text-white font-semibold">
                  {firstLetter}
                </div>
                <div>
                  <div className="font-medium text-sm text-gray-200 truncate w-[160px]">
                    {name}
                  </div>
                  <div className="text-xs text-gray-400 truncate w-[160px]">
                    {(() => {
                      const msg = chat.latestMessage;
                      // If user deleted chat and message existed before deletion, hide it
                      const deletedInfo = chat.userChatInfo?.find(
                        (info) => info.user === myId || info.user?._id === myId
                      );
                      if (deletedInfo?.deletedAt && msg?.createdAt) {
                        if (
                          new Date(msg.createdAt) <=
                          new Date(deletedInfo.deletedAt)
                        ) {
                          return ""; // blank, message before deletion
                        }
                      }
                      return msg?.content || "";
                    })()}
                  </div>
                </div>
              </div>

              {unreadChats[chat._id] > 0 && (
                <div className="bg-teal-500 text-white text-xs px-2 py-1 rounded-full">
                  {unreadChats[chat._id]}
                </div>
              )}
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
