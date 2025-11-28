import { useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  user,
  onDeleteMe,
  onDeleteEveryone,
}) {
  const endRef = useRef(null);
  useEffect(
    () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
    [messages]
  );

  let lastDate = null;

  return (
    <div className="flex-1 overflow-y-auto p-5 flex flex-col bg-[#EAE6DF]">
      {messages.map((m) => {
        const showDateHeader =
          new Date(m.createdAt).toDateString() !== lastDate;
        lastDate = new Date(m.createdAt).toDateString();

        return (
          <div key={m._id}>
            {showDateHeader && (
              <div className="text-center my-2">
                <span className="bg-[#D1D7DB] text-gray-700 text-xs px-3 py-1 rounded-full">
                  {lastDate}
                </span>
              </div>
            )}
            <MessageBubble
              message={m}
              user={user}
              onDeleteMe={onDeleteMe}
              onDeleteEveryone={onDeleteEveryone}
            />
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
