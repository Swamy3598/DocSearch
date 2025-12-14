import React, { useState, useEffect } from "react";
import Auth from "./components/Auth";
import ChatTab from "./components/ChatTab";
import api from "./api";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = localStorage.getItem("ri_username");
    if (u) setUser(JSON.parse(u));
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('ri_username');
  };

  if (!user) {
    return <Auth onLogin={(u) => { setUser(u); localStorage.setItem('ri_username', JSON.stringify(u)); }} />;
  }

  return <ChatTab user={user} onLogout={handleLogout} />;
}
