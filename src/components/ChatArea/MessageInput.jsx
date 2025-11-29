import { useRef, useEffect } from "react";

export default function MessageInput({ newMessage, setNewMessage, onSend }) {
  const inputRef = useRef();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Trigger send, but prevent empty/whitespace-only messages
  const handleSend = () => {
    if (newMessage.trim().length === 0) return;
    onSend();
  };

  // Handle Enter/Shift+Enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (e.shiftKey) return; // allow newline
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-3 bg-[#18232E] flex items-center space-x-3 border-t border-[#2a3942]">
      <textarea
        ref={inputRef}
        className="flex-1 bg-[#22303C] text-white placeholder-gray-400 rounded-xl px-4 py-2 text-sm focus:outline-none resize-none overflow-y-auto max-h-32"
        placeholder="Type a message"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
      />

      <button
        onClick={handleSend}
        className="bg-teal-500 text-white px-4 py-2 rounded-full text-sm hover:bg-teal-400 transition disabled:opacity-40"
        disabled={newMessage.trim().length === 0}
      >
        Send
      </button>
    </div>
  );
}
