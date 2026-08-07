import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function CreateUser() {
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError("Please enter your name!");
            return;
        }

        setLoading(true);
        setError("");
        try {
            const res = await API.post("/users", { name: name.trim() });
            const userId = res.data.user.id;

            // Store userId and userName in localStorage
            localStorage.setItem("userId", userId);
            localStorage.setItem("userName", name.trim());

            // Navigate to CreateRoom page
            navigate("/create-room");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to create user. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header-img">
                <img src="/assets/landing.png" alt="Quiz Challenge" />
            </div>
            <h1>Best Friend Challenge</h1>
            <p className="subtitle">
                How well do your friends really know you? Get started by locking in your nickname! 🎮
            </p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Nickname</label>
                    <input
                        type="text"
                        placeholder="E.g., Alex ⚡"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError("");
                        }}
                        disabled={loading}
                        required
                        autoFocus
                    />
                    {error && <p style={{ color: "var(--error)", fontSize: "0.85rem", marginTop: "8px", fontWeight: "600" }}>{error}</p>}
                </div>

                <button type="submit" className="btn" disabled={loading}>
                    {loading ? "Registering..." : "Create a Challenge Room 👑"}
                </button>
            </form>

            <button
                className="btn btn-secondary"
                onClick={() => navigate("/join-room")}
                disabled={loading}
                style={{ marginTop: "15px" }}
            >
                Join a Friend's Challenge 🚀
            </button>
        </div>
    );
}

export default CreateUser;
