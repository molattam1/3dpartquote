import { Suspense } from "react";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = {
  title: "Sign In - TheCyberNav",
  description: "Sign in to your TheCyberNav account",
};

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <Suspense fallback={<div className="text-zinc-400">Loading...</div>}>
        <SignInForm />
      </Suspense>
    </div>
  );
}
