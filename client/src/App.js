import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CreateUser from "./pages/CreateUser";
import CreateRoom from "./pages/CreateRoom";
import JoinRoom from "./pages/JoinRoom";
import AddQuestions from "./pages/AddQuestions";
import AnswerQuestions from "./pages/AnswerQuestions";
import ResultPage from "./pages/ResultPage";
import BackgroundAccents from "./components/BackgroundAccents";

function App() {
  return (
    <BrowserRouter>
      <div style={{ width: "100%", minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative" }}>
        <BackgroundAccents />
        
        <nav className="nav" style={{ position: "relative", zIndex: 10 }}>
          <div className="nav-inner">
            <Link to="/" className="logo">
              <span className="dot"></span> bffchallenge
            </Link>
            <Link to="/" className="btn small">
              Start Challenge
            </Link>
          </div>
        </nav>

        <div className="page-wrapper" style={{ position: "relative", zIndex: 10 }}>
          <Routes>
            <Route path="/" element={<CreateUser />} />
            <Route path="/create-room" element={<CreateRoom />} />
            <Route path="/join-room" element={<JoinRoom />} />
            <Route path="/add-questions" element={<AddQuestions />} />
            <Route path="/answer-questions" element={<AnswerQuestions />} />
            <Route path="/result" element={<ResultPage />} />
          </Routes>
        </div>

        <footer className="footer">
          <div className="zigzag" style={{ "--zc": "var(--ink)" }}></div>
          <div style={{ padding: "20px 0" }}>
            <p style={{ fontFamily: "var(--font-hand)", fontSize: "1.4rem", color: "var(--paper)" }}>
              Made for besties everywhere ❤️
            </p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;