import { formatTime } from "../../utils/formatters";

export default function MessageBubble({ message, user }) {
  const isOwn = message.sender._id === user.id;

  return (
    <div className={`flex mb-2 ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`rounded-2xl px-3 py-2 text-sm max-w-[70%] break-words whitespace-pre-wrap
          ${isOwn
            ? "bg-teal-100 text-gray-900 rounded-br-none"
            : "bg-white text-gray-900 rounded-bl-none"}
        `}
      >
        {/* message text */}
        <div className="break-words whitespace-pre-wrap leading-relaxed">
          {message.content}
        </div>

        {/* timestamp */}
        <div className="text-[10px] text-gray-500 text-right mt-1">
          {formatTime(message.createdAt)}
        </div>
      </div>
    </div>
  );
}
