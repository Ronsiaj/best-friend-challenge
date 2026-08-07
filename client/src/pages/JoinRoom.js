import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function JoinRoom() {
    const [name, setName] = useState("");
    const [roomCode, setRoomCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleJoin = async (e) => {
        e.preventDefault();
        
        if (!name.trim()) {
            setError("Please enter your name.");
            return;
        }
        if (!roomCode.trim()) {
            setError("Please enter a room code.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            // Step 1: Create user using POST /api/users
            const userRes = await API.post("/users", {
                name: name.trim(),
            });
            const newUserId = userRes.data.user.id;

            // Step 2: Call POST /api/rooms/join with { userId, roomCode }
            const joinRes = await API.post("/rooms/join", {
                userId: newUserId,
                roomCode: roomCode.trim().toUpperCase(),
            });

            // Step 3: Store credentials in localStorage
            localStorage.setItem("userId", newUserId);
            localStorage.setItem("userName", name.trim());
            localStorage.setItem("roomId", joinRes.data.roomId);
            localStorage.setItem("roomCode", joinRes.data.roomCode);
            localStorage.setItem("role", "challenger");

            // Step 4: Redirect to AnswerQuestions page
            navigate("/answer-questions");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to join room. Please check code.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card" style={{ maxWidth: "500px" }}>
            <div className="card-header-img">
                <img src="/assets/lobby.png" alt="Join Lobby" />
            </div>

            <div style={{ textAlign: "center" }}>
                <span className="badge">CHALLENGER LOBBY 🚀</span>
            </div>

            <h1>Enter Challenge Room</h1>
            <p className="subtitle">
                Enter your nickname and the room code shared by your friend to start!
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "700" }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleJoin}>
                <div className="form-group">
                    <label className="form-label">Your Nickname</label>
                    <input
                        type="text"
                        placeholder="E.g., Charlie ⚡"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError("");
                        }}
                        disabled={loading}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Room Code</label>
                    <input
                        type="text"
                        placeholder="E.G. WZUPYY"
                        value={roomCode}
                        onChange={(e) => {
                            setRoomCode(e.target.value.toUpperCase());
                            setError("");
                        }}
                        disabled={loading}
                        required
                        style={{ letterSpacing: "4px", textAlign: "center", fontWeight: "800", fontFamily: "'Baloo 2', monospace", fontSize: "1.2rem" }}
                    />
                </div>

                <button type="submit" className="btn" disabled={loading}>
                    {loading ? "Connecting..." : "Join & Start Quiz →"}
                </button>
            </form>

            <button className="btn btn-secondary" onClick={() => navigate("/")} disabled={loading} style={{ marginTop: "14px" }}>
                Go Back Home
            </button>
        </div>
    );
}

export default JoinRoom;
