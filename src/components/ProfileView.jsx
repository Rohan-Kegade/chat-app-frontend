export default function ProfileView({
  user,
  initials,
  onClose,
  currentUserId,
  onLogout,
  onPasswordChange,
  onEditProfile,
}) {
  // Safely compare IDs
  const userId = user?._id?.toString();
  const isMe = userId === currentUserId?.toString();

  return (
    <div className="h-full w-full bg-[#0D141A] border-r border-[#243340] text-white p-6 shadow-2xl relative flex flex-col">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="text-gray-400 hover:text-white absolute right-4 top-4 text-2xl"
      >
        ✕
      </button>

      {/* Profile Header */}
      <div className="flex flex-col items-center mt-12 space-y-4">
        <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center bg-[#243340]">
          {user?.avatar ? (
            <img
              src={
                user.avatar.startsWith("http")
                  ? user.avatar
                  : `${import.meta.env.VITE_BACKEND_URL}${user.avatar}`
              }
              alt="User Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full flex items-center justify-center text-4xl font-semibold
      ${isMe ? "bg-[#128C7E] text-white" : "bg-[#25D366] text-[#0D141A]"}`}
            >
              {initials}
            </div>
          )}
        </div>

        <h2 className="text-xl font-semibold">
          {isMe ? `${user?.name} (You)` : user?.name}
        </h2>

        <p className="text-gray-400 text-sm">{user?.email}</p>
      </div>

      {/* User Details */}
      <div className="mt-10 border-t border-[#243340] p-4 text-sm text-white text-center">
        {isMe && (
          <p>
            Member since:{" "}
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : "—"}
          </p>
        )}

        {/* Options for Your Own Profile */}
        {isMe && (
          <div className="mt-6 flex flex-col items-center space-y-3">
            <button
              onClick={() => onEditProfile(user)}
              className="px-4 py-2 bg-[#128C7E] rounded-lg hover:bg-[#0f6b60] transition"
            >
              Edit Profile
            </button>

            <button
              onClick={onPasswordChange}
              className="px-4 py-2 bg-[#32414E] rounded-lg hover:bg-[#3c4e5f] transition"
            >
              Change Password
            </button>
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-[#32414E] rounded-lg hover:bg-[#3c4e5f] transition"
            >
              Logout
            </button>
          </div>
        )}

        {/* View-only message for other users */}
        {!isMe && <p className="mt-5 text-gray-500">Viewing user profile</p>}
      </div>
    </div>
  );
}
