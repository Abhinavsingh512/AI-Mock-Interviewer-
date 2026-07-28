import { setLastQuestion, getLastQuestion } from "../models/interviewStore";

export interface EvaluationData {
  score?: number;
  strength?: string;
  improvement?: string;
  question?: string;
}

export interface AgentResponse {
  text: string;
  evaluation?: EvaluationData;
}

export class AgentModel {
  async getResponse(input: string, isAnswer: boolean = false): Promise<AgentResponse> {
    try {
      const body = isAnswer
        ? {
            type: "answer",
            text: input,
            question: getLastQuestion(),
          }
        : {
            type: "intro",
            text: input,
          };

      const response = await fetch("http://localhost:3000/interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.error) {
        return { text: `Server error: ${data.error}` };
      }

      if (!isAnswer) {
        const questionText = data.question || "Tell me about yourself in more detail.";
        setLastQuestion(questionText);
        return { text: questionText };
      } else {
        const nextQuestion = data.question || "Tell me more about your technical experience.";
        setLastQuestion(nextQuestion);
        
        const strength = data.strength ? `Strength: ${data.strength}` : "";
        const improvement = data.improvement ? `Improvement: ${data.improvement}` : "";
        const feedback = [strength, improvement].filter(Boolean).join("\n");
        const fullText = `${feedback}\n\nNext Question:\n${nextQuestion}`;

        return {
          text: fullText,
          evaluation: {
            score: typeof data.score === "number" ? data.score : 0,
            strength: data.strength || "",
            improvement: data.improvement || "",
            question: nextQuestion
          }
        };
      }
    } catch (error) {
      console.error("AgentModel fetch error:", error);
      return { text: "Server error: Unable to connect to interview service." };
    }
  }
}
