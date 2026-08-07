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
        <div className="card">
            <div className="card-header-img">
                <img src="/assets/lobby.png" alt="Join Lobby" />
            </div>
            <span className="badge">CHALLENGER LOBBY 🚀</span>
            <h1>Enter Room</h1>
            <p className="subtitle">
                Enter your nickname and the room code shared by your friend to join the quiz!
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "600" }}>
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
                        style={{ letterSpacing: "3px", textAlign: "center", fontWeight: "bold", fontFamily: "'Sora', monospace" }}
                    />
                </div>

                <button type="submit" className="btn" disabled={loading}>
                    {loading ? "Connecting..." : "Join & Start Quiz ➡️"}
                </button>
            </form>

            <button className="btn btn-secondary" onClick={() => navigate("/")} disabled={loading}>
                Go Back Home
            </button>
        </div>
    );
}

export default JoinRoom;
