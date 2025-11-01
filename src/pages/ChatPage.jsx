import { useEffect, useState, useRef } from "react";
import { socket } from "../socket";
import API from "../api/axiosConfig";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [unreadChats, setUnreadChats] = useState({});
  const messagesEndRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user"));

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Initial setup
  useEffect(() => {
    socket.emit("setup", user);
    socket.on("connected", () => console.log("Socket connected"));
    fetchChats();

    return () => {
      socket.off("connected");
    };
  }, []);

  // Fetch all chats for the user
  const fetchChats = async () => {
    const { data } = await API.get("/api/chat");
    setChats(data.data);

    // Join all chats so the server can emit messages directly
    data.data.forEach((chat) => {
      socket.emit("join chat", chat._id);
    });
  };

  // Select a chat and load messages
  const selectChat = async (chat) => {
    setSelectedChat(chat);
    setUnreadChats((prev) => ({ ...prev, [chat._id]: 0 })); // reset unread
    const { data } = await API.get(`/api/messages/${chat._id}`);
    setMessages(data.data);
    socket.emit("join chat", chat._id);
  };

  // Send a new message
  const sendMessage = async () => {
    if (!newMessage.trim()) return;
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
        // currently open chat → append message
        setMessages((prev) => [...prev, msg]);
      } else {
        // other chat → increment unread count
        setUnreadChats((prev) => ({
          ...prev,
          [msg.chat._id]: (prev[msg.chat._id] || 0) + 1,
        }));
      }
    });

    return () => socket.off("message received");
  }, [selectedChat]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Chat List */}
      <div className="w-1/3 border-r bg-white">
        <h2 className="text-xl font-bold p-4 border-b">Chats</h2>
        {chats.map((chat) => (
          <div
            key={chat._id}
            className={`p-3 flex justify-between items-center cursor-pointer hover:bg-gray-200 ${
              selectedChat?._id === chat._id ? "bg-blue-100" : ""
            }`}
            onClick={() => selectChat(chat)}
          >
            <span>{chat.chatName || chat.users.map((u) => u.name).join(", ")}</span>

            {/* Unread badge */}
            {unreadChats[chat._id] > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadChats[chat._id]}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Messages Section */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Message List */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-2">
              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`p-2 rounded-xl max-w-xs break-words ${
                    m.sender._id === user.id
                      ? "bg-blue-500 text-white self-end"
                      : "bg-gray-200 text-black self-start"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              <div ref={messagesEndRef} /> {/* auto-scroll anchor */}
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t flex">
              <input
                className="flex-1 border p-2 rounded"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => e.key === "Enter" && sendMessage()} // send on Enter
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
  );
}
