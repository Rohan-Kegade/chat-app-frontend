import { useEffect, useState } from "react";
import { socket } from "../socket";
import API from "../api/axiosConfig";
import SidebarHeader from "../components/Sidebar/SidebarHeader";
import ChatSearch from "../components/Sidebar/ChatSearch";
import ChatList from "../components/Sidebar/ChatList";
import ChatHeader from "../components/ChatArea/ChatHeader";
import MessageList from "../components/ChatArea/MessageList";
import MessageInput from "../components/ChatArea/MessageInput";
import EmptyState from "../components/EmptyState";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [unreadChats, setUnreadChats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    socket.emit("setup", user);
    fetchChats();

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

  const fetchChats = async () => {
    const { data } = await API.get("/api/chat");
    setChats(data.data);
    data.data.forEach((chat) => socket.emit("join chat", chat._id));
  };

  const selectChat = async (chat) => {
    setSelectedChat(chat);
    setUnreadChats((prev) => ({ ...prev, [chat._id]: 0 }));
    const { data } = await API.get(`/api/messages/${chat._id}`);
    setMessages(data.data);
    setSearchTerm(""); // clear search when entering a chat
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    const { data } = await API.post("/api/messages", {
      content: newMessage,
      chatId: selectedChat._id,
    });
    socket.emit("new message", data.data);
    setMessages((prev) => [...prev, data.data]);
    setNewMessage("");
  };

  const handleDeleteChat = async () => {
    if (!selectedChat) return;
    await API.delete(`/api/chat/${selectedChat._id}`);
    setChats((prev) => prev.filter((c) => c._id !== selectedChat._id));
    setSelectedChat(null);
    setMessages([]);
  };

  const handleSearchChange = async (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    const { data } = await API.get(`/api/users?search=${term}`);
    setSearchResults(data.data);
  };

  const handleAccessChat = async (userId) => {
    const { data } = await API.post("/api/chat", { userId });
    setChats((prev) => {
      const exists = prev.find((c) => c._id === data.data._id);
      if (exists) return prev;
      return [data.data, ...prev];
    });
    setSearchTerm("");
    setSearchResults([]);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-[#10171D] text-white relative">
      {/* Sidebar */}
      <div className="w-[30%] flex flex-col border-r border-[#243340] bg-[#0D141A]">
        <SidebarHeader onLogout={handleLogout} />
        <ChatSearch
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          searchResults={searchResults}
          onSelectUser={handleAccessChat}
          user={user}
        />
        {!searchTerm && (
          <ChatList
            chats={chats}
            selectedChat={selectedChat}
            onSelectChat={selectChat}
            unreadChats={unreadChats}
            user={user}
          />
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-[#EAE6DF]">
        {selectedChat ? (
          <>
            <ChatHeader
              chat={selectedChat}
              user={user}
              onDeleteChat={handleDeleteChat}
            />
            <MessageList messages={messages} user={user} />
            <MessageInput
              newMessage={newMessage}
              setNewMessage={setNewMessage}
              onSend={sendMessage}
            />
          </>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}
