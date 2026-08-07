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
            <div className="card">
                <div className="card-header-img">
                    <img src="/assets/lobby.png" alt="Setup Complete" />
                </div>
                <span className="badge">SETUP COMPLETE! 🎉</span>
                <h1>All Set!</h1>
                <p className="subtitle">
                    Your challenge questions have been locked in. Now, prepare your answers!
                </p>

                <div className="share-card">
                    <p className="form-label" style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Your Challenge Code</p>
                    <div className="share-code">{roomCode}</div>
                    <p className="subtitle" style={{ fontSize: "0.85rem", margin: "10px 0 0 0" }}>
                        Give this code to your friends so they can join and challenge you!
                    </p>
                </div>

                <button className="btn" onClick={handleStartQuiz}>
                    Start Answering ➡️
                </button>
            </div>
        );
    }

    return (
        <div className="card" style={{ maxWidth: "580px" }}>
            <div className="card-header-img">
                <img src="/assets/quiz.png" alt="Quiz Setup" />
            </div>
            <span className="badge">Step 3: Setup Quiz Questions 📝</span>
            <h1>Quiz Questions</h1>
            <p className="subtitle" style={{ marginBottom: "20px" }}>
                Add custom questions to challenge your friends, or seed defaults to start quickly!
            </p>

            {error && (
                <p style={{ color: "var(--error)", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px", fontWeight: "600" }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleAddToList} className="form-group" style={{ marginBottom: "20px" }}>
                <label className="form-label">Add a Question</label>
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
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleSeedDefaults}
                        style={{ margin: 0, width: "auto", padding: "8px 16px", fontSize: "0.85rem" }}
                        disabled={loading}
                    >
                        ✨ Add Default Questions
                    </button>
                </div>
            </form>

            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.8rem", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Questions list ({questionsList.length})
            </h3>

            <div className="question-list">
                {questionsList.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--text-muted)", opacity: 0.8, padding: "30px 0", fontSize: "0.95rem", fontFamily: "var(--font-body)" }}>
                        Your list is empty. Type a question or click "Add Default Questions"!
                    </p>
                ) : (
                    questionsList.map((q, idx) => (
                        <div key={idx} className="question-item">
                            <span style={{ fontWeight: "500", paddingRight: "10px", lineHeight: "1.4" }}>{q}</span>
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
                    {loading ? "Registering Questions..." : "Submit Questionnaire 🚀"}
                </button>
                <button className="btn btn-secondary" onClick={() => navigate("/create-room")} disabled={loading}>
                    Go Back
                </button>
            </div>
        </div>
    );
}

export default AddQuestions;
