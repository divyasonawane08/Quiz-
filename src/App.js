import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [showCorrect, setShowCorrect] = useState(false);

  // Fetch questions
  const fetchQuiz = () => {
    setLoading(true);
    setFinished(false);
    setScore(0);
    setSelected([]);
    setCurrent(0);
    setShowCorrect(false);

    fetch(
      "https://quizapi.io/api/v1/questions?apiKey=sWYKJwxv6UbnqIvNxDBRzvWxn35i18D1udHNUGlZ&category=html&difficulty=Easy&limit=5"
    )
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((q) => {
          const options = [];
          for (const key in q.answers) {
            if (q.answers[key]) options.push({ key, text: q.answers[key] });
          }

          const correctKeys = Object.entries(q.correct_answers)
            .filter(([_, v]) => v === "true")
            .map(([key]) => key.replace("_correct", ""));

          return {
            question: q.question,
            options,
            correctKeys,
            multipleCorrect: q.multiple_correct_answers === "true",
          };
        });

        setQuestions(formatted);
        setLoading(false);
      });
  };

  useEffect(() => fetchQuiz(), []);

  const toggleSelect = (key) => {
    if (showCorrect) return;
    if (!questions[current].multipleCorrect) setSelected([key]);
    else {
      if (selected.includes(key)) setSelected(selected.filter((k) => k !== key));
      else setSelected([...selected, key]);
    }
  };

  const submitAnswer = () => {
    const q = questions[current];
    const isCorrect =
      selected.length === q.correctKeys.length &&
      selected.every((s) => q.correctKeys.includes(s));

    if (isCorrect) setScore(score + 1);

    setShowCorrect(true);

    setTimeout(() => {
      setShowCorrect(false);
      setSelected([]);
      if (current + 1 < questions.length) setCurrent(current + 1);
      else setFinished(true);
    }, 1500);
  };

  const restart = () => fetchQuiz();

  const getOptionClass = (key) => {
    if (!showCorrect) return selected.includes(key) ? "option selected" : "option";
    if (questions[current].correctKeys.includes(key)) return "option correct";
    if (selected.includes(key) && !questions[current].correctKeys.includes(key))
      return "option wrong";
    return "option";
  };

  if (loading) return <div className="loader">Loading Quiz…</div>;

  if (finished)
    return (
      <div className="quiz-card">
        <h2 className="title">Quiz Completed </h2>
        <p className="score">Your Score: {score} / {questions.length}</p>
        <button className="restart-btn" onClick={restart}> Restart</button>
      </div>
    );

  const q = questions[current];
  const progressPercent = ((current + 1) / questions.length) * 100;

  return (
    <div className="container">
      <div className="quiz-card">
        {/* Progress Bar */}
        <div className="progress-bar-container">
          <div
            className="progress-bar"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        <h3 className="progress">Question {current + 1} / {questions.length}</h3>

        <p className="question" dangerouslySetInnerHTML={{ __html: q.question }} />

        <div className="options-container">
          {q.options.map((opt) => (
            <button
              key={opt.key}
              className={getOptionClass(opt.key)}
              onClick={() => toggleSelect(opt.key)}
            >
              <span dangerouslySetInnerHTML={{ __html: opt.text }} />
            </button>
          ))}
        </div>

        <button
          className="submit-btn"
          onClick={submitAnswer}
          disabled={selected.length === 0 || showCorrect}
        >
          Submit
        </button>

        <button className="restart-link" onClick={restart}>
          Restart Anytime
        </button>
      </div>
    </div>
  );
}

export default App;
