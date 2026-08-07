import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function AnswerQuestions() {
    const [userId, setUserId] = useState(null);
    const [roomId, setRoomId] = useState(null);
    const [roomCode, setRoomCode] = useState("");
    const [userName, setUserName] = useState("");
    const [creatorName, setCreatorName] = useState("");
    const [role, setRole] = useState(""); // "creator" | "challenger"
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({}); // Stores answers keyed by questionId: { [qId]: answerText }
    const [currentIndex, setCurrentIndex] = useState(0);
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

        // Fetch questions and room details
        const fetchData = async () => {
            setLoading(true);
            try {
                const qRes = await API.get(`/questions/${storedRoomId}`);
                setQuestions(qRes.data.questions || []);

                if (storedRoomCode) {
                    const rRes = await API.get(`/rooms/${storedRoomCode}`);
                    if (rRes.data.room?.creator?.name) {
                        setCreatorName(rRes.data.room.creator.name);
                    }
                }
            } catch (err) {
                console.error(err);
                setError("Failed to fetch questions for this room.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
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

    const currentQuestion = questions[currentIndex];

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (currentIndex < questions.length - 1) {
            if (!answers[currentQuestion.id] || !answers[currentQuestion.id].trim()) {
                setError("Please type an answer before continuing!");
                return;
            }
            setCurrentIndex(currentIndex + 1);
        } else {
            handleSubmit(e);
        }
    };

    return (
        <div className="card" style={{ maxWidth: "480px" }}>
            {/* Segmented Phone Progress Bar */}
            <div className="phone-progress">
                {questions.map((_, idx) => (
                    <span
                        key={idx}
                        className={idx < currentIndex ? "done" : idx === currentIndex ? "active" : ""}
                    />
                ))}
            </div>

            <div style={{ textAlign: "center" }}>
                <span className="badge">
                    Question {currentIndex + 1} of {questions.length}
                </span>
            </div>

            <h1 style={{ fontSize: "1.8rem", textAlign: "center" }}>
                {role === "creator" ? "Lock Your Answer" : "Guess the Answer"}
            </h1>
            <p className="subtitle" style={{ fontSize: "0.9rem", marginBottom: "16px" }}>
                {role === "creator"
                    ? "Provide your true answer for this question."
                    : `What do you think ${creatorName || "your best friend"} answered?`
                }
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "16px", fontWeight: "700" }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleFormSubmit}>
                <div className="form-group" style={{ textAlign: "left" }}>
                    <p style={{ fontFamily: "'Baloo 2', sans-serif", fontSize: "1.25rem", fontWeight: "700", color: "var(--ink)", marginBottom: "16px", lineHeight: "1.3" }}>
                        {currentQuestion.questionText}
                    </p>
                    
                    <input
                        type="text"
                        placeholder="Type your answer here..."
                        value={answers[currentQuestion.id] || ""}
                        onChange={(e) => handleInputChange(currentQuestion.id, e.target.value)}
                        disabled={submitting}
                        required
                        autoFocus
                    />
                </div>

                <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                    {currentIndex > 0 && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                                setError("");
                                setCurrentIndex(currentIndex - 1);
                            }}
                            disabled={submitting}
                            style={{ flex: 1, marginTop: 0 }}
                        >
                            Back
                        </button>
                    )}
                    
                    {currentIndex < questions.length - 1 ? (
                        <button
                            type="button"
                            className="btn"
                            onClick={() => {
                                if (!answers[currentQuestion.id] || !answers[currentQuestion.id].trim()) {
                                    setError("Please type an answer before continuing!");
                                    return;
                                }
                                setError("");
                                setCurrentIndex(currentIndex + 1);
                            }}
                            style={{ flex: 2 }}
                        >
                            Next Question →
                        </button>
                    ) : (
                        <button type="submit" className="btn" disabled={submitting} style={{ flex: 2 }}>
                            {submitting ? "Locking in..." : "Submit Answers →"}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default AnswerQuestions;
