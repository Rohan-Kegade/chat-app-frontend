import { HiChatAlt2 } from "react-icons/hi";

export default function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#EAE6DF] text-gray-700">
      <HiChatAlt2 className="text-6xl mb-4 opacity-70" />
      <p className="text-lg font-medium">Select a chat to start messaging</p>
    </div>
  );
}
