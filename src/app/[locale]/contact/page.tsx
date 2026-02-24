"use client";

import { Suspense } from "react";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { ContactPageContent } from "@/components/contact/ContactPageContent";

export default function ContactPage() {
  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? ""}
    >
      <Suspense fallback={null}>
        <ContactPageContent />
      </Suspense>
    </GoogleReCaptchaProvider>
  );
}
