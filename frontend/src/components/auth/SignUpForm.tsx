"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { Github } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { trackSignUp, trackLogin } from "@/lib/analytics";

export function SignUpForm() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("auth.signUp");
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [isLoading, setIsLoading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFormError(null);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setFormError(t("errorPasswordsMismatch"));
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setFormError(t("errorPasswordLength"));
      setIsLoading(false);
      return;
    }

    try {
      // Execute reCAPTCHA v3
      let recaptchaToken = "";
      if (executeRecaptcha) {
        recaptchaToken = await executeRecaptcha("signup");
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          recaptchaToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error || t("errorRegistration"));
        setIsLoading(false);
        return;
      }

      // Track successful sign up
      trackSignUp("email");

      // Check if email verification is required
      if (data.requiresVerification) {
        // Redirect to verification page
        router.push(
          `/${locale}/verify-email?email=${encodeURIComponent(formData.email)}`
        );
        return;
      }

      // Auto sign-in after registration (for cases where verification is disabled)
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        // Registration succeeded but sign-in failed, redirect to sign-in page
        router.push(`/${locale}/signin`);
      } else {
        router.push(`/${locale}/portal/profile`);
        router.refresh();
      }
    } catch {
      setFormError(t("errorGeneric"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: string) => {
    setIsLoading(true);
    trackLogin(provider);
    await signIn(provider, { callbackUrl: `/${locale}/portal/profile` });
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle as="h1" className="text-center text-2xl">
          {t("title")}
        </CardTitle>
        <p className="text-center text-sm text-[#909090] mt-1">
          {t("subtitle")}
        </p>
      </CardHeader>

      <CardContent>
        {/* OAuth Buttons */}
        <div className="space-y-3 mb-6">
          <button
            type="button"
            onClick={() => handleOAuthSignIn("google")}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-[4px] bg-[#151515] hover:bg-[#1E1E1E] border border-[#2A2A2A] text-[#EFEFEF] transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {t("continueWithGoogle")}
          </button>

          <button
            type="button"
            onClick={() => handleOAuthSignIn("github")}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-[4px] bg-[#151515] hover:bg-[#1E1E1E] border border-[#2A2A2A] text-[#EFEFEF] transition-colors disabled:opacity-50"
          >
            <Github className="w-5 h-5" />
            {t("continueWithGitHub")}
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#1E1E1E]" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-3 bg-[#0E0E0E] text-[#4A4A4A]">
              {t("orContinueWithEmail")}
            </span>
          </div>
        </div>

        {/* Registration Form */}
        {formError && (
          <div className="mb-4 p-3 rounded-[4px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444] text-sm">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("fullName")}
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={t("fullNamePlaceholder")}
            required
            disabled={isLoading}
          />

          <Input
            label={t("email")}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t("emailPlaceholder")}
            required
            disabled={isLoading}
          />

          <Input
            label={t("password")}
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={t("passwordPlaceholder")}
            helperText={t("passwordHelper")}
            required
            disabled={isLoading}
          />

          <Input
            label={t("confirmPassword")}
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder={t("confirmPasswordPlaceholder")}
            required
            disabled={isLoading}
          />

          <p className="text-xs text-[#4A4A4A]">
            {t("termsAgreement.prefix")}{" "}
            <LocaleLink href="/terms" className="text-[#EFEFEF] hover:text-[#EFEFEF] underline">{t("termsAgreement.terms")}</LocaleLink>
            {" "}{t("termsAgreement.and")}{" "}
            <LocaleLink href="/privacy" className="text-[#EFEFEF] hover:text-[#EFEFEF] underline">{t("termsAgreement.privacy")}</LocaleLink>
          </p>

          <Button type="submit" isLoading={isLoading} className="w-full">
            {t("submit")}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex justify-center">
        <p className="text-sm text-[#909090]">
          {t("hasAccount")}{" "}
          <LocaleLink
            href="/signin"
            className="text-[#EFEFEF] hover:text-[#EFEFEF] transition-colors"
          >
            {t("signInLink")}
          </LocaleLink>
        </p>
      </CardFooter>
    </Card>
  );
}
