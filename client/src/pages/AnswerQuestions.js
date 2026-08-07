import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function AnswerQuestions() {
    const [userId, setUserId] = useState(null);
    const [roomId, setRoomId] = useState(null);
    const [roomCode, setRoomCode] = useState("");
    const [userName, setUserName] = useState("");
    const [role, setRole] = useState(""); // "creator" | "challenger"

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({}); // Stores answers keyed by questionId: { [qId]: answerText }
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const storedUserId = localStorage.getItem("userId");
        const storedRoomId = localStorage.getItem("roomId");
        const storedRoomCode = localStorage.getItem("roomCode");
        const storedUserName = localStorage.getItem("userName");
        const storedRole = localStorage.getItem("role");

        if (!storedUserId || !storedRoomId) {
            navigate("/");
            return;
        }

        setUserId(Number(storedUserId));
        setRoomId(Number(storedRoomId));
        setRoomCode(storedRoomCode || "");
        setUserName(storedUserName || "Guest");
        setRole(storedRole || "creator");

        // Fetch questions using GET /api/questions/:roomId
        const fetchQuestions = async () => {
            setLoading(true);
            try {
                const res = await API.get(`/questions/${storedRoomId}`);
                setQuestions(res.data.questions || []);
            } catch (err) {
                console.error(err);
                setError("Failed to fetch questions for this room.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();
    }, [navigate]);

    const handleInputChange = (questionId, text) => {
        setAnswers({
            ...answers,
            [questionId]: text,
        });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate that all questions have been answered
        const unanswered = questions.filter(q => !answers[q.id] || !answers[q.id].trim());
        if (unanswered.length > 0) {
            setError(`Please answer all questions before submitting. (${unanswered.length} remaining)`);
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            // Call POST /api/answers/submit for each question
            await Promise.all(
                questions.map(q =>
                    API.post("/answers/submit", {
                        userId: userId,
                        roomId: roomId,
                        questionId: q.id,
                        answerText: answers[q.id].trim(),
                    })
                )
            );

            // Redirect to ResultPage
            navigate("/result");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to submit answers. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="card">
                <h2>Loading Questionnaire...</h2>
                <p className="subtitle">Retrieving questions from the lobby server...</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="card">
                <h1>No Questions Found 😢</h1>
                <p className="subtitle">
                    There are no questions configured for this room.
                </p>
                <button className="btn" onClick={() => navigate("/")}>
                    Go Home
                </button>
            </div>
        );
    }

    return (
        <div className="card" style={{ maxWidth: "600px" }}>
            <div className="card-header-img">
                <img src="/assets/quiz.png" alt="Answering Quiz" />
            </div>
            <span className="badge">
                {role === "creator" ? "Lobby Host 👑" : "Challenger ⚡"}
            </span>
            <h1>Lock Your Answers</h1>
            <p className="subtitle">
                {role === "creator"
                    ? "Provide the ground-truth answers for your challenge questions."
                    : `Try to match what ${userName} answered for each question below!`
                }
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.95rem", textAlign: "center", marginBottom: "20px", fontWeight: "600" }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginBottom: "25px" }}>
                    {questions.map((q, idx) => (
                        <div
                            key={q.id}
                            className="share-card"
                            style={{
                                background: "var(--card-bg)",
                                border: "1px solid var(--input-border)",
                                boxShadow: "none",
                                borderRadius: "24px",
                                padding: "24px",
                                textAlign: "left",
                                display: "flex",
                                flexDirection: "column",
                                gap: "10px",
                                margin: 0
                            }}
                        >
                            <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--accent-coral)", textTransform: "uppercase", letterSpacing: "0.05em", fontFamily: "var(--font-display)" }}>
                                Question {idx + 1} of {questions.length}
                            </span>
                            <p style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0, color: "var(--text-primary)", lineHeight: "1.4", fontFamily: "var(--font-display)" }}>
                                {q.questionText}
                            </p>
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                <input
                                    type="text"
                                    placeholder="Type your answer here..."
                                    value={answers[q.id] || ""}
                                    onChange={(e) => handleInputChange(q.id, e.target.value)}
                                    disabled={submitting}
                                    required
                                    style={{
                                        marginTop: "8px",
                                        background: "var(--input-bg)"
                                    }}
                                />
                                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", opacity: 0.8, marginTop: "4px", display: "inline-block", fontFamily: "var(--font-body)" }}>
                                    Lock your answer 🔒
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? "Locking in..." : "Submit All Answers 🚀"}
                </button>
            </form>
        </div>
    );
}

export default AnswerQuestions;
