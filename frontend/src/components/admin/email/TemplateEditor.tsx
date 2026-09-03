"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Send,
  Power,
  Code2,
  Eye,
  Braces,
  Info,
  Loader2,
  Check,
} from "lucide-react";
import type { TemplateCategory, TemplateVariable } from "@/lib/email/registry";

interface Definition {
  key: string;
  name: string;
  description: string;
  category: TemplateCategory;
  trigger: string;
  audience: string;
  callSites: string[];
  i18nNote: string | null;
  variables: TemplateVariable[];
  defaultSubject: string;
  defaultHtml: string;
  sampleData: Record<string, unknown>;
}

interface Initial {
  subject: string;
  html: string;
  enabled: boolean;
  customized: boolean;
  updatedAt: string | null;
}

interface Props {
  definition: Definition;
  initial: Initial;
}

const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  customer: "Customer",
  auth: "Auth",
  admin: "Admin",
};

const CATEGORY_TINT: Record<TemplateCategory, string> = {
  customer: "text-[#7AB3FF] border-[#1A2A4A] bg-[#0A1426]",
  auth: "text-[#A89AFF] border-[#251D4A] bg-[#0F0A26]",
  admin: "text-[#F2C36B] border-[#3A2D11] bg-[#1A1408]",
};

export function TemplateEditor({ definition, initial }: Props) {
  const router = useRouter();
  const [subject, setSubject] = useState(initial.subject);
  const [html, setHtml] = useState(initial.html);
  const [enabled, setEnabled] = useState(initial.enabled);
  const [sampleJson, setSampleJson] = useState(() =>
    JSON.stringify(definition.sampleData, null, 2),
  );
  const [activePreviewTab, setActivePreviewTab] = useState<"preview" | "sample">("preview");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [savedFlag, setSavedFlag] = useState(initial.customized);

  const htmlRef = useRef<HTMLTextAreaElement | null>(null);

  const dirty =
    subject !== initial.subject ||
    html !== initial.html ||
    enabled !== initial.enabled;

  const [sampleData, sampleParseError] = useMemo<[
    Record<string, unknown> | null,
    string | null,
  ]>(() => {
    try {
      const parsed = JSON.parse(sampleJson);
      if (parsed && typeof parsed === "object") {
        return [parsed as Record<string, unknown>, null];
      }
      throw new Error("Sample data must be an object");
    } catch (err) {
      return [null, err instanceof Error ? err.message : "Invalid JSON"];
    }
  }, [sampleJson]);

  // ── Live preview (debounced) ────────────────────────────────────────────
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    if (!sampleData) return;
    const handle = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const res = await fetch(`/api/admin/email/templates/${definition.key}/preview`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, html, data: sampleData }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Preview failed");
        setPreview(data);
        setPreviewError(null);
      } catch (err) {
        setPreviewError(err instanceof Error ? err.message : "Preview failed");
      } finally {
        setPreviewLoading(false);
      }
    }, 400);
    return () => clearTimeout(handle);
  }, [subject, html, sampleData, definition.key]);

  // ── Toast auto-dismiss ──────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // ── Actions ─────────────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/email/templates/${definition.key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, html, enabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setToast({ kind: "ok", text: "Template saved. Future sends will use this version." });
      setSavedFlag(true);
      router.refresh();
    } catch (err) {
      setToast({ kind: "err", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  }, [definition.key, subject, html, enabled, router]);

  const handleReset = useCallback(async () => {
    if (!confirm("Reset this template to the code default? Your customizations will be lost.")) return;
    setResetting(true);
    try {
      const res = await fetch(`/api/admin/email/templates/${definition.key}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      setSubject(definition.defaultSubject);
      setHtml(definition.defaultHtml);
      setEnabled(true);
      setSavedFlag(false);
      setToast({ kind: "ok", text: "Reverted to default. Future sends will use the code template." });
      router.refresh();
    } catch (err) {
      setToast({ kind: "err", text: err instanceof Error ? err.message : "Reset failed" });
    } finally {
      setResetting(false);
    }
  }, [definition.key, definition.defaultSubject, definition.defaultHtml, router]);

  const handleSendTest = useCallback(async () => {
    setTesting(true);
    try {
      const res = await fetch(`/api/admin/email/templates/${definition.key}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, html, data: sampleData ?? definition.sampleData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Test send failed");
      setToast({ kind: "ok", text: `Test sent to ${data.to}.` });
    } catch (err) {
      setToast({ kind: "err", text: err instanceof Error ? err.message : "Test send failed" });
    } finally {
      setTesting(false);
    }
  }, [definition.key, definition.sampleData, subject, html, sampleData]);

  const insertVariable = useCallback((name: string) => {
    const ta = htmlRef.current;
    if (!ta) {
      setHtml((h) => `${h}{{${name}}}`);
      return;
    }
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const insertion = `{{${name}}}`;
    const next = `${html.slice(0, start)}${insertion}${html.slice(end)}`;
    setHtml(next);
    requestAnimationFrame(() => {
      ta.focus();
      const cursor = start + insertion.length;
      ta.setSelectionRange(cursor, cursor);
    });
  }, [html]);

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div
          className={[
            "fixed top-28 end-8 z-50 px-4 py-3 rounded-[6px] text-sm flex items-center gap-2 shadow-2xl",
            toast.kind === "ok"
              ? "bg-[#0A1A0A] border border-[#1A3A1A] text-[#4AE44A]"
              : "bg-[#1A0808] border border-[#3A1515] text-[#CC4444]",
          ].join(" ")}
        >
          {toast.kind === "ok" ? <Check className="w-4 h-4" /> : <Info className="w-4 h-4" />}
          {toast.text}
        </div>
      )}

      {/* Header */}
      <div className="space-y-3">
        <LocaleLink
          href="/admin/email"
          className="inline-flex items-center gap-2 text-xs text-[#5A5A5A] hover:text-[#A0A0A0] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Email
        </LocaleLink>

        <div className="flex flex-col lg:flex-row lg:items-end gap-4">
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-[#EFEFEF] tracking-tight">{definition.name}</h1>
              <span
                className={[
                  "px-2 py-0.5 rounded-[3px] border text-[10px] font-medium tracking-tight",
                  CATEGORY_TINT[definition.category],
                ].join(" ")}
              >
                {CATEGORY_LABEL[definition.category]}
              </span>
              {savedFlag ? (
                <span className="flex items-center gap-1.5 text-[10px] text-[#4AE44A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4AE44A]" />
                  Customized
                </span>
              ) : (
                <span className="text-[10px] text-[#3A3A3A]">Default</span>
              )}
            </div>
            <p className="text-sm text-[#909090]">{definition.description}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#5A5A5A]">
              <span>
                <span className="text-[#3A3A3A]">Trigger ·</span> {definition.trigger}
              </span>
              <span>
                <span className="text-[#3A3A3A]">Audience ·</span> {definition.audience}
              </span>
              <span className="font-mono text-[#3A3A3A]">{definition.key}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setEnabled((e) => !e)}
              title={enabled ? "Disable override" : "Enable override"}
              className={[
                "flex items-center gap-1.5 px-3 py-2 rounded-[4px] border text-xs transition-all",
                enabled
                  ? "border-[#1A3A1A] text-[#4AE44A] bg-[#0A1A0A] hover:border-[#2A4A2A]"
                  : "border-[#3A1515] text-[#CC4444] bg-[#1A0808] hover:border-[#4A2525]",
              ].join(" ")}
            >
              <Power className="w-3.5 h-3.5" />
              {enabled ? "Override on" : "Override off"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting || !savedFlag}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] text-xs hover:border-[#404040] hover:text-[#EFEFEF] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleSendTest}
              disabled={testing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] text-xs hover:border-[#404040] hover:text-[#EFEFEF] disabled:opacity-40 transition-all"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Send test
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-xs font-semibold hover:bg-[#E0E0E0] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* i18n note */}
      {definition.i18nNote && (
        <div className="px-4 py-3 rounded-[6px] bg-[#1A1408] border border-[#3A2D11] text-[#F2C36B] text-xs flex gap-2">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>{definition.i18nNote}</span>
        </div>
      )}

      {/* Two columns */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Editor column */}
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wide text-[#909090] mb-1.5 font-semibold">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#404040] font-mono transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] uppercase tracking-wide text-[#909090] font-semibold flex items-center gap-1.5">
                <Code2 className="w-3 h-3" />
                HTML body
              </label>
              <span className="text-[10px] text-[#3A3A3A]">{html.length.toLocaleString()} chars</span>
            </div>
            <textarea
              ref={htmlRef}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              spellCheck={false}
              rows={26}
              className="w-full px-3 py-2 rounded-[4px] bg-[#0A0A0A] border border-[#2A2A2A] text-[#D4D4D8] text-[12px] placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#404040] resize-y font-mono leading-relaxed transition-colors"
            />
          </div>

          {/* Variables */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] uppercase tracking-wide text-[#909090] font-semibold flex items-center gap-1.5">
                <Braces className="w-3 h-3" />
                Variables
              </label>
              <span className="text-[10px] text-[#3A3A3A]">Click to insert at cursor</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {definition.variables.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => insertVariable(v.name)}
                  title={v.label}
                  className="px-2 py-1 rounded-[4px] bg-[#0A0A0A] border border-[#1E1E1E] text-[11px] font-mono text-[#A0A0A0] hover:bg-[#161616] hover:border-[#2A2A2A] hover:text-[#EFEFEF] transition-all"
                >
                  {`{{${v.name}}}`}
                  {v.kind && (
                    <span className="ms-1.5 text-[9px] text-[#3A3A3A] uppercase">{v.kind}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview column */}
        <div className="space-y-3">
          <div className="flex items-center gap-1 p-1 rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E] inline-flex">
            <PreviewTabBtn
              active={activePreviewTab === "preview"}
              onClick={() => setActivePreviewTab("preview")}
              icon={<Eye className="w-3 h-3" />}
              label="Preview"
            />
            <PreviewTabBtn
              active={activePreviewTab === "sample"}
              onClick={() => setActivePreviewTab("sample")}
              icon={<Braces className="w-3 h-3" />}
              label="Sample data"
            />
          </div>

          {activePreviewTab === "preview" ? (
            <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0A0A0A] overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#1E1E1E] flex items-center gap-3 bg-[#0E0E0E]">
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-[#3A3A3A] font-semibold">Subject</p>
                  <p className="text-sm text-[#EFEFEF] truncate font-medium">
                    {preview?.subject || (previewLoading ? "…" : subject)}
                  </p>
                </div>
                {previewLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5A5A5A]" />}
              </div>
              {previewError ? (
                <div className="p-6 text-xs text-[#CC4444] font-mono whitespace-pre-wrap">
                  {previewError}
                </div>
              ) : (
                <iframe
                  title="Email preview"
                  sandbox=""
                  srcDoc={preview?.html ?? ""}
                  className="w-full h-[700px] bg-[#09090b]"
                />
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] text-[#5A5A5A]">
                JSON used as <code className="text-[#909090]">data</code> for the preview render. Edit values to test
                edge cases (long names, missing optional fields, etc.).
              </p>
              <textarea
                value={sampleJson}
                onChange={(e) => setSampleJson(e.target.value)}
                spellCheck={false}
                rows={26}
                className="w-full px-3 py-2 rounded-[4px] bg-[#0A0A0A] border border-[#2A2A2A] text-[#D4D4D8] text-[12px] focus:outline-none focus:border-[#404040] resize-y font-mono leading-relaxed transition-colors"
              />
              {sampleParseError && (
                <p className="text-[11px] text-[#CC4444] font-mono">{sampleParseError}</p>
              )}
              <button
                type="button"
                onClick={() => setSampleJson(JSON.stringify(definition.sampleData, null, 2))}
                className="text-[11px] text-[#5A5A5A] hover:text-[#A0A0A0] underline underline-offset-2"
              >
                Reset sample data
              </button>
            </div>
          )}

          {/* Trigger info */}
          {definition.callSites.length > 0 && (
            <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0A0A0A] p-4 space-y-2">
              <p className="text-[10px] uppercase tracking-wide text-[#3A3A3A] font-semibold">
                Sent from
              </p>
              <ul className="space-y-1">
                {definition.callSites.map((site) => (
                  <li key={site} className="text-[11px] font-mono text-[#909090] truncate">
                    {site}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PreviewTabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] transition-all",
        active ? "bg-[#1E1E1E] text-[#EFEFEF]" : "text-[#5A5A5A] hover:text-[#A0A0A0]",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
}
