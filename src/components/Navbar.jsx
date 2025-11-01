import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="flex justify-between items-center bg-white shadow px-6 py-3 border-b">
      {/* App Name */}
      <h1 className="text-xl font-bold text-blue-600">ChatApp</h1>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        {/* User Info */}
        <div
          className="flex items-center cursor-pointer"
          onClick={() => setShowProfile(true)}
        >
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="ml-2 font-medium">{user?.name}</span>
        </div>

        {/* Logout Button */}
        <button
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-80 relative">
            <button
              onClick={() => setShowProfile(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-500 text-white flex items-center justify-center mx-auto text-2xl font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-lg font-semibold mt-3">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
