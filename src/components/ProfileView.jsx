export default function ProfileView({
  user,
  initials,
  onClose,
  currentUserId,
}) {
  const isMe = user?._id === currentUserId;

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
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-semibold
          ${isMe ? "bg-[#128C7E] text-white" : "bg-[#25D366] text-[#0D141A]"}`}
        >
          {initials}
        </div>

        <h2 className="text-xl font-semibold">{isMe ? "You" : user?.name}</h2>

        <p className="text-gray-400 text-sm">
          {isMe ? user?.email + " (your account)" : user?.email}
        </p>
      </div>

      {/* Details */}
      <div className="mt-10 border-t border-[#243340] p-4 text-sm text-gray-400">
        <p className="text-center">
          Member since:{" "}
          {user?.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "—"}
        </p>

        {/* Extra options for your own profile */}
        {isMe && (
          <div className="mt-6 flex flex-col items-center space-y-3">
            <button className="px-4 py-2 bg-[#128C7E] rounded-lg hover:bg-[#0f6b60] transition">
              Edit Profile
            </button>
            <button className="px-4 py-2 bg-[#32414E] rounded-lg hover:bg-[#3c4e5f] transition">
              Change Password
            </button>
          </div>
        )}

        {/* Different appearance for other users */}
        {!isMe && (
          <p className="text-center mt-5 text-gray-500">Viewing user profile</p>
        )}
      </div>
    </div>
  );
}
