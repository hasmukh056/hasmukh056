import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./Profile.css";

const defaultAvatars = [
  "/avatars/avatar1.png",
  "/avatars/avatar2.png",
  "/avatars/avatar3.png",
  "/avatars/avatar4.png",
  "/avatars/avatar5.png",
];

function Profile() {
  const navigate = useNavigate();
  const stored = localStorage.getItem("user");
  const [user, setUser] = useState(stored ? JSON.parse(stored) : {});
  const [name, setName] = useState(user.name || "");
  const [avatar, setAvatar] = useState(user.avatar || defaultAvatars[0]);

  useEffect(() => {
    setUser((prev) => ({ ...prev, name, avatar }));
  }, [name, avatar]);

  const handleSave = async () => {
    const updatedUser = { ...user, name, avatar };

    try {
      const res = await fetch("http://localhost:5000/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: updatedUser.email,
          name: updatedUser.name,
          avatar: updatedUser.avatar,
        }),
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        toast.success("Profile updated successfully!");
        navigate("/dashboard");
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  return (
    <div className="profile-page">
      <h2>Edit Profile</h2>

      <div className="profile-form">
        <label>Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <h4>Choose or Upload Avatar:</h4>
        <div className="avatar-options">
          {defaultAvatars.map((img, index) => (
            <img
              key={index}
              src={img}
              alt={`avatar-${index}`}
              className={`avatar-choice ${avatar === img ? "selected" : ""}`}
              onClick={() => setAvatar(img)}
            />
          ))}
        </div>

        <p style={{ margin: "10px 0" }}>Or upload your own:</p>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onloadend = () => {
              setAvatar(reader.result); // Base64 image
            };
            reader.readAsDataURL(file);
          }}
        />

        <button onClick={handleSave}>Save Changes</button>
      </div>
    </div>
  );
}

export default Profile;
