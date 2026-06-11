import { listPolicySnippets, savePolicyQuestion } from "./prototype-store";
import type { PolicySnippet } from "./types";

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreSnippet(question: string, snippet: PolicySnippet) {
  const haystack = tokenize(`${snippet.topic} ${snippet.content}`);
  const needles = tokenize(question);
  return needles.reduce((score, token) => score + (haystack.some((term) => term.includes(token) || token.includes(term)) ? 1 : 0), 0);
}

export async function answerPolicyQuestion(userId: string, question: string) {
  const snippets = await listPolicySnippets();
  const ranked = snippets
    .map((snippet) => ({ snippet, score: scoreSnippet(question, snippet) }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best || best.score === 0) {
    const answer =
      "I cannot determine this from the prototype sample policy content. Please contact Accounting for a policy decision. Final approval depends on approver and Finance review.";
    await savePolicyQuestion({ userId, question, answer, citations: [], answeredFromPolicy: false });
    return { answer, citations: [], answeredFromPolicy: false };
  }

  const citation = {
    policyName: best.snippet.policyName,
    section: best.snippet.section,
    language: best.snippet.language,
  };
  const answer = `${best.snippet.content} Final approval depends on approver and Finance review.`;
  await savePolicyQuestion({ userId, question, answer, citations: [citation], answeredFromPolicy: true });
  return { answer, citations: [citation], answeredFromPolicy: true };
}
