"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { ArrowLeft, Send, Eye, Users, Clock, Code2, AlignLeft } from "lucide-react";

interface Campaign {
  id: string;
  subject: string;
  segment: string;
  recipientCount: number;
  sentAt: string;
}

const SEGMENTS = [
  { value: "all", label: "All Users", description: "Everyone with an account" },
  { value: "ordered", label: "Customers", description: "Placed at least one order" },
  { value: "students", label: "Students", description: "Verified student accounts" },
  { value: "never_ordered", label: "Never Ordered", description: "Registered but no orders yet" },
  { value: "inactive_90d", label: "Inactive 90d", description: "No orders in the last 90 days" },
];

const SEGMENT_LABELS: Record<string, string> = Object.fromEntries(
  SEGMENTS.map((s) => [s.value, s.label])
);

export default function AdminCampaignsPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [segment, setSegment] = useState("all");
  const [isHtml, setIsHtml] = useState(false);
  const [recipientCount, setRecipientCount] = useState<number | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ subject: string; count: number; failed?: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetch("/api/admin/campaigns")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setCampaigns(data); })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [sent]);

  const handlePreview = async () => {
    setPreviewing(true);
    setRecipientCount(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preview: true, segment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Preview failed");
      setRecipientCount(data.recipientCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to preview");
    } finally {
      setPreviewing(false);
    }
  };

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) {
      setError("Subject and body are required");
      return;
    }
    if (!confirm(`Send to ${recipientCount ?? "?"} recipients? This cannot be undone.`)) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body, segment, isHtml }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");
      setSent({ subject: data.subject, count: data.recipientCount, failed: data.failed });
      setSubject("");
      setBody("");
      setRecipientCount(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <LocaleLink href="/admin" className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </LocaleLink>
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Broadcast Campaigns</h1>
          <p className="text-[#909090] text-sm">Send targeted emails to user segments</p>
        </div>
      </div>

      {sent && (
        <div className="px-4 py-3 rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#4AE44A] text-sm flex items-center gap-2">
          <Send className="w-4 h-4 flex-shrink-0" />
          <span>
            Campaign &quot;{sent.subject}&quot; sent to {sent.count} recipients.
            {sent.failed ? <span className="text-amber-500 ml-1">({sent.failed} failed)</span> : null}
          </span>
          <button onClick={() => setSent(null)} className="ml-auto text-[#4A4A4A] hover:text-[#909090]">✕</button>
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-[#1A0808] border border-[#3A1515] text-[#CC4444] text-sm flex items-center gap-2">
          {error}
          <button onClick={() => setError(null)} className="ml-auto text-[#4A4A4A] hover:text-[#909090]">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compose panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Compose</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Segment */}
              <div>
                <label className="block text-xs text-[#909090] mb-2">Target Segment</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SEGMENTS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => { setSegment(s.value); setRecipientCount(null); }}
                      className={[
                        "text-left px-3 py-2.5 rounded-[4px] border text-xs transition-all",
                        segment === s.value
                          ? "border-[#404040] bg-[#151515] text-[#EFEFEF]"
                          : "border-[#1E1E1E] bg-[#0E0E0E] text-[#4A4A4A] hover:border-[#2A2A2A] hover:text-[#909090]",
                      ].join(" ")}
                    >
                      <div className="font-medium">{s.label}</div>
                      <div className="text-[10px] mt-0.5 opacity-70">{s.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs text-[#909090] mb-1.5">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Your email subject line..."
                  className="w-full px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-colors"
                />
              </div>

              {/* Body mode toggle */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs text-[#909090]">Message Body</label>
                  <div className="flex items-center gap-1 p-0.5 rounded-[4px] bg-[#0A0A0A] border border-[#1E1E1E]">
                    <button
                      type="button"
                      onClick={() => setIsHtml(false)}
                      className={[
                        "flex items-center gap-1 px-2 py-1 rounded-[3px] text-[10px] transition-all",
                        !isHtml ? "bg-[#1E1E1E] text-[#EFEFEF]" : "text-[#4A4A4A] hover:text-[#909090]",
                      ].join(" ")}
                    >
                      <AlignLeft className="w-3 h-3" />
                      Plain Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsHtml(true)}
                      className={[
                        "flex items-center gap-1 px-2 py-1 rounded-[3px] text-[10px] transition-all",
                        isHtml ? "bg-[#1E1E1E] text-[#EFEFEF]" : "text-[#4A4A4A] hover:text-[#909090]",
                      ].join(" ")}
                    >
                      <Code2 className="w-3 h-3" />
                      HTML
                    </button>
                  </div>
                </div>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={12}
                  placeholder={
                    isHtml
                      ? "<p>Hello,</p>\n<p>Write your <strong>HTML</strong> message here.</p>"
                      : "Hi there,\n\nWrite your message here. Each new line becomes a paragraph.\n\nBest,\nTheCyberNav"
                  }
                  className="w-full px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-colors resize-none font-mono leading-relaxed"
                />
                <p className="text-[10px] text-[#3A3A3A] mt-1">
                  {isHtml
                    ? "Write full HTML. It will be wrapped in the standard email template."
                    : "Each line becomes a paragraph. Recipients' names are automatically added as a greeting."}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={previewing}
                  className="flex items-center gap-2 px-4 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] text-sm hover:border-[#404040] hover:text-[#EFEFEF] disabled:opacity-40 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {previewing ? "Checking..." : "Preview Recipients"}
                </button>

                {recipientCount !== null && (
                  <span className="flex items-center gap-1.5 text-sm text-[#909090]">
                    <Users className="w-3.5 h-3.5" />
                    <span className="text-[#EFEFEF] font-semibold">{recipientCount}</span> recipients
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !subject.trim() || !body.trim()}
                  className="ms-auto flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sending ? "Sending..." : "Send Campaign"}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tips */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Segments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#4A4A4A]">
              <p><span className="text-[#909090]">All Users</span> — everyone with a registered account.</p>
              <p><span className="text-[#909090]">Customers</span> — users who placed at least one order.</p>
              <p><span className="text-[#909090]">Students</span> — verified student accounts.</p>
              <p><span className="text-[#909090]">Never Ordered</span> — registered users who haven&apos;t ordered yet. Good for re-engagement.</p>
              <p><span className="text-[#909090]">Inactive 90d</span> — past customers with no orders in the last 90 days. Good for win-back campaigns.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#4A4A4A]">
              <p>Always <span className="text-[#909090]">Preview Recipients</span> before sending to confirm your audience size.</p>
              <p><span className="text-[#909090]">Plain Text</span> mode auto-adds a greeting and wraps each line as a paragraph.</p>
              <p><span className="text-[#909090]">HTML</span> mode gives you full control — write raw HTML wrapped in the standard template.</p>
              <p className="text-amber-600">Emails are sent via Resend&apos;s batch API (100 per call). Large campaigns run in sequential batches.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Campaign history */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Campaign History</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <p className="text-[#4A4A4A] text-sm text-center py-6">Loading...</p>
          ) : campaigns.length === 0 ? (
            <p className="text-[#4A4A4A] text-sm text-center py-6">No campaigns sent yet</p>
          ) : (
            <div className="space-y-0">
              {campaigns.map((c, i) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-4 py-3 text-sm ${i < campaigns.length - 1 ? "border-b border-[#111]" : ""}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[#EFEFEF] truncate">{c.subject}</p>
                    <p className="text-[#4A4A4A] text-xs mt-0.5">
                      {SEGMENT_LABELS[c.segment] ?? c.segment} · {c.recipientCount} recipients
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#4A4A4A] text-xs flex-shrink-0">
                    <Clock className="w-3 h-3" />
                    {new Date(c.sentAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
