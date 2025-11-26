export default function ProfileView({ user, initials, onClose }) {
  return (
    <div className="h-full w-full bg-[#0D141A] border-r border-[#243340] text-white p-6 shadow-2xl relative">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="text-gray-400 hover:text-white absolute right-4 top-4 text-2xl"
      >
        ✕
      </button>

      {/* Profile Header */}
      <div className="flex flex-col items-center mt-12 space-y-4">
        <div className="w-20 h-20 rounded-full bg-[#25D366] flex items-center justify-center text-3xl font-semibold text-[#0D141A]">
          {initials}
        </div>
        <h2 className="text-xl font-semibold">{user?.name}</h2>
        <p className="text-gray-400 text-sm">{user?.email}</p>
      </div>

      {/* Optional Additional Details */}
      <div className="mt-10 border-t border-[#243340] p-4 text-sm flex items-center justify-center text-gray-400">
        <p>
          Member since:{" "}
          {user?.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "—"}
        </p>
      </div>
    </div>
  );
}
