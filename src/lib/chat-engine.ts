import { TROUBLESHOOTING_STEPS } from "./demo-data";
import { answerPolicyQuestion } from "./policy-engine";
import { getClaimStatus, getPilotUser } from "./prototype-store";

function findClaimId(text: string) {
  return text.match(/CLM-\d{4}/i)?.[0]?.toUpperCase() ?? null;
}

export async function routeChatMessage(message: string) {
  const user = await getPilotUser();
  const normalized = message.toLowerCase();

  if (/upload|receipt|ocr|ใบเสร็จ|ใบกำกับ/.test(normalized) && !/policy|can i|เบิก/.test(normalized)) {
    return {
      type: "receipt",
      title: "Receipt upload",
      message: "Use the receipt panel to upload JPG, PNG, or text-based PDF. This prototype saves a draft only and never submits to ERS.",
    };
  }

  const claimId = findClaimId(message);
  if (claimId || /claim|status|สถานะ|รายการเบิก/.test(normalized)) {
    const claim = await getClaimStatus(claimId ?? "CLM-1024");
    return {
      type: "claim",
      title: "Mock claim status",
      message: claim ? `${claim.claimId} is ${claim.status}. Current approver: ${claim.currentApprover}.` : "No permitted seeded claim was found.",
      data: claim,
    };
  }

  if (/trouble|error|issue|login|cache|slow|timeout|file size|ปัญหา|เข้าไม่ได้|อัปโหลดไม่ได้/.test(normalized)) {
    return {
      type: "support",
      title: "Troubleshooting",
      message: "Choose an issue category and complete the checklist before generating an escalation summary. No real ticket is created.",
      data: TROUBLESHOOTING_STEPS,
    };
  }

  if (/submit|create ticket|ส่งจริง|สร้าง ticket/.test(normalized)) {
    return {
      type: "guardrail",
      title: "No real action",
      message: "This prototype can save drafts and summaries only. It cannot submit claims, send real notifications, or create real IT tickets.",
    };
  }

  if (/policy|reimburse|hotel|taxi|meal|dinner|เบิก|นโยบาย|โรงแรม|แท็กซี่|อาหาร/.test(normalized)) {
    const result = await answerPolicyQuestion(user.id, message);
    return {
      type: "policy",
      title: result.answeredFromPolicy ? "Policy answer" : "Unsupported policy question",
      message: result.answer,
      data: { citations: result.citations, answeredFromPolicy: result.answeredFromPolicy },
    };
  }

  return {
    type: "fallback",
    title: "Prototype fallback",
    message:
      "I can help with receipt upload, sample policy questions, seeded claim status, and troubleshooting. I cannot answer outside the prototype scope.",
  };
}
