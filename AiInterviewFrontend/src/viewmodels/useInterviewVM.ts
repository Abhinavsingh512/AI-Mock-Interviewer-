import { useState, useMemo } from "react";
import { AgentModel, type EvaluationData } from "../models/AgentModel";
import { resetLastQuestion } from "../models/interviewStore";

export interface ChatMessage {
  role: "user" | "ai";
  text: string;
  evaluation?: EvaluationData;
}

export const useInterviewVM = () => {
  const agent = useMemo(() => new AgentModel(), []);

  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const askQuestion = async () => {
    if (!question.trim() || loading) return;

    const userMessage: ChatMessage = { role: "user", text: question };
    setChat((prev) => [...prev, userMessage]);

    setLoading(true);
    setQuestion("");

    let res;

    if (!hasStarted) {
      res = await agent.getResponse(userMessage.text, false);
      setHasStarted(true);
    } else {
      res = await agent.getResponse(userMessage.text, true);
    }

    const aiMessage: ChatMessage = { 
      role: "ai", 
      text: res.text,
      evaluation: res.evaluation
    };
    
    setChat((prev) => [...prev, aiMessage]);
    setLoading(false);
  };

  const restartInterview = () => {
    resetLastQuestion();
    setChat([]);
    setQuestion("");
    setHasStarted(false);
    setLoading(false);
  };

  return {
    question,
    setQuestion,
    chat,
    loading,
    hasStarted,
    askQuestion,
    restartInterview
  };
};