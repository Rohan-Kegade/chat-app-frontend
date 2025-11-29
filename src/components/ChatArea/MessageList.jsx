import { useRef, useEffect, useMemo } from "react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  user,
  onDeleteMe,
  onDeleteEveryone,
}) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Helper: format date headers cleanly
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Pre-group messages to avoid side-effects in render
  const groupedMessages = useMemo(() => {
    const groups = [];
    let lastDate = "";

    messages.forEach((m) => {
      const dateKey = new Date(m.createdAt).toDateString();
      const formattedDate = formatDate(m.createdAt);

      if (dateKey !== lastDate) {
        groups.push({ type: "date", id: dateKey, label: formattedDate });
        lastDate = dateKey;
      }

      groups.push({ type: "message", data: m });
    });

    return groups;
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-5 flex flex-col bg-[#EAE6DF]">
      {groupedMessages.map((item) =>
        item.type === "date" ? (
          <div key={item.id} className="text-center my-2">
            <span className="bg-[#D1D7DB] text-gray-700 text-xs px-3 py-1 rounded-full">
              {item.label}
            </span>
          </div>
        ) : (
          <MessageBubble
            key={item.data._id}
            message={item.data}
            user={user}
            onDeleteMe={onDeleteMe}
            onDeleteEveryone={onDeleteEveryone}
          />
        )
      )}
      <div ref={endRef} />
    </div>
  );
}
