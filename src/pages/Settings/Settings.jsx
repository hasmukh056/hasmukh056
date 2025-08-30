// Settings.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./Settings.css";

function Settings() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("en");
  const [twoFA, setTwoFA] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      setName(parsed.name || "");
      setEmail(parsed.email || "");
      // load preferences if stored
      const prefs = JSON.parse(localStorage.getItem("settingsPrefs") || "{}");
      setTheme(prefs.theme || "light");
      setLanguage(prefs.language || "en");
      setTwoFA(prefs.twoFA || false);
    }
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      toast.error("No file selected");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const updated = { ...user, avatar: reader.result };
      localStorage.setItem("user", JSON.stringify(updated));
      setUser(updated);
      toast.success("Avatar uploaded!");
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    const updated = { ...user, name, email };
    localStorage.setItem("user", JSON.stringify(updated));
    setUser(updated);
    toast.success("Profile updated!");
  };

  const savePreferences = () => {
    const prefs = { theme, language, twoFA };
    localStorage.setItem("settingsPrefs", JSON.stringify(prefs));
    toast.success("Preferences saved!");
  };

  if (!user) {
    return (
      <div className="settings-page">
        <div className="settings-card">
          <p>Please log in to access your settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-card">
        {/* Account Section */}
        <h2>Account</h2>
        <div className="avatar-container">
          <img
            src={user.avatar || "/default-avatar.png"}
            alt="Avatar"
            className="settings-avatar"
          />
          <input
            type="file"
            id="avatar-upload"
            onChange={handleAvatarChange}
            style={{ display: "none" }}
          />
          <label htmlFor="avatar-upload">
            <button className="save-btn">Change Photo</button>
          </label>
        </div>
        <div className="field-group">
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button className="save-btn" onClick={saveProfile}>
          Save Profile
        </button>

        {/* Preferences Section */}
        <h2>Preferences</h2>
        <div className="field-group">
          <label>Theme</label>
          <div className="toggle-group">
            <span>Light</span>
            <input
              type="checkbox"
              checked={theme === "dark"}
              onChange={() => setTheme(theme === "light" ? "dark" : "light")}
            />
            <span>Dark</span>
          </div>
        </div>
        <div className="field-group">
          <label>Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>
        <button className="save-btn" onClick={savePreferences}>
          Save Preferences
        </button>

        {/* Security Section */}
        <h2>Security</h2>
        <div className="field-group">
          <label>Two-Factor Authentication</label>
          <div className="toggle-group">
            <span>Off</span>
            <input
              type="checkbox"
              checked={twoFA}
              onChange={() => setTwoFA(!twoFA)}
            />
            <span>On</span>
          </div>
        </div>
        <div className="field-group">
          <label>Active Sessions</label>
          <ul>
            <li>
              Chrome on Windows <button>Logout</button>
            </li>
            <li>
              Safari on iPhone <button>Logout</button>
            </li>
          </ul>
          <button className="save-btn">Logout All Sessions</button>
        </div>
      </div>
    </div>
);
}
export default Settings;
