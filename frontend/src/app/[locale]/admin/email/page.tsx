import { Suspense } from "react";
import { Mail } from "lucide-react";
import { EmailTabs } from "@/components/admin/email/EmailTabs";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Email Control Center - TheCyberNav",
};

export default function AdminEmailPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E]">
          <Mail className="w-4 h-4 text-[#909090]" strokeWidth={1.6} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF] tracking-tight">Email Control Center</h1>
          <p className="text-[#909090] text-sm">Edit transactional templates and run manual campaigns from one place.</p>
        </div>
      </div>

      <Suspense fallback={<div className="text-[#4A4A4A] text-sm py-8">Loading…</div>}>
        <EmailTabs />
      </Suspense>
    </div>
  );
}
