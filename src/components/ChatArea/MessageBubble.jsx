import { useState, useRef, useEffect } from "react";
import { formatTime } from "../../utils/formatters";

export default function MessageBubble({
  message,
  user,
  onDeleteMe,
  onDeleteEveryone,
}) {
  const userId = user?._id?.toString() || user?.id?.toString();
  const senderId =
    message.sender?._id?.toString() || message.sender?.toString();
  const isOwn = senderId === userId;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isDeletedForMe = message.visibility?.some(
    (v) => v.user === userId && v.isDeleted
  );
  const isDeletedForEveryone = message.isDeletedForEveryone;
  const showDeletedText = isDeletedForMe || isDeletedForEveryone;

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className={`flex mb-2 ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`relative rounded-2xl px-3 py-2 text-sm max-w-[70%]
          whitespace-pre-wrap break-words
          ${
            isOwn
              ? "bg-teal-100 text-gray-900 rounded-br-none"
              : "bg-white text-gray-900 rounded-bl-none"
          }
          ${showDeletedText ? "italic text-gray-500 bg-gray-200" : ""}`}
      >
        {/* Message Content */}
        {showDeletedText ? (
          <div>This message was deleted</div>
        ) : (
          <div className="leading-relaxed break-all whitespace-pre-wrap">
            {message.content}
          </div>
        )}

        {/* Timestamp */}
        <div className="text-[10px] text-gray-500 text-right mt-1">
          {formatTime(message.createdAt)}
        </div>

        {/* Three-dot menu button */}
        {!showDeletedText && (
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`absolute top-1 right-1 text-gray-500 hover:text-gray-700`}
          >
            ⋮
          </button>
        )}

        {/* Dropdown Menu */}
        {menuOpen && !showDeletedText && (
          <div
            ref={menuRef}
            className={`absolute top-6 w-40 bg-white text-black shadow-lg rounded-md border border-gray-200 z-50 right-0
              ${isOwn ? "right-0" : "left-0"}`}
          >
            {/* Delete for Me */}
            <button
              className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => onDeleteMe(message._id)}
            >
              Delete for me
            </button>

            {/* Delete for Everyone (only sender can see this) */}
            {isOwn && (
              <button
                className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                onClick={() => onDeleteEveryone(message._id)}
              >
                Delete for everyone
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
