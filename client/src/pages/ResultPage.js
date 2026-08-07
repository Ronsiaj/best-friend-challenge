import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

// Animated Score Circle + Friendship Bracelet Meter Component
function AnimatedScoreCircle({ percentage, score, total }) {
    const [animatedPercentage, setAnimatedPercentage] = useState(0);

    useEffect(() => {
        setAnimatedPercentage(0);
        let start = 0;
        const end = percentage;
        if (start === end) return;

        const duration = 1000;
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

    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedPercentage / 100) * circumference;
    const beadColors = ['var(--pink)', 'var(--yellow)', 'var(--blue)', 'var(--purple)', 'var(--green)'];
    const filledBeads = Math.round((animatedPercentage / 100) * 12);

    return (
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <div style={{ position: "relative", width: "160px", height: "160px", margin: "0 auto 16px auto" }}>
                <svg width="160" height="160" viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)" }}>
                    <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="var(--pink)" />
                            <stop offset="100%" stopColor="var(--purple)" />
                        </linearGradient>
                    </defs>
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="transparent"
                        stroke="var(--paper)"
                        strokeWidth="10"
                    />
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="transparent"
                        stroke="url(#scoreGradient)"
                        strokeWidth="10"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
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
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "2.5rem", fontWeight: "800", color: "var(--ink)", lineHeight: "1" }}>
                        {animatedPercentage}%
                    </span>
                    <span style={{ fontFamily: "var(--font-family)", fontSize: "0.8rem", color: "var(--ink-soft)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginTop: "4px" }}>
                        {score} / {total} Matched
                    </span>
                </div>
            </div>

            <div className="bracelet" style={{ maxWidth: "240px", margin: "0 auto" }}>
                {[...Array(12)].map((_, i) => (
                    <span
                        key={i}
                        className={`bead ${i < filledBeads ? "filled" : ""}`}
                        style={{ "--c": beadColors[i % beadColors.length] }}
                    />
                ))}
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

    const getFriendshipBadge = (percentage) => {
        if (percentage >= 90) {
            return {
                title: "Ride or Die 💖",
                range: "90–100%",
                bg: "var(--pinktint)",
                color: "var(--pink)",
                desc: "You've basically merged into one person with two phones. Concerning, but respectable."
            };
        } else if (percentage >= 75) {
            return {
                title: "Twin Flame ⚡",
                range: "75–89%",
                bg: "var(--yellowtint)",
                color: "#D9A000",
                desc: "You finish each other's sentences and occasionally your texts arrive at the exact same second."
            };
        } else if (percentage >= 50) {
            return {
                title: "Opposites Attract 🌓",
                range: "50–74%",
                bg: "var(--skytint)",
                color: "var(--blue)",
                desc: "You disagree on almost everything except the important part: showing up for each other."
            };
        } else {
            return {
                title: "New Besties 🌱",
                range: "Below 50%",
                bg: "var(--lavender)",
                color: "var(--purple)",
                desc: "Plenty left to learn about each other — consider this round one of many!"
            };
        }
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
        <div className="card" style={{ maxWidth: "540px" }}>
            <div className="card-header-img">
                <img src="/assets/results.png" alt="Quiz Results" />
            </div>

            <div style={{ textAlign: "center" }}>
                <span className="badge">
                    {challengers.length === 0 ? "WAITING ROOM ⏳" : "SCOREBOARD 🏆"}
                </span>
            </div>

            <h1>{challengers.length === 0 ? "Answers Locked! 🔒" : "Challenge Results"}</h1>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "700" }}>
                    {error}
                </p>
            )}

            {room && (
                <div style={{ textAlign: "center", marginBottom: "20px" }}>
                    <p className="subtitle" style={{ margin: 0, fontSize: "0.95rem" }}>
                        Host: <span style={{ color: "var(--purple)", fontWeight: "800" }}>{creatorName}</span> | Room Code: <span style={{ fontWeight: "800" }}>{roomCode}</span>
                    </p>
                </div>
            )}

            {challengers.length === 0 ? (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                    <div className="share-card">
                        <div className="tape"></div>
                        <p className="form-label" style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>Room Code</p>
                        <div className="share-code">{roomCode}</div>
                        <p className="subtitle" style={{ fontSize: "0.85rem", margin: "8px 0 0 0", color: "var(--ink-soft)" }}>
                            Waiting for friends to join and submit their guesses!
                        </p>
                    </div>
                    <button className="btn" onClick={fetchRoomDetails}>
                        🔄 Refresh Scoreboard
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
                                <option key={c.id} value={c.id}>
                                    {c.name} {c.id === userId ? "(You)" : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    {scoreResult && selectedFriend && (() => {
                        const badgeInfo = getFriendshipBadge(scoreResult.percentage);
                        return (
                            <div style={{ marginTop: "10px", marginBottom: "25px" }}>
                                <AnimatedScoreCircle 
                                    percentage={scoreResult.percentage} 
                                    score={scoreResult.score} 
                                    total={scoreResult.total} 
                                />

                                {/* Friendship Badge Title Card */}
                                <div className="friendship-badge" style={{ background: badgeInfo.bg }}>
                                    <h3 style={{ color: badgeInfo.color }}>{badgeInfo.title}</h3>
                                </div>

                                <p className="subtitle" style={{ textAlign: "center", fontSize: "0.95rem", marginBottom: "16px" }}>
                                    <b>{selectedFriend.name}</b> and <b>{creatorName}</b> got <b>{scoreResult.percentage}%</b> compatibility!
                                </p>

                                <div style={{ textAlign: "center" }}>
                                    <button 
                                        className="btn btn-secondary"
                                        onClick={() => setShowDetails(!showDetails)}
                                    >
                                        {showDetails ? "Hide Match Details ↑" : "View Question Details →"}
                                    </button>
                                </div>
                            </div>
                        );
                    })()}

                    {showDetails && scoreResult && selectedFriend && (
                        <div style={{ marginTop: "20px", marginBottom: "25px", display: "flex", flexDirection: "column", gap: "14px" }}>
                            <h3 style={{ margin: "0 0 5px 0", fontSize: "1.1rem", borderBottom: "1px solid var(--paper-line)", paddingBottom: "10px", textAlign: "left" }}>
                                Detailed Comparison: {selectedFriend.name} vs {creatorName}
                            </h3>

                            {scoreResult.details && scoreResult.details.map((d, index) => (
                                <div key={d.questionId || index} className="note">
                                    <div className="note-fold"></div>
                                    <p style={{ margin: "0 0 8px 0", fontWeight: "800", fontSize: "1rem", color: "var(--ink)", lineHeight: "1.3", fontFamily: "'Baloo 2', sans-serif" }}>
                                        {index + 1}. {d.questionText}
                                    </p>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.9rem", color: "var(--ink-soft)", fontWeight: "600" }}>
                                        <div>• <b>{creatorName}'s Answer:</b> <span style={{ color: "var(--ink)" }}>"{d.user1Answer}"</span></div>
                                        <div>• <b>{selectedFriend.name}'s Guess:</b> <span style={{ color: "var(--ink)" }}>"{d.user2Answer}"</span></div>
                                    </div>
                                    <div style={{ marginTop: "10px", fontSize: "0.88rem", fontWeight: "800", color: d.isMatch ? "var(--green)" : "var(--error)", display: "flex", alignItems: "center", gap: "4px" }}>
                                        {d.isMatch ? "✓ Matched! +1 Point" : "✕ Mismatched"}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div style={{ background: "var(--paper)", borderRadius: "20px", padding: "18px", marginBottom: "20px" }}>
                        <p className="form-label" style={{ fontSize: "0.8rem", marginBottom: "10px", color: "var(--ink-soft)" }}>
                            All Challengers ({challengers.length})
                        </p>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {challengers.map(c => (
                                <div
                                    key={c.id}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "10px 14px",
                                        borderRadius: "12px",
                                        background: selectedFriend?.id === c.id ? "#ffffff" : "transparent",
                                        border: selectedFriend?.id === c.id ? "2px solid var(--purple)" : "1px solid transparent",
                                        cursor: "pointer",
                                        fontWeight: "700",
                                        fontSize: "0.95rem"
                                    }}
                                    onClick={() => {
                                        setSelectedFriend(c);
                                        setShowDetails(true);
                                    }}
                                >
                                    <span>👤 {c.name} {c.id === userId ? "(You)" : ""}</span>
                                    <span style={{ fontSize: "0.85rem", color: "var(--purple)" }}>View Details →</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <button className="btn btn-secondary" onClick={handleGoHome} style={{ marginTop: "6px" }}>
                Return Home 🏡
            </button>
        </div>
    );
}

export default ResultPage;
