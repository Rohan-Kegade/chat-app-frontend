import { useEffect, useState } from "react";
import { socket } from "../socket";
import API from "../api/axiosConfig";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    socket.emit("setup", user);
    socket.on("connected", () => console.log("Socket connected"));
    fetchChats();
  }, []);

  const fetchChats = async () => {
    const { data } = await API.get("/chat");
    setChats(data);
  };

  const selectChat = async (chat) => {
    setSelectedChat(chat);
    const { data } = await API.get(`/messages/${chat._id}`);
    setMessages(data);
    socket.emit("join chat", chat._id);
  };

  const sendMessage = async () => {
    const { data } = await API.post("/messages", {
      content: newMessage,
      chatId: selectedChat._id,
    });
    socket.emit("new message", data);
    setMessages([...messages, data]);
    setNewMessage("");
  };

  useEffect(() => {
    socket.on("message received", (msg) => {
      if (msg.chat._id === selectedChat?._id) {
        setMessages((prev) => [...prev, msg]);
      }
    });
  }, [selectedChat]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Chat List */}
      <div className="w-1/3 border-r bg-white">
        <h2 className="text-xl font-bold p-4 border-b">Chats</h2>
        {chats.map((chat) => (
          <div
            key={chat._id}
            className={`p-3 cursor-pointer hover:bg-gray-200 ${
              selectedChat?._id === chat._id ? "bg-blue-100" : ""
            }`}
            onClick={() => selectChat(chat)}
          >
            {chat.chatName || chat.users.map((u) => u.name).join(", ")}
          </div>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`p-2 rounded-xl max-w-xs ${
                    m.sender._id === user._id
                      ? "bg-blue-500 text-white self-end"
                      : "bg-gray-200 text-black self-start"
                  }`}
                >
                  {m.content}
                </div>
              ))}
            </div>
            <div className="p-3 border-t flex">
              <input
                className="flex-1 border p-2 rounded"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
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
