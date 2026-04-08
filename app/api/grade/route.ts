import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import type { GradeResponse, Mode, RubricItem } from "@/types/interview";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    mode?: Mode;
    question?: string;
    answer?: string;
    rubric?: RubricItem[];
  };

  const { mode, question, answer, rubric } = body;

  if (!mode || !question || !answer || !rubric) {
    return NextResponse.json(
      { error: "Missing mode, question, answer, or rubric" },
      { status: 400 }
    );
  }

  // JSON Schema that matches your GradeResponse type
  const gradeSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
      overallScore: { type: "number", minimum: 0, maximum: 10 },
      scoreBreakdown: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            category: { type: "string" },
            score: { type: "number" },
            note: { type: "string" },
          },
          required: ["category", "score", "note"],
        },
      },
      strengths: { type: "array", items: { type: "string" } },
      gaps: { type: "array", items: { type: "string" } },
      betterAnswer: { type: "string" },
      nextSteps: { type: "array", items: { type: "string" } },
    },
    required: [
      "overallScore",
      "scoreBreakdown",
      "strengths",
      "gaps",
      "betterAnswer",
      "nextSteps",
    ],
  } as const;

  const system = `
You are an interview coach. Grade the candidate's answer using the provided rubric.
- Be fair, specific, and actionable.
- overallScore must be 0..10.
- scoreBreakdown must include one item per rubric category (same category names).
- betterAnswer should be a rewritten, improved version of the candidate's answer (keep it realistic).
Return ONLY valid JSON that matches the schema.
`.trim();

  const user = `
MODE: ${mode}

QUESTION:
${question}

RUBRIC (categories + max points + what good looks like):
${rubric
  .map((r) => `- ${r.category} (max ${r.maxScore}): ${r.whatGoodLooksLike}`)
  .join("\n")}

CANDIDATE ANSWER:
${answer}
`.trim();

  try {
    const response = await openai.responses.create({
      model: "gpt-4o-2024-08-06",
      input: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "grade_response",
          strict: true,
          schema: gradeSchema,
        },
      },
      max_output_tokens: 700,
    });

    // The JS SDK provides aggregated text output in response.output_text
    const raw = response.output_text;
    const parsed = JSON.parse(raw) as GradeResponse;

    return NextResponse.json(parsed);
  } catch (err: any) {
  const message = err?.message ?? "AI grading failed";

  // Handle quota/billing errors nicely
  if (message.includes("quota")) {
    return NextResponse.json(
      {
        error:
          "OpenAI quota exceeded. Check billing or usage limits in your OpenAI dashboard.",
      },
      { status: 500 }
    );
  }

  // Handle generic errors
  return NextResponse.json(
    { error: message },
    { status: 500 }
  );
}
}