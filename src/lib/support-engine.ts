export function generateEscalationSummary(input: {
  issueCategory: string;
  stepsAttempted: string[];
  userDescription: string;
}) {
  return [
    `Issue category: ${input.issueCategory}`,
    `Steps attempted: ${input.stepsAttempted.join(", ") || "None recorded"}`,
    `User notes: ${input.userDescription || "No additional details"}`,
    `Prototype environment: Mock ERS workspace, no production ERS data, no logs attached`,
    `Ticket status: No real ticket created`,
    `Generated at: ${new Date().toISOString()}`,
  ].join("\n");
}
