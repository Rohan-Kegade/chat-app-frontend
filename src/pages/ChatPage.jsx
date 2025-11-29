import { useEffect, useState, useRef, useCallback } from "react";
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
import ChangePasswordModal from "../components/Modals/ChangePasswordModal";
import EditProfileModal from "../components/Modals/EditProfileModal.jsx";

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

  // profile state
  const [showProfile, setShowProfile] = useState(false);
  const [profileSide, setProfileSide] = useState("right"); // default right
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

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

  // refs
  const selectedChatRef = useRef(null);
  const messagesRef = useRef([]);
  const shouldScrollRef = useRef(true);

  const handlePasswordChange = () => {
    setShowPasswordModal(true);
  };

  // keep messagesRef in sync for callbacks
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  // Fetch full user info (with simple cache)
  const fetchUserById = useCallback(
    async (userId) => {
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
    },
    [userCache]
  );

  const enrichChatUsers = useCallback(
    async (chat) => {
      if (!chat?.users) return chat;

      const enrichedUsers = await Promise.all(
        chat.users.map(async (u) => {
          if (typeof u === "object" && u.name) return u;
          return await fetchUserById(u);
        })
      );

      return { ...chat, users: enrichedUsers.filter(Boolean) };
    },
    [fetchUserById]
  );

  const handleEditProfile = (user) => {
    setEditingUser(user);
    setShowEditModal(true);
  };

  // ---------- SOCKET: Presence listeners ----------
  useEffect(() => {
    if (!user) return;

    socket.emit("setup", user);

    const handleOnlineUsers = (list) => setOnlineUsers(new Set(list));
    const handleUserOnline = (id) =>
      setOnlineUsers((prev) => new Set([...prev, id]));
    const handleUserOffline = (id) =>
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(id);
        return updated;
      });

    socket.on("online users", handleOnlineUsers);
    socket.on("user online", handleUserOnline);
    socket.on("user offline", handleUserOffline);

    return () => {
      socket.off("online users", handleOnlineUsers);
      socket.off("user online", handleUserOnline);
      socket.off("user offline", handleUserOffline);
    };
  }, [user]);

  // ---------- FETCH CHATS ----------
  const fetchChats = useCallback(async () => {
    try {
      const { data } = await API.get("/api/chat");
      const filtered = (data.data || []).filter(
        (c) => !deletedChats.has(c._id)
      );

      const enriched = await Promise.all(filtered.map(enrichChatUsers));
      setChats(enriched);

      // join chat rooms
      enriched.forEach((chat) => socket.emit("join chat", chat._id));
    } catch (error) {
      console.error("Failed to fetch chats:", error);
    }
  }, [deletedChats, enrichChatUsers]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  // ---------- SOCKET: message received + message deleted ----------
  useEffect(() => {
    const handleMessageReceived = async (msg) => {
      const chatId = msg.chat?._id;
      if (!chatId) return;

      // ensure chat users are enriched
      let chatObj = msg.chat;
      try {
        if (!chatObj?.users || typeof chatObj.users[0] === "string") {
          chatObj = await enrichChatUsers(chatObj);
        }
      } catch (e) {
        // ignore enrichment errors
      }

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

      if (selectedChatRef.current?._id !== chatId) {
        setUnreadChats((prev) => ({
          ...prev,
          [chatId]: (prev[chatId] || 0) + 1,
        }));
      } else {
        // add to messages and scroll
        setMessages((prev) => {
          shouldScrollRef.current = true;
          return [...prev, msg];
        });
      }
    };

    const handleMessageDeletedForEveryone = ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, isDeletedForEveryone: true } : m
        )
      );

      // also update latestMessage in chats if needed
      setChats((prev) =>
        prev.map((c) =>
          c.latestMessage && c.latestMessage._id === messageId
            ? {
                ...c,
                latestMessage: {
                  ...c.latestMessage,
                  isDeletedForEveryone: true,
                },
              }
            : c
        )
      );
    };

    socket.on("message received", handleMessageReceived);
    socket.on("message deleted for everyone", handleMessageDeletedForEveryone);

    return () => {
      socket.off("message received", handleMessageReceived);
      socket.off(
        "message deleted for everyone",
        handleMessageDeletedForEveryone
      );
    };
  }, [enrichChatUsers]);

  // ---------- SELECT CHAT ----------
  const selectChat = async (chat) => {
    const enrichedChat = await enrichChatUsers(chat);
    setSelectedChat(enrichedChat);

    socket.emit("join chat", enrichedChat._id);
    setUnreadChats((prev) => ({ ...prev, [enrichedChat._id]: 0 }));

    try {
      const { data } = await API.get(`/api/messages/${enrichedChat._id}`);
      setMessages(data.data || []);
      // ensure we will scroll on load
      shouldScrollRef.current = true;
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      setMessages([]);
    }
  };

  // ---------- SEND MESSAGE ----------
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

      // scroll
      shouldScrollRef.current = true;
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  // ---------- DELETE CHAT ----------
  const handleDeleteChat = async () => {
    if (!selectedChat) return;

    setChats((prev) => prev.filter((c) => c._id !== selectedChat._id));
    setDeletedChats((prev) => new Set([...prev, selectedChat._id]));

    try {
      await API.delete(`/api/chat/${selectedChat._id}`);
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }

    setSelectedChat(null);
    setMessages([]);
  };

  // ---------- SEARCH + ACCESS CHAT ----------
  const handleSearchChange = async (term) => {
    setSearchTerm(term);

    if (!term.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const { data } = await API.get(`/api/users?search=${term}`);
      setSearchResults(data.data || []);
    } catch (err) {
      console.error("Search failed", err);
      setSearchResults([]);
    }
  };

  const handleAccessChat = async (userId) => {
    try {
      const { data } = await API.post("/api/chat", { userId });
      const chat = await enrichChatUsers(data.data);
      setChats((prev) => {
        const exists = prev.find((c) => c._id === chat._id);
        return exists ? prev : [chat, ...prev];
      });
      await selectChat(chat);
      setSearchTerm("");
      setSearchResults([]);
    } catch (err) {
      console.error("Failed to access chat", err);
    }
  };

  // ---------- MESSAGE DELETIONS ----------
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
      // optimistic update for me
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, isDeletedForEveryone: true } : m
        )
      );
      // backend will emit to other participants; no extra socket.emit required
    } catch (err) {
      console.error(err);
    }
  };

  // ---------- PROFILE ----------
  const openMyProfile = () => {
    setProfileUser(user);
    setProfileSide("left"); // left for self
    setShowProfile(true);
  };

  const openOtherUserProfile = (otherUser) => {
    setProfileUser(otherUser);
    setProfileSide("right"); // right for other users
    setShowProfile(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // ---------- AUTO-SCROLL: MessageList exposes an id/class to scroll to bottom ----------
  const scrollToBottom = useCallback(() => {
    const el = document.getElementById("messages-bottom-anchor");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, []);

  // scroll when messages change if shouldScrollRef
  useEffect(() => {
    if (shouldScrollRef.current) {
      scrollToBottom();
      shouldScrollRef.current = false;
    }
  }, [messages, scrollToBottom]);

  // ---------- RENDER ----------
  return (
    <div className="flex h-screen bg-[#10171D] text-white relative overflow-hidden">
      {/* Left compact sidebar on md+ */}
      <div className="hidden md:flex w-[4rem] flex-col bg-[#0B1116] border-r border-[#1F2A33]">
        <LeftSidebar onProfileClick={openMyProfile} initials={initials} />
      </div>

      {/* Chat list panel */}
      <div className="w-full md:w-[30%] flex flex-col border-r border-[#243340] bg-[#0D141A]">
        <SidebarHeader onLogout={handleLogout} />
        <ChatSearch
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          searchResults={searchResults}
          onSelectUser={handleAccessChat}
          user={user}
        />
        {!searchTerm && (
          <div className="overflow-y-auto flex-1">
            <ChatList
              chats={chats}
              selectedChat={selectedChat}
              onSelectChat={selectChat}
              unreadChats={unreadChats}
              user={user}
              deletedChats={deletedChats}
            />
          </div>
        )}
      </div>

      {/* Desktop / Tablet chat area */}
      <div className="hidden md:flex flex-1 flex-col bg-[#EAE6DF]">
        {selectedChat ? (
          <>
            <ChatHeader
              chat={selectedChat}
              user={user}
              onDeleteChat={handleDeleteChat}
              onlineUsers={onlineUsers}
              onProfileClick={openOtherUserProfile}
            />
            <div className="flex-1 overflow-y-auto">
              <MessageList
                messages={messages}
                user={user}
                onDeleteMe={deleteMessageForMe}
                onDeleteEveryone={deleteMessageForEveryone}
              />
              {/* anchor used by scrollToBottom */}
              <div id="messages-bottom-anchor" />
            </div>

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

      {/* Mobile: chat overlay when a chat is selected */}
      {selectedChat && (
        <div className="fixed inset-0 bg-[#EAE6DF] flex flex-col md:hidden z-50">
          <ChatHeader
            chat={selectedChat}
            user={user}
            onDeleteChat={handleDeleteChat}
            onlineUsers={onlineUsers}
            onProfileClick={openOtherUserProfile}
            onBack={() => setSelectedChat(null)} // ChatHeader should support onBack for mobile
          />

          <div className="flex-1 overflow-y-auto">
            <MessageList
              messages={messages}
              user={user}
              onDeleteMe={deleteMessageForMe}
              onDeleteEveryone={deleteMessageForEveryone}
            />
            <div id="messages-bottom-anchor" />
          </div>

          <MessageInput
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            onSend={sendMessage}
          />
        </div>
      )}

      {/* Profile panel (responsive) */}
      {/* Profile panel (responsive) */}
      {showProfile && (
        <div
          className={`absolute top-0 h-full md:w-[30%] bg-[#1E2A32] z-50 p-4 transition-all
      ${profileSide === "left" ? "left-[4rem]" : "right-0"}`}
        >
          <ProfileView
            user={profileUser}
            initials={
              profileUser?.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "?"
            }
            currentUserId={user?._id} // ✅ ADD THIS!
            onClose={() => setShowProfile(false)}
            onLogout={handleLogout}
            onPasswordChange={handlePasswordChange}
            onEditProfile={handleEditProfile}
          />
        </div>
      )}
      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
      {showEditModal && (
        <EditProfileModal
          user={editingUser}
          onClose={() => setShowEditModal(false)}
          onUpdated={(updatedUser) => {
            // Update local storage + state
            localStorage.setItem("user", JSON.stringify(updatedUser));

            // Update profile panel
            setProfileUser(updatedUser);

            // Update user cache
            setUserCache((prev) => ({
              ...prev,
              [updatedUser._id]: updatedUser,
            }));

            // Refresh sidebar initials, etc.
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
