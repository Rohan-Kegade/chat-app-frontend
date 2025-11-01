import { useEffect, useState, useRef } from "react";
import { socket } from "../socket";
import API from "../api/axiosConfig";
import Navbar from "../components/Navbar";
import { formatDate, formatTime } from "../utils/formatters";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [unreadChats, setUnreadChats] = useState({});
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const messagesEndRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user"));

  // Auto-scroll when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Setup socket connection + load chats
  useEffect(() => {
    socket.emit("setup", user);
    socket.on("connected", () => console.log("✅ Socket connected"));
    fetchChats();

    return () => {
      socket.off("connected");
    };
  }, []);

  // Fetch all chats
  const fetchChats = async () => {
    const { data } = await API.get("/api/chat");
    setChats(data.data);
    data.data.forEach((chat) => socket.emit("join chat", chat._id));
  };

  // Select chat
  const selectChat = async (chat) => {
    setSelectedChat(chat);
    setUnreadChats((prev) => ({ ...prev, [chat._id]: 0 }));
    const { data } = await API.get(`/api/messages/${chat._id}`);
    setMessages(data.data);
    socket.emit("join chat", chat._id);
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    const { data } = await API.post("/api/messages", {
      content: newMessage,
      chatId: selectedChat._id,
    });

    const message = data.data;
    socket.emit("new message", message);
    setMessages((prev) => [...prev, message]);
    setNewMessage("");
  };

  // Listen for incoming messages
  useEffect(() => {
    socket.on("message received", (msg) => {
      if (msg.chat._id === selectedChat?._id) {
        setMessages((prev) => [...prev, msg]);
      } else {
        setUnreadChats((prev) => ({
          ...prev,
          [msg.chat._id]: (prev[msg.chat._id] || 0) + 1,
        }));
      }
    });

    return () => socket.off("message received");
  }, [selectedChat]);

  // Search users
  const handleUserSearch = async (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    const { data } = await API.get(`/api/users?search=${term}`);
    setSearchResults(data.data);
  };

  // Access or create chat
  const handleAccessChat = async (userId) => {
    const { data } = await API.post("/api/chat", { userId });
    const newChat = data.data;

    // Avoid duplicates
    setChats((prev) => {
      const exists = prev.some((chat) => chat._id === newChat._id);
      return exists ? prev : [newChat, ...prev];
    });

    setShowUserSearch(false);
    selectChat(newChat);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Navbar />

      <div className="flex flex-1">
        {/* Chat List */}
        <div className="w-1/3 border-r bg-white relative">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-xl font-bold">Chats</h2>
            <button
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
              onClick={() => setShowUserSearch(!showUserSearch)}
            >
              + New
            </button>
          </div>

          {chats.map((chat) => {
            const displayName =
              chat.chatName ||
              chat.users
                .map((u) => (u._id === user.id ? `${u.name} (you)` : u.name))
                .join(", ");

            const firstLetter = displayName.charAt(0).toUpperCase();

            return (
              <div
                key={chat._id}
                className={`p-3 flex justify-between items-center cursor-pointer hover:bg-gray-200 ${
                  selectedChat?._id === chat._id ? "bg-blue-100" : ""
                }`}
                onClick={() => selectChat(chat)}
              >
                {/* Left: Avatar + Name */}
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-blue-400 flex items-center justify-center text-blue-600 font-semibold text-lg bg-blue-50">
                    {firstLetter}
                  </div>
                  <span className="font-medium text-gray-800 truncate max-w-[160px]">
                    {displayName}
                  </span>
                </div>

                {/* Right: Unread badge */}
                {unreadChats[chat._id] > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {unreadChats[chat._id]}
                  </span>
                )}
              </div>
            );
          })}

          {/* Search User Modal */}
          {showUserSearch && (
            <div className="absolute inset-0 bg-white p-4 z-10 shadow-lg flex flex-col">
              <div className="flex mb-2">
                <input
                  className="flex-1 border p-2 rounded"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => handleUserSearch(e.target.value)}
                />
                <button
                  className="ml-2 bg-gray-300 px-3 rounded"
                  onClick={() => setShowUserSearch(false)}
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map((u) => (
                    <div
                      key={u._id}
                      className="p-2 hover:bg-gray-100 cursor-pointer rounded"
                      onClick={() => handleAccessChat(u._id)}
                    >
                      {u.name}{" "}
                      {u._id === user.id && (
                        <span className="text-sm text-gray-500">(you)</span>
                      )}
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm mt-4 text-center">
                    {searchTerm
                      ? "No users found"
                      : "Search for users to start chat"}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        {/* Messages Section */}
        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <>
              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-2">
                {(() => {
                  let lastDate = null;

                  return messages.map((m, i) => {
                    const messageDate = formatDate(m.createdAt);
                    const showDateHeader = messageDate !== lastDate;
                    lastDate = messageDate;

                    return (
                      <div key={m._id}>
                        {/* Date Separator */}
                        {showDateHeader && (
                          <div className="text-center my-3">
                            <span className="bg-gray-300 text-gray-800 text-xs px-3 py-1 rounded-full">
                              {messageDate}
                            </span>
                          </div>
                        )}

                        {/* Message wrapper */}
                        <div
                          key={m._id}
                          className={`flex mb-3 ${
                            m.sender._id === user.id
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          {/* Message bubble */}
                          <div
                            className={`flex flex-col bg-opacity-80 rounded-2xl px-3 py-2 max-w-[75%] w-fit ${
                              m.sender._id === user.id
                                ? "bg-green-200 text-black border rounded-br-none"
                                : "bg-white text-black border rounded-bl-none"
                            }`}
                          >
                            {/* Message text */}
                            <div className="text-sm break-words">
                              {m.content}
                            </div>

                            {/* Timestamp — stays inside bubble, bottom-right */}
                            <div className="text-[10px] text-gray-600 text-right mt-1">
                              {formatTime(m.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t flex">
                <input
                  className="flex-1 border p-2 rounded"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                  className="ml-2 bg-blue-500 text-white px-4 py-2 rounded"
                  onClick={sendMessage}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a chat to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
