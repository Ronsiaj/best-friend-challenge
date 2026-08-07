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
        <div className="card">
            <div className="card-header-img">
                <img src="/assets/lobby.png" alt="Setup Lobby" />
            </div>
            <span className="badge">STEP 2: CREATE ROOM 🏰</span>
            <h1>Lobby Setup</h1>
            <p className="subtitle">
                Welcome, <b>{userName}</b>! Setup your game lobby and prepare your questionnaire.
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "600" }}>
                    {error}
                </p>
            )}

            {!roomCode ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <button className="btn" onClick={handleCreateRoom} disabled={loading}>
                        {loading ? "Creating Lobby..." : "Generate Challenge Room ⚡"}
                    </button>
                    <button className="btn btn-secondary" onClick={() => navigate("/")} disabled={loading}>
                        Go Back
                    </button>
                </div>
            ) : (
                <div style={{ textAlign: "center" }}>
                    <div className="share-card">
                        <p className="form-label" style={{ fontSize: "0.85rem" }}>Lobby Code</p>
                        <div className="share-code">{roomCode}</div>
                        <p className="subtitle" style={{ fontSize: "0.85rem", margin: "10px 0 0 0", color: "var(--text-secondary)" }}>
                            Keep this code handy! Your friends will need it to join your challenge.
                        </p>
                    </div>

                    <button
                        className="btn"
                        onClick={() => navigate("/add-questions")}
                    >
                        Configure Questions ➡️
                    </button>
                </div>
            )}
        </div>
    );
}

export default CreateRoom;