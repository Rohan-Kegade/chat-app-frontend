import { useState } from "react";
import API from "../../api/axiosConfig";

export default function EditProfileModal({ user, onClose, onUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setAvatar(file);

    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      if (avatar) formData.append("avatar", avatar);

      const { data } = await API.put("/api/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onUpdated(data.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[999]">
      <div className="bg-[#1E2A32] p-6 rounded-xl w-96 text-white relative">
        {/* Title */}
        <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>

        {/* CONTENT */}
        <div className="flex flex-col items-center space-y-4">
          {/* Avatar Display */}
          <label htmlFor="avatar-upload" className="cursor-pointer text-center">
            <img
              src={preview || "/default-avatar.png"}
              className="w-24 h-24 rounded-full object-cover border border-gray-600"
              alt="avatar preview"
            />
            <p className="text-sm text-gray-400 mt-2">Click to change avatar</p>
          </label>

          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Name Input */}
          <input
            type="text"
            placeholder="Your Name"
            className="w-full px-3 py-2 bg-[#32414E] rounded-md"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Error */}
        {error && <p className="text-red-400 mt-3 text-sm">{error}</p>}

        {/* Buttons */}
        <div className="flex justify-end mt-6 space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-[#128C7E] hover:bg-[#0f6b60] rounded-lg"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
