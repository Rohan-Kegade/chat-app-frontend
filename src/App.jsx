import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ChatPage from "./pages/ChatPage";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  // Keep token in sync with localStorage if it changes
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken !== token) setToken(storedToken);
  }, [token]);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={token ? "/chats" : "/login"} replace />}
        />
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/chats"
          element={token ? <ChatPage /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Router>
  );
}
