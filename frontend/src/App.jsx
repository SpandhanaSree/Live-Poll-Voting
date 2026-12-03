import { useState, useEffect } from "react";
import "./style.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

function App() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [voteError, setVoteError] = useState("");
  const [sharedPollId] = useState(
  new URLSearchParams(window.location.search).get("poll")
);

  const [voterId] = useState(() => {
    let id = localStorage.getItem("voterId");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("voterId", id);
    }

    return id;
  });

  const [hasVoted, setHasVoted] = useState(false);

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);
  };

  const createPoll = async (e) => {
    e.preventDefault();
    setError("");

    const cleanOptions = options.map((option) => option.trim());

    if (!question.trim()) {
      setError("Please enter a poll question");
      return;
    }

    if (cleanOptions.some((option) => !option)) {
      setError("Please fill in all options");
      return;
    }

    if (new Set(cleanOptions).size !== cleanOptions.length) {
      setError("Duplicate options are not allowed");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/polls`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question.trim(),
            options: cleanOptions,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create poll");
      }

      setPoll(data);
      setResults(null);
      setHasVoted(false);
      setVoteError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const vote = async (optionIndex) => {
    if (!poll || hasVoted) return;

    setVoteError("");

    try {
      const response = await fetch(
        `${API_URL}/api/polls/${poll.id}/vote`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            voterId,
            optionIndex,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Voting failed");
      }

      setResults(data);
      setHasVoted(true);

      localStorage.setItem(`voted-${poll.id}`, "true");
    } catch (err) {
      setVoteError(err.message);
    }
  };

  useEffect(() => {
  if (!sharedPollId) return;

  const loadSharedPoll = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/polls/${sharedPollId}`
      );

      if (!response.ok) {
        setError("Poll not found");
        return;
      }

      const data = await response.json();

      setPoll({
        id: data.id,
        question: data.question,
        options: data.results.map((item) => item.option),
      });

      setResults(data);
      setHasVoted(
        localStorage.getItem(`voted-${sharedPollId}`) === "true"
      );
    } catch (err) {
      setError("Failed to load shared poll");
    }
  };

  loadSharedPoll();
}, [sharedPollId]);

  useEffect(() => {
  if (!poll) return;

  const fetchResults = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/polls/${poll.id}`
      );

      if (!response.ok) return;

      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error("Failed to fetch poll results:", err);
    }
  };

  fetchResults();

  const interval = setInterval(fetchResults, 3000);

  return () => clearInterval(interval);
}, [poll]);

  return (
    <div className="app">
      <h1>Live Poll & Voting</h1>
      <p>Create a poll and let others vote!</p>

      <form onSubmit={createPoll}>
        <label>Poll Question</label>

        <input
          type="text"
          placeholder="Enter your poll question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <label>Options</label>

        {options.map((option, index) => (
          <div className="option-row" key={index}>
            <input
              type="text"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
            />

            <button
              type="button"
              onClick={() => removeOption(index)}
              disabled={options.length <= 2}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addOption}
          disabled={options.length >= 6}
        >
          + Add Option
        </button>

        <button type="submit">Create Poll</button>
      </form>

      {error && <p className="error">{error}</p>}

      {poll && (
        <div className="poll-section">
          <h2>{poll.question}</h2>
          <button
  type="button"
  style={{
    display: "block",
    visibility: "visible",
    opacity: 1,
    background: "green",
    margin: "15px 0"
  }}
  onClick={() => {
    const link = `${window.location.origin}?poll=${poll.id}`;
    navigator.clipboard.writeText(link)
      .then(() => alert("Link copied!"));
  }}
>
  Share Poll
</button>

          {voteError && <p className="error">{voteError}</p>}

          {poll.options.map((option, index) => {
  const result = results?.results?.[index];

  return (
    <div className="poll-option" key={index}>
      <span>{option}</span>

      {!hasVoted && (
        <button type="button" onClick={() => vote(index)}>
          Vote
        </button>
      )}

     {results && results.totalVotes > 0 && result && (
        <div className="result-section">
          <p>
            {result.votes} votes — {result.percent}%
          </p>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${result.percent}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
})}

          {hasVoted && <p>You have already voted!</p>}
        </div>
      )}
    </div>
  );
}

export default App;
