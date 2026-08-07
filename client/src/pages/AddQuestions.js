import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

function AddQuestions() {
    const [roomId, setRoomId] = useState(null);
    const [roomCode, setRoomCode] = useState("");
    const [questionText, setQuestionText] = useState("");
    const [questionsList, setQuestionsList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedRoomId = localStorage.getItem("roomId");
        const storedRoomCode = localStorage.getItem("roomCode");

        if (!storedRoomId) {
            navigate("/");
        } else {
            setRoomId(storedRoomId);
            setRoomCode(storedRoomCode || "");
        }
    }, [navigate]);

    const handleAddToList = (e) => {
        e.preventDefault();
        if (!questionText.trim()) return;

        setQuestionsList([...questionsList, questionText.trim()]);
        setQuestionText("");
    };

    const handleRemoveFromList = (indexToRemove) => {
        setQuestionsList(questionsList.filter((_, idx) => idx !== indexToRemove));
    };

    const handleSubmitAll = async () => {
        if (questionsList.length === 0) {
            setError("Please add at least one question before submitting.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            await API.post("/questions", {
                roomId: Number(roomId),
                questions: questionsList,
            });

            setIsSubmitted(true);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to submit questions.");
        } finally {
            setLoading(false);
        }
    };

    const handleStartQuiz = () => {
        localStorage.setItem("role", "creator");
        navigate("/answer-questions");
    };

    const handleSeedDefaults = () => {
        const defaultQuestions = [
            "What is my absolute favorite food?",
            "What is my biggest fear or phobia?",
            "Where is my dream vacation destination?",
            "Am I an introvert, extrovert, or ambivert?",
            "What is my favorite hobby or way to spend a weekend?"
        ];
        // Prevent duplicate defaults
        const uniqueDefaults = defaultQuestions.filter(q => !questionsList.includes(q));
        setQuestionsList([...questionsList, ...uniqueDefaults]);
    };

    if (isSubmitted) {
        return (
            <div className="card" style={{ maxWidth: "500px" }}>
                <div className="card-header-img">
                    <img src="/assets/lobby.png" alt="Setup Complete" />
                </div>

                <div style={{ textAlign: "center" }}>
                    <span className="badge">SETUP COMPLETE 🎉</span>
                </div>

                <h1>Questions Locked In!</h1>
                <p className="subtitle">
                    Now, provide your true answers so your friends can try matching them!
                </p>

                <div className="share-card">
                    <div className="tape"></div>
                    <p className="form-label" style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>Challenge Room Code</p>
                    <div className="share-code">{roomCode}</div>
                    <p className="subtitle" style={{ fontSize: "0.85rem", margin: "8px 0 0 0", color: "var(--ink-soft)" }}>
                        Share this code with your besties so they can join!
                    </p>
                </div>

                <button className="btn" onClick={handleStartQuiz}>
                    Lock Your Answers →
                </button>
            </div>
        );
    }

    return (
        <div className="card" style={{ maxWidth: "520px" }}>
            <div className="card-header-img">
                <img src="/assets/quiz.png" alt="Quiz Setup" />
            </div>

            <div style={{ textAlign: "center" }}>
                <span className="badge">STEP 02 OF 03 📝</span>
            </div>

            <h1>Add Questions</h1>
            <p className="subtitle" style={{ marginBottom: "20px" }}>
                Write custom questions for your bestie, or tap default questions to fill your list!
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "700" }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleAddToList} className="form-group" style={{ marginBottom: "20px" }}>
                <label className="form-label">Add a Custom Question</label>
                <div style={{ display: "flex", gap: "10px" }}>
                    <input
                        type="text"
                        placeholder="E.g., What is my favorite movie?"
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        disabled={loading}
                        style={{ flex: 1 }}
                    />
                    <button
                        type="submit"
                        className="btn"
                        style={{ width: "auto", padding: "0 22px" }}
                        disabled={loading || !questionText.trim()}
                    >
                        ＋ Add
                    </button>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleSeedDefaults}
                        style={{ margin: 0, width: "auto", padding: "8px 18px", fontSize: "0.88rem" }}
                        disabled={loading}
                    >
                        ✨ Fill Default Questions
                    </button>
                </div>
            </form>

            <h3 style={{ fontFamily: "'Baloo 2', sans-serif", fontSize: "0.95rem", fontWeight: "700", color: "var(--ink)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Questions ({questionsList.length})
            </h3>

            <div className="question-list">
                {questionsList.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--ink-soft)", opacity: 0.8, padding: "24px 0", fontSize: "0.95rem" }}>
                        Your list is empty. Type a question or tap "Fill Default Questions"!
                    </p>
                ) : (
                    questionsList.map((q, idx) => (
                        <div key={idx} className="question-item">
                            <span style={{ fontWeight: "700", paddingRight: "10px", lineHeight: "1.4" }}>
                                {idx + 1}. {q}
                            </span>
                            <button
                                type="button"
                                onClick={() => handleRemoveFromList(idx)}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "var(--error)",
                                    fontWeight: "bold",
                                    cursor: "pointer",
                                    fontSize: "1.2rem",
                                    padding: "4px"
                                }}
                                aria-label="Remove question"
                            >
                                ✕
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <button
                    className="btn"
                    onClick={handleSubmitAll}
                    disabled={loading || questionsList.length === 0}
                >
                    {loading ? "Saving Questions..." : "Submit Questions →"}
                </button>
                <button className="btn btn-secondary" onClick={() => navigate("/create-room")} disabled={loading}>
                    Go Back
                </button>
            </div>
        </div>
    );
}

export default AddQuestions;
