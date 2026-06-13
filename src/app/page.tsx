"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AuditEvent, ClaimStatus, ReceiptDraft, UserProfile, Warning } from "@/lib/types";

type BootstrapPayload = {
  user: UserProfile;
  users: UserProfile[];
  claims: ClaimStatus[];
  drafts: ReceiptDraft[];
  audit: AuditEvent[];
  databaseConnected: boolean;
  geminiConfigured: boolean;
  geminiModel: string;
};

type Tone = "neutral" | "ok" | "warn" | "danger" | "blue";

const editableCategories = ["Client Meals", "Transportation", "Accommodation", "General Expense", "Office Supplies", "Other"];

function formatCurrency(amount: string, currency: string) {
  const value = Number(amount || "0");
  return `${currency || "THB"} ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(value: string) {
  if (!value) return "Not set";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Field({ label, children, meta }: { label: string; children: ReactNode; meta?: ReactNode }) {
  return (
    <label className="field">
      <span>
        {label}
        {meta}
      </span>
      {children}
    </label>
  );
}

function confidenceTone(value: string): Tone {
  const confidence = Number(value);
  if (confidence >= 0.8) return "ok";
  if (confidence >= 0.6) return "warn";
  return "danger";
}

function describeEvent(event: AuditEvent) {
  const actor = event.actorName ?? event.actorEmail ?? "Prototype user";
  if (event.eventType === "receipt.field_edited") {
    return `${actor} changed ${String(event.payload.field ?? "a field")}`;
  }
  if (event.eventType === "receipt.saved_to_database") return `${actor} saved receipt record to database`;
  if (event.eventType === "receipt.extracted") return `${actor} extracted receipt data`;
  if (event.eventType === "receipt.uploaded") return `${actor} uploaded receipt`;
  if (event.eventType === "receipt.fallback_used") return `${actor} used fallback review state`;
  return `${actor} ${event.eventType}`;
}

function valueText(value: unknown) {
  if (value === null || value === undefined || value === "") return "empty";
  return String(value);
}

export default function Home() {
  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<ReceiptDraft | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [secondaryTab, setSecondaryTab] = useState<"records" | "history" | "raw" | "future">("records");

  async function refreshBootstrap(preferredRecordId?: string | null) {
    const response = await fetch("/api/bootstrap", { cache: "no-store" });
    const data = (await response.json()) as BootstrapPayload;
    setBootstrap(data);
    const nextRecord = data.drafts.find((item) => item.id === preferredRecordId) ?? data.drafts[0] ?? null;
    setActiveRecord((current) => nextRecord ?? current);
    setSelectedRecordId(nextRecord?.id ?? null);
  }

  useEffect(() => {
    void refreshBootstrap();
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const savedRecords = bootstrap?.drafts ?? [];
  const auditEvents = bootstrap?.audit ?? [];
  const users = bootstrap?.users ?? [];
  const selectedRecord = useMemo(
    () => savedRecords.find((record) => record.id === selectedRecordId) ?? activeRecord,
    [activeRecord, savedRecords, selectedRecordId],
  );

  const summary = useMemo(
    () => [
      { label: "Saved records", value: savedRecords.length },
      { label: "Update events", value: auditEvents.length },
      { label: "Warnings", value: activeRecord?.warnings.length ?? 0 },
    ],
    [activeRecord?.warnings.length, auditEvents.length, savedRecords.length],
  );

  async function login(userId: string) {
    setError("");
    await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setNotice("Prototype session switched.");
    await refreshBootstrap();
  }

  async function logout() {
    setError("");
    await fetch("/api/auth/logout", { method: "POST" });
    setNotice("Prototype session cleared. Default Narin Pilot is available for demo.");
    await refreshBootstrap();
  }

  async function extractReceipt() {
    setError("");
    setNotice("");
    setIsExtracting(true);
    const form = new FormData();
    const file =
      selectedFile ??
      new File(
        ["Siam Client Bistro\nTax Invoice / Receipt\nDate: 2026-06-04\nTotal: THB 1,250.00\nVAT: THB 81.78\nBusiness Dinner"],
        "sample-receipt.jpg",
        { type: "image/jpeg" },
      );
    form.append("file", file);

    try {
      const response = await fetch("/api/receipt/extract", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Extraction failed");
      setActiveRecord(data.draft);
      setSelectedRecordId(data.draft.id);
      setNotice(data.draft.extractionStatus === "fallback" ? "Fallback review state is ready." : "Extraction complete. Review before saving.");
      await refreshBootstrap(data.draft.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Extraction failed");
    } finally {
      setIsExtracting(false);
    }
  }

  function updateRecordField<K extends keyof ReceiptDraft>(key: K, value: ReceiptDraft[K]) {
    setActiveRecord((current) => (current ? { ...current, [key]: value } : current));
  }

  async function saveRecord(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!activeRecord) return;
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const response = await fetch(`/api/receipt/drafts/${activeRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantName: activeRecord.merchantName,
          receiptDate: activeRecord.receiptDate,
          totalAmount: activeRecord.totalAmount,
          currency: activeRecord.currency,
          taxAmount: activeRecord.taxAmount,
          expenseCategory: activeRecord.expenseCategory,
          description: activeRecord.description,
          status: "saved_to_database",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Save failed");
      setActiveRecord(data.draft);
      setSelectedRecordId(data.draft.id);
      setNotice("Saved to database only. No ERS submission was created.");
      setSecondaryTab("records");
      await refreshBootstrap(data.draft.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <p className="eyebrow">ERSSmartBuddy OCR Prototype</p>
          <h1>Receipt OCR to Database Workspace</h1>
        </div>
        <div className="topbar-actions">
          <Badge tone={bootstrap?.databaseConnected ? "ok" : "warn"}>{bootstrap?.databaseConnected ? "Neon connected" : "Demo fallback data"}</Badge>
          <Badge tone={bootstrap?.geminiConfigured ? "ok" : "warn"}>{bootstrap?.geminiConfigured ? bootstrap.geminiModel : "Gemini key missing"}</Badge>
          <Badge tone="blue">Saved to database only</Badge>
          <Badge>No ERS submission</Badge>
        </div>
      </header>

      <section className="user-strip">
        <div className="user-card">
          <div className="avatar">NP</div>
          <div>
            <strong>{bootstrap?.user.name ?? "Narin Pilot"}</strong>
            <span>{bootstrap?.user.email ?? "pilot.employee@example.com"}</span>
            <small>{bootstrap?.user.department ?? "Sales Operations"} / Approver: {bootstrap?.user.approverName ?? "Mali Approver"}</small>
          </div>
        </div>
        <div className="user-actions">
          <select value={bootstrap?.user.id ?? ""} onChange={(event) => login(event.target.value)} aria-label="Switch prototype user">
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.name} - {user.email}</option>
            ))}
          </select>
          <button type="button" onClick={logout}>Clear session</button>
        </div>
      </section>

      <section className="stepper" aria-label="OCR workflow steps">
        {["Upload", "Extract", "Review", "Save to database"].map((step, index) => (
          <div className="step" key={step}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </div>
        ))}
      </section>

      {(error || notice) && (
        <section className="feedback-row">
          {error && <p className="feedback feedback-error">{error}</p>}
          {notice && <p className="feedback feedback-ok">{notice}</p>}
        </section>
      )}

      <section className="summary-grid">
        {summary.map((card) => (
          <div className="metric" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </section>

      <section className="ocr-grid">
        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Upload</p>
              <h2>Receipt or tax invoice</h2>
            </div>
            <Badge tone="blue">JPG PNG WEBP PDF</Badge>
          </div>
          <div className="upload-box">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            />
            <div>
              <strong>{selectedFile ? selectedFile.name : "No file selected"}</strong>
              <p>{selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)}MB / ${selectedFile.type}` : "Use a receipt image/PDF or run the fallback sample for demo."}</p>
            </div>
            <button className="primary" type="button" onClick={extractReceipt} disabled={isExtracting}>
              {isExtracting ? "Extracting..." : selectedFile ? "Extract data" : "Try sample extraction"}
            </button>
          </div>
          <div className="preview-box">
            {previewUrl && selectedFile?.type.startsWith("image/") && <img src={previewUrl} alt="Receipt preview" />}
            {previewUrl && selectedFile?.type === "application/pdf" && <iframe src={previewUrl} title="PDF preview" />}
            {!previewUrl && <p className="muted">Receipt preview appears here. Binary files are not stored in Neon.</p>}
          </div>
        </section>

        <section className="panel review-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Review</p>
              <h2>Extracted receipt fields</h2>
            </div>
            {activeRecord && <Badge tone={confidenceTone(activeRecord.ocrConfidence)}>{Math.round(Number(activeRecord.ocrConfidence) * 100)}% confidence</Badge>}
          </div>

          {!activeRecord && <p className="empty-state">Upload a receipt to create an editable receipt record preview.</p>}
          {activeRecord && (
            <form className="record-form" onSubmit={saveRecord}>
              <Field label="Merchant" meta={<Badge tone="neutral">{activeRecord.fieldConfidence.merchantName ? `${Math.round(activeRecord.fieldConfidence.merchantName * 100)}%` : "review"}</Badge>}>
                <input value={activeRecord.merchantName} onChange={(event) => updateRecordField("merchantName", event.target.value)} />
              </Field>
              <div className="form-grid">
                <Field label="Receipt date">
                  <input type="date" value={activeRecord.receiptDate} onChange={(event) => updateRecordField("receiptDate", event.target.value)} />
                </Field>
                <Field label="Total amount">
                  <input inputMode="decimal" value={activeRecord.totalAmount} onChange={(event) => updateRecordField("totalAmount", event.target.value)} />
                </Field>
                <Field label="Currency">
                  <input value={activeRecord.currency} onChange={(event) => updateRecordField("currency", event.target.value.toUpperCase())} />
                </Field>
                <Field label="VAT / Tax">
                  <input inputMode="decimal" value={activeRecord.taxAmount ?? ""} onChange={(event) => updateRecordField("taxAmount", event.target.value)} />
                </Field>
              </div>
              <Field label="Category">
                <select value={activeRecord.expenseCategory} onChange={(event) => updateRecordField("expenseCategory", event.target.value)}>
                  {editableCategories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </Field>
              <Field label="Description">
                <textarea value={activeRecord.description ?? ""} onChange={(event) => updateRecordField("description", event.target.value)} placeholder="Optional business context" />
              </Field>
              <button className="primary save-button" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save to database"}
              </button>
            </form>
          )}
        </section>

        <aside className="panel insight-panel">
          <div className="panel-heading compact">
            <div>
              <p className="eyebrow">Quality</p>
              <h2>Review signals</h2>
            </div>
          </div>
          {!activeRecord && <p className="muted">Warnings and extraction metadata appear after upload.</p>}
          {activeRecord && (
            <div className="signal-stack">
              <div className="signal-card">
                <span>Status</span>
                <Badge tone={activeRecord.extractionStatus === "success" ? "ok" : activeRecord.extractionStatus === "fallback" ? "warn" : "blue"}>{activeRecord.extractionStatus}</Badge>
              </div>
              <div className="signal-card">
                <span>Model</span>
                <strong>{activeRecord.extractionModel ?? "manual/fallback"}</strong>
              </div>
              <div className="signal-card">
                <span>Document</span>
                <strong>{activeRecord.documentType ?? "receipt"}</strong>
              </div>
              <div className="signal-card">
                <span>Original amount</span>
                <strong>{formatCurrency(activeRecord.extractedTotalAmount, activeRecord.currency)}</strong>
              </div>
              <div>
                <h3>Missing fields</h3>
                <div className="chip-list">
                  {activeRecord.missingFields.length === 0 && <Badge tone="ok">None</Badge>}
                  {activeRecord.missingFields.map((field) => <Badge tone="danger" key={field}>{field}</Badge>)}
                </div>
              </div>
              <div>
                <h3>Warnings</h3>
                <div className="warning-list">
                  {activeRecord.warnings.length === 0 && <Badge tone="ok">No warnings</Badge>}
                  {activeRecord.warnings.map((warning: Warning) => (
                    <Badge key={warning.code} tone={warning.severity === "critical" ? "danger" : "warn"}>{warning.label}</Badge>
                  ))}
                </div>
              </div>
              <p className="notice-box">This prototype saves receipt records to ERSSmartBuddy/Neon only. It never submits to production ERS.</p>
            </div>
          )}
        </aside>
      </section>

      <section className="panel data-panel">
        <div className="tabs" role="tablist" aria-label="Receipt data sections">
          <button className={secondaryTab === "records" ? "active" : ""} type="button" onClick={() => setSecondaryTab("records")}>Saved Receipt Records</button>
          <button className={secondaryTab === "history" ? "active" : ""} type="button" onClick={() => setSecondaryTab("history")}>Update History</button>
          <button className={secondaryTab === "raw" ? "active" : ""} type="button" onClick={() => setSecondaryTab("raw")}>Raw Extracted Text</button>
          <button className={secondaryTab === "future" ? "active" : ""} type="button" onClick={() => setSecondaryTab("future")}>Future placeholders</button>
        </div>

        {secondaryTab === "records" && (
          <div className="records-layout">
            <div className="record-list">
              {savedRecords.length === 0 && <p className="empty-state">No saved receipt records yet.</p>}
              {savedRecords.map((record) => (
                <button className={`record-row ${selectedRecordId === record.id ? "selected" : ""}`} key={record.id} type="button" onClick={() => { setSelectedRecordId(record.id); setActiveRecord(record); }}>
                  <span>
                    <strong>{record.merchantName}</strong>
                    <small>{formatDate(record.receiptDate)} / {record.expenseCategory}</small>
                  </span>
                  <span>{formatCurrency(record.totalAmount, record.currency)}</span>
                  <Badge tone={record.warnings.length > 0 ? "warn" : "ok"}>{record.warnings.length} warnings</Badge>
                </button>
              ))}
            </div>
            {selectedRecord && (
              <div className="record-detail">
                <h3>Receipt Record Detail</h3>
                <dl>
                  <div><dt>Merchant</dt><dd>{selectedRecord.merchantName}</dd></div>
                  <div><dt>Date</dt><dd>{formatDate(selectedRecord.receiptDate)}</dd></div>
                  <div><dt>Latest amount</dt><dd>{formatCurrency(selectedRecord.totalAmount, selectedRecord.currency)}</dd></div>
                  <div><dt>Original extracted amount</dt><dd>{formatCurrency(selectedRecord.extractedTotalAmount, selectedRecord.currency)}</dd></div>
                  <div><dt>Saved by</dt><dd>{bootstrap?.user.name ?? "Narin Pilot"}</dd></div>
                  <div><dt>Updated</dt><dd>{new Date(selectedRecord.updatedAt).toLocaleString()}</dd></div>
                </dl>
              </div>
            )}
          </div>
        )}

        {secondaryTab === "history" && (
          <div className="timeline">
            {auditEvents.length === 0 && <p className="empty-state">No updates yet.</p>}
            {auditEvents.map((event) => (
              <article className="timeline-event" key={event.id}>
                <div>
                  <strong>{describeEvent(event)}</strong>
                  <span>{new Date(event.createdAt).toLocaleString()}</span>
                </div>
                {event.eventType === "receipt.field_edited" && (
                  <p>{valueText(event.payload.oldValue)} {"->"} {valueText(event.payload.newValue)}</p>
                )}
                {event.eventType === "receipt.saved_to_database" && Array.isArray(event.payload.changedFields) && (
                  <p>{event.payload.changedFields.length} field changes saved. No ERS submission.</p>
                )}
              </article>
            ))}
          </div>
        )}

        {secondaryTab === "raw" && (
          <pre className="raw-text">{selectedRecord?.extractedText || "No raw extracted text yet."}</pre>
        )}

        {secondaryTab === "future" && (
          <div className="future-grid">
            <div>
              <h3>Policy Q&A</h3>
              <p>Placeholder only. OCR Phase 0 does not depend on policy answers.</p>
            </div>
            <div>
              <h3>Claim status</h3>
              <p>{bootstrap?.claims.length ?? 0} seeded mock claims remain available for later phases.</p>
            </div>
            <div>
              <h3>Troubleshooting</h3>
              <p>No real IT ticket is created in this prototype scope.</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
