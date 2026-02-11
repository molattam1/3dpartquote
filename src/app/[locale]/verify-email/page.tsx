import { Suspense } from "react";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata = {
  title: "Verify Email - TheCyberNav",
  description: "Verify your email address to complete registration",
};

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <Suspense fallback={<div className="text-zinc-400">Loading...</div>}>
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
