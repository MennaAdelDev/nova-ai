"use client";

import { FormEvent, useState } from "react";

const suggestions = [
  "Explain recursion simply",
  "Give me a JavaScript project idea",
  "How do I prepare for a frontend interview?",
];

export default function Home() {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const value = message.trim();

    if (!value) {
      setError("Please write a message first.");
      return;
    }

    setError("");
    setAnswer("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "The request failed.");
      }

      if (!response.body) throw new Error("No response stream was returned.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        setAnswer((current) => current + decoder.decode(chunk, { stream: true }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <nav className="nav">
        <div className="brand"><span className="brand-mark">✦</span><span>Nova AI</span></div>
        <span className="status"><span className="status-dot" /> Online</span>
      </nav>

      <section className="hero">
        <div className="hero-badge">AI ASSISTANT</div>
        <h1>Ask anything.<br /><span>Get intelligent answers.</span></h1>
        <p>A fast, simple AI assistant with streamed responses and production-grade API protection.</p>
      </section>

      <section className="workspace">
        <form className="composer" onSubmit={sendMessage}>
          <textarea
            value={message}
            maxLength={2000}
            disabled={loading}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What would you like to know?"
            aria-label="Your message"
          />
          <div className="composer-footer">
            <span className="counter">{message.length}/2000</span>
            <button type="submit" disabled={loading || !message.trim()}>
              {loading ? "Thinking..." : "Ask AI"} <span>↗</span>
            </button>
          </div>
        </form>

        {error && <div className="error">{error}</div>}

        {!answer && !loading && (
          <div className="suggestions">
            <p>Try one of these</p>
            <div className="suggestion-grid">
              {suggestions.map((item) => (
                <button
                  type="button"
                  className="suggestion"
                  key={item}
                  onClick={() => { setMessage(item); setError(""); }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {(answer || loading) && (
          <article className="answer-card">
            <div className="answer-head">
              <span className="answer-icon">✦</span>
              <span>Nova AI</span>
              {loading && <span className="thinking">Generating...</span>}
            </div>
            <div className="answer-body">
              {answer || "Generating your answer..."}
              {loading && <span className="cursor">▋</span>}
            </div>
          </article>
        )}
      </section>

      <footer>
        <span>Powered by secure server-side AI</span><span>•</span>
        <span>Built with Next.js + TypeScript</span>
      </footer>
    </main>
  );
}
