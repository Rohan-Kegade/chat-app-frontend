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
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [deletedChats, setDeletedChats] = useState(new Set());

  // ⭐ NEW: profile state
  const [showProfile, setShowProfile] = useState(false);
  const [profileUser, setProfileUser] = useState(null);

  const [userCache, setUserCache] = useState({});

  const user = JSON.parse(localStorage.getItem("user"));
  const myId = user?._id || user?.id;

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?";

  // Fetch full user info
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

  // Socket connections
  useEffect(() => {
    if (!user) return;

    socket.emit("setup", user);

    socket.on("online users", (list) => setOnlineUsers(new Set(list)));
    socket.on("user online", (id) => {
      setOnlineUsers((prev) => new Set([...prev, id]));
    });
    socket.on("user offline", (id) => {
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(id);
        return updated;
      });
    });

    return () => {
      socket.off("online users");
      socket.off("user online");
      socket.off("user offline");
    };
  }, []);

  const fetchChats = async () => {
    try {
      const { data } = await API.get("/api/chat");
      const filtered = data.data.filter((c) => !deletedChats.has(c._id));

      const enriched = await Promise.all(filtered.map(enrichChatUsers));
      setChats(enriched);

      enriched.forEach((chat) => socket.emit("join chat", chat._id));
    } catch (error) {
      console.error("Failed to fetch chats:", error);
    }
  };

  useEffect(() => {
    socket.on("message deleted for everyone", ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, isDeletedForEveryone: true } : m
        )
      );
    });

    return () => {
      socket.off("message deleted for everyone");
    };
  }, []);

  useEffect(() => {
    fetchChats();

    socket.on("message received", async (msg) => {
      const chatId = msg.chat?._id;
      if (!chatId) return;

      let chatObj = await enrichChatUsers(msg.chat);

      setChats((prev) => {
        const exists = prev.find((c) => c._id === chatId);

        const updated = exists
          ? [
              { ...exists, latestMessage: msg },
              ...prev.filter((c) => c._id !== chatId),
            ]
          : [{ ...chatObj, latestMessage: msg }, ...prev];

        return updated;
      });

      if (selectedChat?._id !== chatId) {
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

  const selectChat = async (chat) => {
    const enrichedChat = await enrichChatUsers(chat);
    setSelectedChat(enrichedChat);

    socket.emit("join chat", enrichedChat._id);

    setUnreadChats((prev) => ({ ...prev, [enrichedChat._id]: 0 }));

    const { data } = await API.get(`/api/messages/${enrichedChat._id}`);
    setMessages(data.data);
  };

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

      setChats((prev) => {
        const exists = prev.find((c) => c._id === selectedChat._id);

        if (exists) {
          return [
            { ...exists, latestMessage: data.data },
            ...prev.filter((c) => c._id !== selectedChat._id),
          ];
        }
        return prev;
      });
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleDeleteChat = async () => {
    if (!selectedChat) return;

    setChats((prev) => prev.filter((c) => c._id !== selectedChat._id));
    setDeletedChats((prev) => new Set([...prev, selectedChat._id]));

    await API.delete(`/api/chat/${selectedChat._id}`);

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
    const chat = await enrichChatUsers(data.data);

    setChats((prev) => {
      const exists = prev.find((c) => c._id === chat._id);
      return exists ? prev : [chat, ...prev];
    });

    await selectChat(chat);

    setSearchTerm("");
    setSearchResults([]);
  };

  const deleteMessageForMe = async (messageId) => {
    try {
      await API.delete(`/api/messages/self/${messageId}`);
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId
            ? {
                ...m,
                visibility: m.visibility.map((v) =>
                  v.user === myId ? { ...v, isDeleted: true } : v
                ),
              }
            : m
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const deleteMessageForEveryone = async (messageId) => {
    try {
      await API.delete(`/api/messages/everyone/${messageId}`);
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, isDeletedForEveryone: true } : m
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  // ⭐ NEW — Open YOUR profile from left sidebar
  const openMyProfile = () => {
    setProfileUser(user);
    setShowProfile(true);
  };

  // ⭐ NEW — Open OTHER USER profile from ChatHeader
  const openOtherUserProfile = (otherUser) => {
    setProfileUser(otherUser);
    setShowProfile(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-[#10171D] text-white relative overflow-hidden">
      <LeftSidebar onProfileClick={openMyProfile} initials={initials} />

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
              onProfileClick={openOtherUserProfile} // ⭐ FIX: pass function
            />
            <MessageList
              messages={messages}
              user={user}
              onDeleteMe={deleteMessageForMe}
              onDeleteEveryone={deleteMessageForEveryone}
            />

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

      {/* ⭐ Updated Profile Panel */}
      {showProfile && (
        <div className="absolute top-0 left-[4rem] h-full w-[30%] bg-[#1E2A32] transition-transform duration-300">
          <ProfileView
            user={profileUser}
            initials={
              profileUser?.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "?"
            }
            onClose={() => setShowProfile(false)}
          />
        </div>
      )}
    </div>
  );
}
