import { useEffect, useState } from "react";

function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/users")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setUsers(data.users);
          setError("");
        } else {
          setError(data.message || "Unknown error");
        }
      })
      .catch(err => setError("Server error: " + err.message));
  }, []);

  return (
    <div style={{ margin: "40px auto", maxWidth: 600 }}>
      <h3>All Registered Users</h3>
      {error && <div style={{ color: "red", marginBottom: 16 }}>{error}</div>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {users.map(u => (
          <li key={u._id} style={{ marginBottom: 12, padding: 12, border: "1px solid #ccc", borderRadius: 6 }}>
            <strong>Name:</strong> {u.name} {u.surname} <br />
            <strong>Email:</strong> {u.email} <br />
            <strong>Mobile:</strong> {u.mobile}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;
