import { BrowserRouter, Routes, Route } from "react-router-dom";
import CreateUser from "./pages/CreateUser";
import CreateRoom from "./pages/CreateRoom";
import JoinRoom from "./pages/JoinRoom";
import AddQuestions from "./pages/AddQuestions";
import AnswerQuestions from "./pages/AnswerQuestions";
import ResultPage from "./pages/ResultPage";

function App() {
  return (
    <BrowserRouter>
      <div style={{ width: "100%" }}>
        <Routes>
          <Route path="/" element={<CreateUser />} />
          <Route path="/create-room" element={<CreateRoom />} />
          <Route path="/join-room" element={<JoinRoom />} />
          <Route path="/add-questions" element={<AddQuestions />} />
          <Route path="/answer-questions" element={<AnswerQuestions />} />
          <Route path="/result" element={<ResultPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;