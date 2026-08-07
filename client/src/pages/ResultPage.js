import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

// Animated Circular Progress Component (SVG-based)
function AnimatedScoreCircle({ percentage, score, total }) {
    const [animatedPercentage, setAnimatedPercentage] = useState(0);

    useEffect(() => {
        setAnimatedPercentage(0);
        let start = 0;
        const end = percentage;
        if (start === end) return;

        const duration = 1000; // 1s animation
        const stepTime = Math.max(Math.floor(duration / (end || 1)), 8);
        
        const timer = setInterval(() => {
            start += 1;
            setAnimatedPercentage(start);
            if (start >= end) {
                clearInterval(timer);
            }
        }, stepTime);

        return () => clearInterval(timer);
    }, [percentage]);

    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedPercentage / 100) * circumference;

    return (
        <div className="score-container" style={{ position: "relative", width: "180px", height: "180px", margin: "0 auto 24px auto" }}>
            <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: "rotate(-90deg)" }}>
                <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff5733" />
                        <stop offset="100%" stopColor="#ffbe0b" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#ff5733" floodOpacity="0.3" />
                    </filter>
                </defs>
                {/* 1. Track background */}
                <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="transparent"
                    stroke="#f5f4f0"
                    strokeWidth="10"
                />
                
                {/* 2. Progress path */}
                <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="transparent"
                    stroke="url(#scoreGradient)"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    filter="url(#glow)"
                    style={{ transition: "stroke-dashoffset 0.1s linear" }}
                />
            </svg>
            <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                pointerEvents: "none"
            }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: "2.4rem", fontWeight: "800", color: "var(--text-primary)", lineHeight: "1" }}>
                    {animatedPercentage}%
                </span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px", marginTop: "4px" }}>
                    {score} / {total} Matched
                </span>
            </div>
        </div>
    );
}

