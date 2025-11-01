export default function MessageInput({ newMessage, setNewMessage, onSend }) {
  return (
    <div className="p-3 bg-[#18232E] flex items-center space-x-3 border-t border-[#2a3942]">
      <input
        className="flex-1 bg-[#22303C] text-white placeholder-gray-400 rounded-full px-4 py-2 text-sm focus:outline-none"
        placeholder="Type a message"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSend()}
      />
      <button
        onClick={onSend}
        className="bg-teal-500 text-white px-4 py-2 rounded-full text-sm hover:bg-teal-400 transition"
      >
        Send
      </button>
    </div>
  );
}
