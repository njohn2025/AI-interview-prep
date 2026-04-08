import { NextResponse } from "next/server";
import type { Mode, QuestionResponse } from "@/types/interview";

export async function POST(req: Request) {
  const body = (await req.json()) as { mode?: Mode };
  const mode = body.mode;

  if (!mode) {
    return NextResponse.json({ error: "Missing mode" }, { status: 400 });
  }

  let data: QuestionResponse;

  if (mode === "behavioral") {
    data = {
      question:
        "Tell me about a time you had a conflict on a team. How did you handle it?",
      hints: [
        "Use STAR",
        "Be specific about your actions",
        "End with results + what you learned",
      ],
      rubric: [
        {
          category: "Situation/Task",
          maxScore: 2,
          whatGoodLooksLike: "Clear context + goal",
        },
        {
          category: "Actions",
          maxScore: 4,
          whatGoodLooksLike: "Specific steps you took",
        },
        {
          category: "Results",
          maxScore: 2,
          whatGoodLooksLike: "Outcome and impact",
        },
        {
          category: "Reflection",
          maxScore: 2,
          whatGoodLooksLike: "What you learned / would improve",
        },
      ],
    };
  } else {
    data = {
      question:
        "Coding: Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nnums = [2,7,11,15], target = 9 -> [0,1]\n\nConstraints:\n- 2 <= nums.length <= 10^4\n- -10^9 <= nums[i] <= 10^9\n- Exactly one solution exists",
      hints: [
        "Aim for O(n) using a hash map",
        "Think about what to store while scanning left to right",
      ],
      rubric: [
        {
          category: "Correctness",
          maxScore: 4,
          whatGoodLooksLike: "Returns correct indices for all valid inputs",
        },
        {
          category: "Complexity",
          maxScore: 2,
          whatGoodLooksLike: "O(n) time, reasonable space",
        },
        {
          category: "Edge cases",
          maxScore: 2,
          whatGoodLooksLike: "Handles negatives, duplicates, etc.",
        },
        {
          category: "Explanation",
          maxScore: 2,
          whatGoodLooksLike: "Explains approach clearly",
        },
      ],
    };
  }

  return NextResponse.json(data);
}