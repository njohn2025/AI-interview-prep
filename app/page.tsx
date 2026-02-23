export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">AI Interview Prep</h1>
      <p className="mt-2 text-gray-600">
        Generate interview questions, answer them, and get rubric-based feedback.
      </p>

      <div className="mt-6 rounded-xl border p-4">
        <p className="font-medium">Roadmap (MVP):</p>
        <ul className="mt-2 list-disc pl-6 text-gray-700">
          <li>Generate a question (Behavioral/Coding)</li>
          <li>Submit an answer</li>
          <li>Get scored feedback + improved answer</li>
          <li>Save attempts + view history</li>
        </ul>
      </div>
    </main>
  );
}