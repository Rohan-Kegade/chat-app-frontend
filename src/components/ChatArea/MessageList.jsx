import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import { formatDate } from "../../utils/formatters";

export default function MessageList({ messages, user }) {
  const endRef = useRef(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  let lastDate = null;
  return (
    <div className="flex-1 overflow-y-auto p-5 flex flex-col bg-[#EAE6DF]">
      {messages.map((m) => {
        const date = formatDate(m.createdAt);
        const showDateHeader = date !== lastDate;
        lastDate = date;
        return (
          <div key={m._id}>
            {showDateHeader && (
              <div className="text-center my-2">
                <span className="bg-[#D1D7DB] text-gray-700 text-xs px-3 py-1 rounded-full">
                  {date}
                </span>
              </div>
            )}
            <MessageBubble message={m} user={user} />
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
