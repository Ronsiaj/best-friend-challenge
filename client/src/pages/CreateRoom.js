import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function CreateRoom() {
    const [userId, setUserId] = useState(null);
    const [userName, setUserName] = useState("");
    const [roomCode, setRoomCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const storedUserId = localStorage.getItem("userId");
        const storedUserName = localStorage.getItem("userName");

        if (!storedUserId) {
            navigate("/");
        } else {
            setUserId(storedUserId);
            setUserName(storedUserName || "Guest");
        }
    }, [navigate]);

    const handleCreateRoom = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await API.post("/rooms/create", {
                userId: Number(userId),
            });

            setRoomCode(res.data.roomCode);
            localStorage.setItem("roomCode", res.data.roomCode);
            localStorage.setItem("roomId", res.data.roomId);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to create room. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card" style={{ maxWidth: "500px" }}>
            <div className="card-header-img">
                <img src="/assets/lobby.png" alt="Setup Lobby" />
            </div>

            <div style={{ textAlign: "center" }}>
                <span className="badge">STEP 01 OF 03 👑</span>
            </div>

            <h1>Create Challenge Room</h1>
            <p className="subtitle">
                Hey <span style={{ color: "var(--purple)", fontWeight: "800" }}>{userName}</span>! Setup your challenge room and invite your best friend.
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "700" }}>
                    {error}
                </p>
            )}

            {!roomCode ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <button className="btn" onClick={handleCreateRoom} disabled={loading}>
                        {loading ? "Creating Lobby..." : "Generate Room Code ⚡"}
                    </button>
                    <button className="btn btn-secondary" onClick={() => navigate("/")} disabled={loading}>
                        Go Back
                    </button>
                </div>
            ) : (
                <div style={{ textAlign: "center" }}>
                    <div className="share-card">
                        <div className="tape"></div>
                        <p className="form-label" style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>Your Room Code</p>
                        <div className="share-code">{roomCode}</div>
                        <p className="subtitle" style={{ fontSize: "0.85rem", margin: "8px 0 0 0", color: "var(--ink-soft)" }}>
                            Send this code to your friend. They'll enter it on their phone to join!
                        </p>
                    </div>

                    <button
                        className="btn"
                        onClick={() => navigate("/add-questions")}
                    >
                        Configure Questions →
                    </button>
                </div>
            )}
        </div>
    );
}

export default CreateRoom;