import { Suspense } from "react";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata = {
  title: "Sign Up - PrintQuote",
  description: "Create your PrintQuote account",
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <Suspense fallback={<div className="text-zinc-400">Loading...</div>}>
        <SignUpForm />
      </Suspense>
    </div>
  );
}
