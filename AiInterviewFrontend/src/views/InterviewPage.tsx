import React, { type CSSProperties, useEffect, useState } from "react";
import { useInterviewVM } from "../viewmodels/useInterviewVM";

const InterviewPage = () => {
  const { question, setQuestion, chat, loading, hasStarted, askQuestion, restartInterview } =
    useInterviewVM();
  
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !loading) {
      askQuestion();
    }
  };

  // 🔊 Text-to-Speech (ONLY once per AI response)
  useEffect(() => {
    if (chat.length === 0) return;

    const lastMessage = chat[chat.length - 1];

    if (lastMessage.role === "ai") {
      window.speechSynthesis.cancel();

      // Speak question or text
      const speechText = lastMessage.evaluation?.question || lastMessage.text;

      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.lang = "en-US";

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  }, [chat]);

  const getScoreColor = (score?: number) => {
    if (score === undefined) return "#6366f1";
    if (score >= 7) return "#10b981"; // Green
    if (score >= 5) return "#f59e0b"; // Yellow
    return "#ef4444"; // Red
  };

  return (
    <div style={styles.container}>
      {/* 🚀 Header Bar */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>AI Technical Interviewer</h1>
          <p style={styles.subtitle}>Adaptive AI Mock Interview • Powered by Gemini 2.5 Flash</p>
        </div>
        {hasStarted && (
          <button onClick={restartInterview} style={styles.resetButton}>
            🔄 New Interview
          </button>
        )}
      </header>

      {/* 🧑‍💼 Avatar Display Section */}
      <div style={styles.avatarContainer}>
        <div style={{
          ...styles.avatarWrapper,
          boxShadow: isSpeaking 
            ? "0 0 25px rgba(99, 102, 241, 0.6)" 
            : "0 0 15px rgba(59, 130, 246, 0.2)"
        }}>
          <img 
            src={isSpeaking ? "/speaking-avatar.svg" : "/idle-avatar.svg"} 
            alt="AI Interviewer" 
            style={styles.avatarImage} 
          />
        </div>
        <div style={styles.statusBadge}>
          <span style={{
            ...styles.statusDot,
            backgroundColor: isSpeaking ? "#10b981" : "#3b82f6"
          }} />
          <span style={styles.statusText}>
            {isSpeaking ? "AI Interviewer Speaking..." : "AI Interviewer Listening"}
          </span>
        </div>
      </div>

      {/* 💬 Chat Display Container */}
      <div style={styles.chatBox}>
        {chat.length === 0 && (
          <div style={styles.welcomeBox}>
            <div style={styles.welcomeIcon}>💡</div>
            <h3 style={styles.welcomeTitle}>Welcome to your Mock Interview</h3>
            <p style={styles.welcomeDesc}>
              Introduce yourself to get started. Mention your role, tech stack, and experience level.
            </p>
            <div style={styles.examplePill} onClick={() => setQuestion("Hi, I am a Frontend Developer with 2 years of experience in React and TypeScript.")}>
              "Hi, I am a Frontend Developer with 2 years of experience in React and TypeScript."
            </div>
          </div>
        )}

        {chat.map((msg, index) => {
          const isUser = msg.role === "user";

          return (
            <div
              key={index}
              style={{
                ...styles.messageRow,
                justifyContent: isUser ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  ...styles.messageBubble,
                  backgroundColor: isUser ? "#3b82f6" : "rgba(30, 41, 59, 0.9)",
                  border: isUser ? "none" : "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <div style={styles.roleHeader}>
                  <span style={styles.roleName}>{isUser ? "👤 You (Candidate)" : "🤖 AI Interviewer"}</span>
                </div>

                {/* Render Evaluation Cards if available */}
                {msg.evaluation ? (
                  <div style={styles.evaluationContainer}>
                    {/* Score Badge */}
                    {msg.evaluation.score !== undefined && (
                      <div style={{
                        ...styles.scoreBadge,
                        backgroundColor: `${getScoreColor(msg.evaluation.score)}22`,
                        borderColor: getScoreColor(msg.evaluation.score),
                        color: getScoreColor(msg.evaluation.score)
                      }}>
                        <span style={styles.scoreNumber}>{msg.evaluation.score}/10</span>
                        <span style={styles.scoreLabel}>Answer Score</span>
                      </div>
                    )}

                    {/* Strength */}
                    {msg.evaluation.strength && (
                      <div style={styles.strengthCard}>
                        <div style={styles.cardHeaderGreen}>✅ Key Strength</div>
                        <div>{msg.evaluation.strength}</div>
                      </div>
                    )}

                    {/* Area for Improvement */}
                    {msg.evaluation.improvement && (
                      <div style={styles.improvementCard}>
                        <div style={styles.cardHeaderYellow}>🎯 Area for Improvement</div>
                        <div>{msg.evaluation.improvement}</div>
                      </div>
                    )}

                    {/* Next Question */}
                    {msg.evaluation.question && (
                      <div style={styles.questionCard}>
                        <div style={styles.cardHeaderIndigo}>❓ Next Question</div>
                        <div style={styles.questionText}>{msg.evaluation.question}</div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={styles.messageText}>{msg.text}</div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={styles.loadingRow}>
            <div style={styles.loadingBubble}>
              <span style={styles.spinner} />
              <span>AI is evaluating and preparing the next question...</span>
            </div>
          </div>
        )}
      </div>

      {/* 📥 Input Bar */}
      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Type your answer or response..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading}
          style={styles.input}
        />
        <button 
          onClick={askQuestion} 
          disabled={loading || !question.trim()}
          style={{
            ...styles.sendButton,
            opacity: (loading || !question.trim()) ? 0.6 : 1,
            cursor: (loading || !question.trim()) ? "not-allowed" : "pointer"
          }}
        >
          Send 🚀
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, CSSProperties> = {
  container: {
    background: "rgba(15, 23, 42, 0.8)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "28px",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.5)",
    maxWidth: "768px",
    margin: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#f8fafc",
    margin: 0,
  },
  subtitle: {
    fontSize: "13px",
    color: "#94a3b8",
    marginTop: "4px",
  },
  resetButton: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    background: "rgba(255, 255, 255, 0.05)",
    color: "#f8fafc",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "500",
    transition: "all 0.2s",
  },
  avatarContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
  },
  avatarWrapper: {
    borderRadius: "50%",
    padding: "3px",
    transition: "box-shadow 0.3s ease",
  },
  avatarImage: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    display: "block",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    padding: "6px 14px",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  statusText: {
    fontSize: "12px",
    color: "#cbd5e1",
    fontWeight: "500",
  },
  chatBox: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    height: "440px",
    overflowY: "auto",
    padding: "16px",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderRadius: "14px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  welcomeBox: {
    margin: "auto",
    textAlign: "center",
    maxWidth: "400px",
    padding: "24px",
  },
  welcomeIcon: {
    fontSize: "36px",
    marginBottom: "12px",
  },
  welcomeTitle: {
    fontSize: "18px",
    color: "#f8fafc",
    marginBottom: "8px",
  },
  welcomeDesc: {
    fontSize: "13px",
    color: "#94a3b8",
    marginBottom: "16px",
    lineHeight: "1.5",
  },
  examplePill: {
    fontSize: "12px",
    color: "#818cf8",
    background: "rgba(99, 102, 241, 0.1)",
    border: "1px stroke rgba(99, 102, 241, 0.3)",
    padding: "10px 14px",
    borderRadius: "10px",
    cursor: "pointer",
    fontStyle: "italic",
    transition: "background 0.2s",
  },
  messageRow: {
    display: "flex",
    width: "100%",
  },
  messageBubble: {
    maxWidth: "82%",
    padding: "14px 18px",
    borderRadius: "16px",
    color: "#f8fafc",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
  },
  roleHeader: {
    marginBottom: "8px",
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    opacity: 0.8,
  },
  roleName: {
    fontWeight: "600",
  },
  messageText: {
    fontSize: "14px",
    lineHeight: "1.6",
    whiteSpace: "pre-line",
  },
  evaluationContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  scoreBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    padding: "8px 14px",
    borderRadius: "10px",
    border: "1px solid",
    width: "fit-content",
  },
  scoreNumber: {
    fontSize: "18px",
    fontWeight: "700",
  },
  scoreLabel: {
    fontSize: "12px",
    fontWeight: "500",
    textTransform: "uppercase",
  },
  strengthCard: {
    background: "rgba(16, 185, 129, 0.08)",
    borderLeft: "3px solid #10b981",
    padding: "10px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    color: "#e2e8f0",
  },
  cardHeaderGreen: {
    fontWeight: "600",
    color: "#34d399",
    marginBottom: "4px",
  },
  improvementCard: {
    background: "rgba(245, 158, 11, 0.08)",
    borderLeft: "3px solid #f59e0b",
    padding: "10px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    color: "#e2e8f0",
  },
  cardHeaderYellow: {
    fontWeight: "600",
    color: "#fbbf24",
    marginBottom: "4px",
  },
  questionCard: {
    background: "rgba(99, 102, 241, 0.1)",
    borderLeft: "3px solid #6366f1",
    padding: "12px 14px",
    borderRadius: "6px",
  },
  cardHeaderIndigo: {
    fontWeight: "600",
    color: "#a5b4fc",
    marginBottom: "6px",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  questionText: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#f8fafc",
    lineHeight: "1.5",
  },
  loadingRow: {
    display: "flex",
    justifyContent: "flex-start",
  },
  loadingBubble: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 16px",
    borderRadius: "12px",
    background: "rgba(30, 41, 59, 0.6)",
    fontSize: "13px",
    color: "#94a3b8",
    fontStyle: "italic",
  },
  spinner: {
    width: "12px",
    height: "12px",
    border: "2px solid rgba(255, 255, 255, 0.2)",
    borderTopColor: "#6366f1",
    borderRadius: "50%",
    display: "inline-block",
    animation: "spin 1s linear infinite",
  },
  inputContainer: {
    display: "flex",
    gap: "12px",
  },
  input: {
    flex: 1,
    padding: "14px 18px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
  },
  sendButton: {
    padding: "14px 22px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)",
    color: "#ffffff",
    fontWeight: "600",
    fontSize: "14px",
    boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
    transition: "transform 0.1s ease, opacity 0.2s ease",
  },
};

export default InterviewPage;