function ResultPage() {
    const [roomCode, setRoomCode] = useState("");
    const [roomId, setRoomId] = useState(null);
    const [userId, setUserId] = useState(null);

    const [room, setRoom] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [scoreResult, setScoreResult] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const storedRoomCode = localStorage.getItem("roomCode");
        const storedRoomId = localStorage.getItem("roomId");
        const storedUserId = localStorage.getItem("userId");

        if (!storedRoomCode) {
            navigate("/");
            return;
        }

        setRoomCode(storedRoomCode);
        setRoomId(storedRoomId ? Number(storedRoomId) : null);
        setUserId(storedUserId ? Number(storedUserId) : null);
    }, [navigate]);

    const fetchRoomDetails = useCallback(async () => {
        if (!roomCode) return;
        setLoading(true);
        setError("");
        try {
            const res = await API.get(`/rooms/${roomCode}`);
            setRoom(res.data.room);
            setParticipants(res.data.participants || []);

            const creatorId = res.data.room.createdBy;
            const challengers = res.data.participants.filter(p => p.id !== creatorId);

            if (challengers.length > 0 && !selectedFriend) {
                const selfChallenger = challengers.find(c => c.id === userId);
                if (selfChallenger) {
                    setSelectedFriend(selfChallenger);
                } else {
                    setSelectedFriend(challengers[0]);
                }
            }
        } catch (err) {
            console.error(err);
            setError("Could not load room details.");
        } finally {
            setLoading(false);
        }
    }, [roomCode, userId, selectedFriend]);

    useEffect(() => {
        if (roomCode) {
            fetchRoomDetails();
        }
    }, [roomCode, fetchRoomDetails]);

    const fetchComparison = useCallback(async (friend) => {
        if (!room || !friend) return;
        setLoading(true);
        setError("");
        try {
            const res = await API.post("/results", {
                roomId: room.id,
                user1Id: room.createdBy,
                user2Id: friend.id,
            });
            setScoreResult(res.data);
        } catch (err) {
            console.error(err);
            setError("Failed to compute match results.");
        } finally {
            setLoading(false);
        }
    }, [room]);

    useEffect(() => {
        if (selectedFriend) {
            fetchComparison(selectedFriend);
        }
    }, [selectedFriend, fetchComparison]);

    const getFeedback = (percentage) => {
        if (percentage > 70) return "Best Friends 🔥";
        if (percentage >= 40) return "Pretty Solid 😄";
        return "You need to talk more 😅";
    };

    const handleGoHome = () => {
        localStorage.removeItem("roomCode");
        localStorage.removeItem("roomId");
        localStorage.removeItem("role");
        navigate("/");
    };

    if (loading && !room) {
        return (
            <div className="card">
                <h2>Loading Results...</h2>
                <p className="subtitle">Retrieving lobby scores...</p>
            </div>
        );
    }

    const creatorId = room?.createdBy;
    const challengers = participants.filter(p => p.id !== creatorId);
    const creatorName = room?.creator?.name || "Creator";

    return (
        <div className="card" style={{ maxWidth: "600px" }}>
            <div className="card-header-img">
                <img src="/assets/results.png" alt="Quiz Results" />
            </div>
            <span className="badge">SCOREBOARD 🏆</span>
            <h1>Lobby Results</h1>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "600" }}>
                    {error}
                </p>
            )}

            {room && (
                <div style={{ textAlign: "center", marginBottom: "25px" }}>
                    <p className="subtitle" style={{ margin: "5px 0 0 0", fontSize: "0.9rem" }}>
                        Host: <b>{creatorName}</b> | Code: <b>{roomCode}</b>
                    </p>
                </div>
            )}

            {challengers.length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <div className="share-card">
                        <p className="form-label" style={{ fontSize: "0.8rem" }}>Share Room Code</p>
                        <div className="share-code">{roomCode}</div>
                        <p className="subtitle" style={{ fontSize: "0.85rem", margin: "10px 0 0 0" }}>
                            Waiting for friends to join and answer! Send them the room code above.
                        </p>
                    </div>
                    <button className="btn" onClick={fetchRoomDetails}>
                        🔄 Refresh Board
                    </button>
                </div>
            ) : (
                <div>
                    <div className="form-group">
                        <label className="form-label">Select Friend's Score Card</label>
                        <select
                            value={selectedFriend?.id || ""}
                            onChange={(e) => {
                                const friend = challengers.find(c => c.id === Number(e.target.value));
                                setSelectedFriend(friend);
                                setShowDetails(false);
                            }}
                        >
                            {challengers.map(c => (
                                <option key={c.id} value={c.id} style={{ background: "#0b0c16" }}>
                                    {c.name} {c.id === userId ? "(You)" : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    {scoreResult && selectedFriend && (
                        <div style={{ marginTop: "10px", marginBottom: "25px" }}>
                            <AnimatedScoreCircle 
                                percentage={scoreResult.percentage} 
                                score={scoreResult.score} 
                                total={scoreResult.total} 
                            />

                            <div className="result-feedback">
                                {getFeedback(scoreResult.percentage)}
                            </div>

                            <p className="subtitle" style={{ textAlign: "center", fontSize: "0.9rem", marginBottom: "15px" }}>
                                <b>{selectedFriend.name}</b> scored {scoreResult.percentage}% compatibility with <b>{creatorName}</b>!
                            </p>

                            <div style={{ textAlign: "center" }}>
                                <button 
                                    className="btn btn-secondary"
                                    onClick={() => setShowDetails(!showDetails)}
                                >
                                    {showDetails ? "Hide Match Details ⬆" : "View Question Details ➡️"}
                                </button>
                            </div>
                        </div>
                    )}

                    {showDetails && scoreResult && selectedFriend && (
                        <div 
                            className="share-card" 
                            style={{ 
                                background: "var(--card-bg)", 
                                border: "1px solid var(--input-border)",
                                boxShadow: "none",
                                borderRadius: "24px",
                                padding: "24px",
                                marginTop: "20px", 
                                marginBottom: "25px",
                                textAlign: "left",
                                display: "flex",
                                flexDirection: "column",
                                gap: "14px"
                            }}
                        >
                            <h3 style={{ margin: "0 0 5px 0", fontSize: "1.1rem", borderBottom: "1px solid var(--input-border)", paddingBottom: "10px", fontFamily: "var(--font-display)" }}>
                                Detailed Comparison: {selectedFriend.name} vs {creatorName}
                            </h3>
                            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                {scoreResult.details && scoreResult.details.map((d, index) => (
                                    <div 
                                        key={d.questionId || index} 
                                        style={{ 
                                            padding: "16px", 
                                            borderRadius: "18px", 
                                            background: d.isMatch ? "rgba(79, 70, 229, 0.05)" : "var(--bg-color)", 
                                            border: "1px solid transparent",
                                            borderColor: d.isMatch ? "rgba(79, 70, 229, 0.15)" : "var(--input-border)"
                                        }}
                                    >
                                        <p style={{ margin: "0 0 8px 0", fontWeight: "700", fontSize: "0.95rem", color: "var(--text-primary)", lineHeight: "1.4", fontFamily: "var(--font-display)" }}>
                                            {index + 1}. {d.questionText}
                                        </p>
                                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.88rem", color: "var(--text-muted)", paddingLeft: "5px", fontFamily: "var(--font-body)" }}>
                                            <div>• <b>{creatorName}'s Answer:</b> <span style={{ color: "var(--text-primary)" }}>"{d.user1Answer}"</span></div>
                                            <div>• <b>{selectedFriend.name}'s Guess:</b> <span style={{ color: "var(--text-primary)" }}>"{d.user2Answer}"</span></div>
                                        </div>
                                        <div style={{ marginTop: "12px", fontSize: "0.85rem", fontWeight: "700", color: d.isMatch ? "#4f46e5" : "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", fontFamily: "var(--font-display)" }}>
                                            {d.isMatch ? "✓ Matched! +1 Point" : "✗ Mismatched"}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="participant-list" style={{ border: "1px solid var(--input-border)", borderRadius: "24px", boxShadow: "none", background: "none" }}>
                        <p className="form-label" style={{ fontSize: "0.75rem", marginBottom: "8px", color: "var(--text-muted)" }}>
                            All Challenger Score Cards ({challengers.length})
                        </p>
                        {challengers.map(c => (
                            <div
                                key={c.id}
                                className="participant-item"
                                style={{
                                    cursor: "pointer",
                                    fontWeight: selectedFriend?.id === c.id ? "700" : "500",
                                    color: selectedFriend?.id === c.id ? "var(--accent-coral)" : "var(--text-primary)",
                                    borderBottom: "1px solid var(--input-border)"
                                }}
                                onClick={() => {
                                    setSelectedFriend(c);
                                    setShowDetails(true);
                                }}
                            >
                                <span>👤 {c.name} {c.id === userId ? "(You)" : ""}</span>
                                <span style={{ fontSize: "0.8rem", color: selectedFriend?.id === c.id ? "var(--accent-coral)" : "var(--text-muted)" }}>View Details ➡️</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <button className="btn btn-secondary" onClick={handleGoHome} style={{ marginTop: "10px" }}>
                Return Home 🏡
            </button>
        </div>
    );
}

export default ResultPage;
