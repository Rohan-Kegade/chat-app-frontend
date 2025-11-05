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
import LeftSidebar from "../components/Sidebar/LeftSidebar";
import ProfileView from "../components/ProfileView";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [unreadChats, setUnreadChats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [deletedChats, setDeletedChats] = useState(new Set()); //

  const user = JSON.parse(localStorage.getItem("user"));

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?";

  // Socket setup — run ONCE
  useEffect(() => {
    if (!user) return;

    socket.emit("setup", user);

    socket.on("online users", (userIds) => {
      setOnlineUsers(new Set(userIds));
    });

    socket.on("user online", (userId) => {
      setOnlineUsers((prev) => new Set([...prev, userId]));
    });

    socket.on("user offline", (userId) => {
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(userId);
        return updated;
      });
    });

    return () => {
      socket.off("online users");
      socket.off("user online");
      socket.off("user offline");
    };
  }, []);

  // Fetch chats
  const fetchChats = async () => {
    try {
      const { data } = await API.get("/api/chat");
      // Filter out locally deleted chats
      const filtered = data.data.filter((c) => !deletedChats.has(c._id));
      setChats(filtered);

      // Auto-join chat rooms
      filtered.forEach((chat) => {
        socket.emit("join chat", chat._id);
      });
    } catch (error) {
      console.error("Failed to fetch chats:", error);
    }
  };

  // Setup socket message listener + initial chat fetch
  useEffect(() => {
    fetchChats();

    socket.on("message received", (msg) => {
      const chatId = msg.chat._id;

      //  Unmark chat as deleted if message comes again
      setDeletedChats((prev) => {
        const updated = new Set(prev);
        updated.delete(chatId);
        return updated;
      });

      // Update unread count or messages
      if (chatId !== selectedChat?._id) {
        setUnreadChats((prev) => ({
          ...prev,
          [chatId]: (prev[chatId] || 0) + 1,
        }));
      } else {
        setMessages((prev) => [...prev, msg]);
      }

      // Update chats list (latest message + reorder)
      setChats((prevChats) => {
        const existing = prevChats.find((c) => c._id === chatId);
        if (existing) {
          const updatedChat = { ...existing, latestMessage: msg };
          return [updatedChat, ...prevChats.filter((c) => c._id !== chatId)];
        } else {
          // Chat not in list (deleted), re-add it
          const newChat = { ...msg.chat, latestMessage: msg };
          return [newChat, ...prevChats];
        }
      });
    });

    return () => socket.off("message received");
  }, [selectedChat]);

  // Select a chat
  const selectChat = async (chat) => {
    try {
      setSelectedChat(chat);
      setUnreadChats((prev) => ({ ...prev, [chat._id]: 0 }));
      const { data } = await API.get(`/api/messages/${chat._id}`);
      setMessages(data.data);
      setSearchTerm("");
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    try {
      const { data } = await API.post("/api/messages", {
        content: newMessage,
        chatId: selectedChat._id,
      });
      socket.emit("new message", data.data);
      setMessages((prev) => [...prev, data.data]);
      setNewMessage("");

      // ✅ Update latest message in sidebar
      setChats((prevChats) => {
        const existing = prevChats.find((c) => c._id === selectedChat._id);
        if (existing) {
          const updatedChat = { ...existing, latestMessage: data.data };
          return [
            updatedChat,
            ...prevChats.filter((c) => c._id !== selectedChat._id),
          ];
        }
        return prevChats;
      });
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  // Delete chat (local + backend)
  const handleDeleteChat = async () => {
    if (!selectedChat) return;

    try {
      // Optimistically remove chat from local list
      setChats((prev) => prev.filter((c) => c._id !== selectedChat._id));
      setDeletedChats((prev) => new Set([...prev, selectedChat._id]));

      await API.delete(`/api/chat/${selectedChat._id}`);

      setSelectedChat(null);
      setMessages([]);
    } catch (error) {
      console.error("Failed to delete chat:", error);
    }
  };

  // Search user
  const handleSearchChange = async (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await API.get(`/api/users?search=${term}`);
      setSearchResults(data.data);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  // Access (or create) chat
  const handleAccessChat = async (userId) => {
  try {
    const { data } = await API.post("/api/chat", { userId });

    // Unmark deleted if it was deleted locally
    setDeletedChats((prev) => {
      const updated = new Set(prev);
      updated.delete(data.data._id);
      return updated;
    });

    // Join this chat's room immediately (critical fix)
    socket.emit("join chat", data.data._id);

    // Add to chat list if not exists
    setChats((prev) => {
      const exists = prev.find((c) => c._id === data.data._id);
      if (exists) return prev;
      return [data.data, ...prev];
    });

    setSearchTerm("");
    setSearchResults([]);
  } catch (error) {
    console.error("Failed to access chat:", error);
  }
};

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // Profile toggle
  const handleProfileClick = () => setShowProfile(true);
  const handleCloseProfile = () => setShowProfile(false);

  return (
    <div className="flex h-screen bg-[#10171D] text-white relative overflow-hidden">
      {/* Left Sidebar */}
      <LeftSidebar onProfileClick={handleProfileClick} initials={initials} />

      {/* Main Sidebar */}
      <div className="w-[30%] flex flex-col border-r border-[#243340] bg-[#0D141A] relative">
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
            deletedChats={deletedChats}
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
              onlineUsers={onlineUsers}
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

      {/* Profile Overlay */}
      {showProfile && (
        <div
          className={`absolute top-0 left-[4rem] h-full w-[30%] bg-[#1E2A32] transition-transform duration-300 transform ${
            showProfile ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <ProfileView
            user={user}
            initials={initials}
            onClose={handleCloseProfile}
          />
        </div>
      )}
    </div>
  );
}
