export type Mode = "behavioral" | "coding";

export type RubricItem = {
  category: string;
  maxScore: number;
  whatGoodLooksLike: string;
};

export type QuestionResponse = {
  question: string;
  hints: string[];
  rubric: RubricItem[];
};

export type GradeResponse = {
  overallScore: number; // 0..10
  scoreBreakdown: { category: string; score: number; note: string }[];
  strengths: string[];
  gaps: string[];
  betterAnswer: string;
  nextSteps: string[];
};