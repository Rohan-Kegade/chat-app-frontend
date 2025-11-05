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
  const [deletedChats, setDeletedChats] = useState(new Set());
  const [userCache, setUserCache] = useState({}); // Cache for user IDs → full user objects

  const user = JSON.parse(localStorage.getItem("user"));
  const myId = user?._id || user?.id;

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?";

  // Fetch full user info if missing
  const fetchUserById = async (userId) => {
    if (!userId) return null;
    if (userCache[userId]) return userCache[userId];

    try {
      const { data } = await API.get(`/api/users/${userId}`);
      const userData = data.data || data;
      setUserCache((prev) => ({ ...prev, [userId]: userData }));
      return userData;
    } catch (err) {
      console.error("Failed to fetch user:", err);
      return null;
    }
  };

  // Fetch chat by ID
  const fetchChatById = async (chatId) => {
    try {
      const { data } = await API.get(`/api/chat/${chatId}`);
      return data.data;
    } catch (err) {
      console.error("Failed to fetch chat details:", err);
      return null;
    }
  };

  // Enrich chat users (convert ID-only users → full objects)
  const enrichChatUsers = async (chat) => {
    if (!chat?.users) return chat;
    const enrichedUsers = await Promise.all(
      chat.users.map(async (u) => {
        if (typeof u === "object" && u.name) return u;
        return await fetchUserById(u);
      })
    );
    return { ...chat, users: enrichedUsers.filter(Boolean) };
  };

  // Socket setup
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
      const filtered = data.data.filter((c) => !deletedChats.has(c._id));

      // ✅ Enrich each chat with user data
      const enriched = await Promise.all(filtered.map(enrichChatUsers));

      setChats(enriched);
      enriched.forEach((chat) => socket.emit("join chat", chat._id));
    } catch (error) {
      console.error("Failed to fetch chats:", error);
    }
  };

  // Main socket logic
  useEffect(() => {
    fetchChats();

    socket.on("message received", async (msg) => {
      const chatId = msg.chat?._id || msg.chat?.id;
      if (!chatId) return;

      setDeletedChats((prev) => {
        const updated = new Set(prev);
        updated.delete(chatId);
        return updated;
      });

      let chatObj = msg.chat;

      // ✅ Enrich chat’s user list
      chatObj = await enrichChatUsers(chatObj);

      // ✅ Update chat list
      setChats((prevChats) => {
        const existing = prevChats.find((c) => c._id === chatId);
        if (existing) {
          const updatedChat = { ...existing, ...chatObj, latestMessage: msg };
          return [updatedChat, ...prevChats.filter((c) => c._id !== chatId)];
        } else {
          const newChat = { ...chatObj, latestMessage: msg };
          socket.emit("join chat", chatId);
          return [newChat, ...prevChats];
        }
      });

      // ✅ Handle unread / live message update
      if (chatId !== selectedChat?._id) {
        setUnreadChats((prev) => ({
          ...prev,
          [chatId]: (prev[chatId] || 0) + 1,
        }));
      } else {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socket.off("message received");
  }, [selectedChat]);

  // Select a chat
  const selectChat = async (chat) => {
    try {
      const enrichedChat = await enrichChatUsers(chat);

      socket.emit("join chat", enrichedChat._id);
      setSelectedChat(enrichedChat);
      setUnreadChats((prev) => ({ ...prev, [enrichedChat._id]: 0 }));

      const { data } = await API.get(`/api/messages/${enrichedChat._id}`);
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

  // Delete chat
  const handleDeleteChat = async () => {
    if (!selectedChat) return;
    try {
      setChats((prev) => prev.filter((c) => c._id !== selectedChat._id));
      setDeletedChats((prev) => new Set([...prev, selectedChat._id]));
      await API.delete(`/api/chat/${selectedChat._id}`);
      setSelectedChat(null);
      setMessages([]);
    } catch (error) {
      console.error("Failed to delete chat:", error);
    }
  };

  // Search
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

  // Access chat
  const handleAccessChat = async (userId) => {
    try {
      const { data } = await API.post("/api/chat", { userId });
      const chat = await enrichChatUsers(data.data);

      // Remove from deletedChats if re-accessed
      setDeletedChats((prev) => {
        const updated = new Set(prev);
        updated.delete(chat._id);
        return updated;
      });

      socket.emit("join chat", chat._id);

      setChats((prev) => {
        const exists = prev.find((c) => c._id === chat._id);
        if (exists) return prev;
        return [chat, ...prev];
      });

      // Automatically open the chat area
      await selectChat(chat);

      setSearchTerm("");
      setSearchResults([]);
    } catch (error) {
      console.error("Failed to access chat:", error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const handleProfileClick = () => setShowProfile(true);
  const handleCloseProfile = () => setShowProfile(false);

  return (
    <div className="flex h-screen bg-[#10171D] text-white relative overflow-hidden">
      <LeftSidebar onProfileClick={handleProfileClick} initials={initials} />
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
