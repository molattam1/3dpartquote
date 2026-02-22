import { Suspense } from "react";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata = {
  title: "Verify Email",
  description: "Verify your email address to complete your thecybernav registration.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <Suspense fallback={<div className="text-[#909090]">Loading...</div>}>
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
