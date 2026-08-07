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

    const beadColors = ['var(--pink)', 'var(--yellow)', 'var(--blue)', 'var(--purple)', 'var(--green)'];

    return (
        <div className="card" style={{ maxWidth: "500px" }}>
            <div className="card-header-img">
                <img src="/assets/landing.png" alt="Quiz Challenge" />
            </div>

            <div style={{ textAlign: "center", marginBottom: "8px" }}>
                <span className="eyebrow">
                    <svg viewBox="0 0 24 24" fill="none" width="20" height="20" style={{ display: "inline" }}>
                        <path d="M12 3l1.8 5.6L19 10l-5.2 1.4L12 17l-1.8-5.6L5 10l5.2-1.4L12 3z" fill="var(--yellow)" />
                    </svg>
                    a two-player quiz
                </span>
            </div>

            <h1 style={{ textAlign: "center", fontSize: "2.2rem" }}>
                Prove you're <span style={{ color: "var(--pink)" }}>actually</span> best friends<span style={{ color: "var(--blue)" }}>.</span>
            </h1>

            <p className="subtitle" style={{ fontSize: "0.98rem", marginBottom: "20px" }}>
                Answer questions about each other separately, then swap and see how well you really know them!
            </p>

            {/* Signature Bracelet Meter Preview Card */}
            <div className="bracelet-card">
                <div className="bracelet-label">
                    <span>Sample result</span>
                    <span className="count">94% match</span>
                </div>
                <div className="bracelet">
                    {[...Array(12)].map((_, i) => (
                        <span
                            key={i}
                            className={`bead ${i < 11 ? "filled" : ""}`}
                            style={{ "--c": beadColors[i % beadColors.length] }}
                        />
                    ))}
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Your Nickname</label>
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
                    {error && <p style={{ color: "var(--error)", fontSize: "0.85rem", marginTop: "8px", fontWeight: "700" }}>{error}</p>}
                </div>

                <button type="submit" className="btn" disabled={loading}>
                    {loading ? "Creating Lobby..." : "Start the Challenge →"}
                </button>
            </form>

            <button
                className="btn btn-secondary"
                onClick={() => navigate("/join-room")}
                disabled={loading}
                style={{ marginTop: "14px" }}
            >
                Join a Friend's Challenge 🚀
            </button>
        </div>
    );
}

export default CreateUser;
