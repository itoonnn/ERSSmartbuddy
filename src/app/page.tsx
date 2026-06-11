"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { AuditEvent, ClaimStatus, ReceiptDraft, UserProfile, Warning } from "@/lib/types";
import { TROUBLESHOOTING_STEPS } from "@/lib/demo-data";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  title?: string;
  text: string;
  data?: unknown;
};

type BootstrapPayload = {
  user: UserProfile;
  claims: ClaimStatus[];
  drafts: ReceiptDraft[];
  audit: AuditEvent[];
  databaseConnected: boolean;
};

const quickActions = [
  "Upload receipt",
  "Can I reimburse client dinner?",
  "Check claim CLM-1024",
  "I cannot upload receipt",
];

const issueCategories = Object.keys(TROUBLESHOOTING_STEPS);

function formatCurrency(amount: string, currency: string) {
  return `${currency} ${Number(amount || "0").toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "danger" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export default function Home() {
  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      title: "ERSSmartBuddy",
      text: "Hi, I can help with receipt drafts, sample policy answers, seeded claim status, and troubleshooting. Prototype actions are mock-only unless marked as draft save.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [draft, setDraft] = useState<ReceiptDraft | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [claimLookup, setClaimLookup] = useState("CLM-1024");
  const [resendMessage, setResendMessage] = useState("");
  const [issueCategory, setIssueCategory] = useState(issueCategories[0]);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [userDescription, setUserDescription] = useState("");
  const [escalationSummary, setEscalationSummary] = useState("");

  async function refreshBootstrap() {
    const response = await fetch("/api/bootstrap", { cache: "no-store" });
    const data = (await response.json()) as BootstrapPayload;
    setBootstrap(data);
    setDraft(data.drafts[0] ?? null);
  }

  useEffect(() => {
    void refreshBootstrap();
  }, []);

  const recentClaims = bootstrap?.claims ?? [];
  const auditEvents = bootstrap?.audit ?? [];
  const activeSteps = TROUBLESHOOTING_STEPS[issueCategory] ?? [];

  const summaryCards = useMemo(
    () => [
      { label: "Open Drafts", value: bootstrap?.drafts.length ?? 0 },
      { label: "Mock Claims", value: recentClaims.length },
      { label: "Audit Events", value: auditEvents.length },
    ],
    [auditEvents.length, bootstrap?.drafts.length, recentClaims.length],
  );

  async function sendChat(message: string) {
    const trimmed = message.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", text: trimmed };
    setMessages((items) => [...items, userMessage]);
    setChatInput("");

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: trimmed }),
    });
    const data = await response.json();
    setMessages((items) => [
      ...items,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        title: data.title,
        text: data.message,
        data: data.data,
      },
    ]);
  }

  async function onChatSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendChat(chatInput);
  }

  async function extractReceipt() {
    setIsExtracting(true);
    const form = new FormData();
    const file =
      selectedFile ??
      new File(
        [
          "Siam Client Bistro\nTax Invoice / Receipt\nDate: 2026-06-04\nTotal: THB 1,250.00\nVAT: THB 81.78\nBusiness Dinner",
        ],
        "sample-receipt.txt",
        { type: "text/plain" },
      );
    form.append("file", file);

    const response = await fetch("/api/receipt/extract", { method: "POST", body: form });
    const data = await response.json();
    setDraft(data.draft);
    setIsExtracting(false);
    await refreshBootstrap();
  }

  function updateDraftField<K extends keyof ReceiptDraft>(key: K, value: ReceiptDraft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  async function saveDraft() {
    if (!draft) return;
    setIsSavingDraft(true);
    const response = await fetch(`/api/receipt/drafts/${draft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        merchantName: draft.merchantName,
        receiptDate: draft.receiptDate,
        totalAmount: draft.totalAmount,
        currency: draft.currency,
        taxAmount: draft.taxAmount,
        expenseCategory: draft.expenseCategory,
        status: "draft_saved",
      }),
    });
    const data = await response.json();
    setDraft(data.draft);
    setIsSavingDraft(false);
    await refreshBootstrap();
  }

  async function checkClaim() {
    const response = await fetch(`/api/claims/${claimLookup}`);
    const data = await response.json();
    setMessages((items) => [
      ...items,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        title: data.claim ? "Mock claim status" : "Claim not found",
        text: data.claim
          ? `${data.claim.claimId}: ${data.claim.status}. Pending action: ${data.claim.pendingAction ?? "None"}`
          : data.error,
        data: data.claim,
      },
    ]);
  }

  async function resendClaim() {
    const response = await fetch(`/api/claims/${claimLookup}/resend`, { method: "POST" });
    const data = await response.json();
    setResendMessage(data.message ?? data.error);
  }

  async function generateSupportSummary() {
    const response = await fetch("/api/support/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueCategory, stepsAttempted: checkedSteps, userDescription }),
    });
    const data = await response.json();
    setEscalationSummary(data.escalationSummary);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Mock Expense Reimbursement System</p>
          <h1>ERSSmartBuddy Prototype</h1>
        </div>
        <div className="status-row">
          <Badge tone={bootstrap?.databaseConnected ? "ok" : "warn"}>
            {bootstrap?.databaseConnected ? "Neon connected" : "Demo fallback data"}
          </Badge>
          <Badge>Mock only</Badge>
          <Badge>No real submission</Badge>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar">
          <div className="profile">
            <div className="avatar">NP</div>
            <div>
              <strong>{bootstrap?.user.name ?? "Narin Pilot"}</strong>
              <span>{bootstrap?.user.department ?? "Sales Operations"}</span>
              <small>Approver: {bootstrap?.user.approverName ?? "Mali Approver"}</small>
            </div>
          </div>

          <nav className="nav-list" aria-label="Prototype sections">
            <a href="#receipt">Receipt Draft</a>
            <a href="#policy">Assistant Chat</a>
            <a href="#claims">Claim Status</a>
            <a href="#support">Troubleshooting</a>
            <a href="#audit">Audit Log</a>
          </nav>
        </aside>

        <section className="content">
          <div className="summary-grid">
            {summaryCards.map((card) => (
              <div className="metric" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
              </div>
            ))}
          </div>

          <section className="panel" id="receipt">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Receipt-to-draft</p>
                <h2>Upload and extract receipt data</h2>
              </div>
              <Badge tone="warn">Draft only</Badge>
            </div>

            <div className="receipt-layout">
              <div className="upload-box">
                <input
                  type="file"
                  accept="image/png,image/jpeg,application/pdf,text/plain"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                />
                <p>{selectedFile ? selectedFile.name : "Choose JPG, PNG, text-based PDF, or run sample fallback."}</p>
                <button className="primary" onClick={extractReceipt} disabled={isExtracting}>
                  {isExtracting ? "Extracting..." : "Extract receipt"}
                </button>
              </div>

              {draft && (
                <div className="draft-form">
                  <div className="form-row">
                    <label>Merchant</label>
                    <input value={draft.merchantName} onChange={(event) => updateDraftField("merchantName", event.target.value)} />
                  </div>
                  <div className="form-grid">
                    <label>
                      Receipt date
                      <input value={draft.receiptDate} type="date" onChange={(event) => updateDraftField("receiptDate", event.target.value)} />
                    </label>
                    <label>
                      Amount
                      <input value={draft.totalAmount} onChange={(event) => updateDraftField("totalAmount", event.target.value)} />
                    </label>
                    <label>
                      Currency
                      <input value={draft.currency} onChange={(event) => updateDraftField("currency", event.target.value)} />
                    </label>
                    <label>
                      Tax/VAT
                      <input value={draft.taxAmount ?? ""} onChange={(event) => updateDraftField("taxAmount", event.target.value)} />
                    </label>
                  </div>
                  <label>
                    Category
                    <input value={draft.expenseCategory} onChange={(event) => updateDraftField("expenseCategory", event.target.value)} />
                  </label>
                  <div className="warning-list">
                    <Badge tone={Number(draft.ocrConfidence) >= 0.8 ? "ok" : "warn"}>
                      OCR confidence {(Number(draft.ocrConfidence) * 100).toFixed(0)}%
                    </Badge>
                    {draft.warnings.map((warning: Warning) => (
                      <Badge key={warning.code} tone={warning.severity === "critical" ? "danger" : "warn"}>
                        {warning.label}
                      </Badge>
                    ))}
                  </div>
                  <button className="primary" onClick={saveDraft} disabled={isSavingDraft}>
                    {isSavingDraft ? "Saving..." : "Save ERSSmartBuddy draft"}
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="panel" id="claims">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Mock claim status</p>
                <h2>Seeded claim lookup</h2>
              </div>
              <Badge>Mock resend</Badge>
            </div>
            <div className="claim-row">
              <input value={claimLookup} onChange={(event) => setClaimLookup(event.target.value.toUpperCase())} />
              <button onClick={checkClaim}>Check status</button>
              <button onClick={resendClaim}>Mock resend</button>
            </div>
            {resendMessage && <p className="notice">{resendMessage}</p>}
            <div className="claim-list">
              {recentClaims.map((claim) => (
                <div className="claim-card" key={claim.claimId}>
                  <strong>{claim.claimId}</strong>
                  <span>{claim.status}</span>
                  <small>{claim.currentApprover}</small>
                  <small>{claim.lastActionDate}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="panel" id="support">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Troubleshooting</p>
                <h2>Guided escalation summary</h2>
              </div>
              <Badge tone="warn">No ticket created</Badge>
            </div>
            <select
              value={issueCategory}
              onChange={(event) => {
                setIssueCategory(event.target.value);
                setCheckedSteps([]);
              }}
            >
              {issueCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            <div className="checklist">
              {activeSteps.map((step) => (
                <label key={step}>
                  <input
                    type="checkbox"
                    checked={checkedSteps.includes(step)}
                    onChange={(event) =>
                      setCheckedSteps((items) =>
                        event.target.checked ? [...items, step] : items.filter((item) => item !== step),
                      )
                    }
                  />
                  {step}
                </label>
              ))}
            </div>
            <textarea
              value={userDescription}
              onChange={(event) => setUserDescription(event.target.value)}
              placeholder="Describe what the user saw..."
            />
            <button className="primary" onClick={generateSupportSummary}>
              Generate escalation summary
            </button>
            {escalationSummary && (
              <div className="summary-box">
                <pre>{escalationSummary}</pre>
                <button onClick={() => navigator.clipboard.writeText(escalationSummary)}>Copy summary</button>
              </div>
            )}
          </section>

          <section className="panel" id="audit">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Audit preview</p>
                <h2>Prototype action log</h2>
              </div>
            </div>
            <div className="audit-list">
              {auditEvents.length === 0 && <p className="muted">No audit events yet. Extract or save a draft to populate this log.</p>}
              {auditEvents.map((event) => (
                <div className="audit-event" key={event.id}>
                  <strong>{event.eventType}</strong>
                  <span>{new Date(event.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        </section>

        <aside className="assistant" id="policy">
          <div className="assistant-header">
            <div>
              <p className="eyebrow">Embedded assistant</p>
              <h2>ERSSmartBuddy</h2>
            </div>
            <Badge tone="ok">Rule-based</Badge>
          </div>
          <div className="quick-actions">
            {quickActions.map((action) => (
              <button key={action} onClick={() => sendChat(action)}>
                {action}
              </button>
            ))}
          </div>
          <div className="messages" aria-live="polite">
            {messages.map((message) => (
              <div className={`message ${message.role}`} key={message.id}>
                {message.title && <strong>{message.title}</strong>}
                <p>{message.text}</p>
                {Boolean(message.data) && message.title === "Policy answer" && (
                  <pre>{JSON.stringify(message.data, null, 2)}</pre>
                )}
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={onChatSubmit}>
            <input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask policy, claim status, or troubleshooting..." />
            <button type="submit">Send</button>
          </form>
        </aside>
      </section>
    </main>
  );
}
