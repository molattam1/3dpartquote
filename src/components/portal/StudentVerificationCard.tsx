"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { GraduationCap, CheckCircle, Clock, Upload } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { STUDENT_DISCOUNT_PERCENT } from "@/lib/discounts";

interface StudentVerificationCardProps {
  isStudent: boolean;
  hasStudentPending: boolean;
  onUploaded: () => void;
}

export function StudentVerificationCard({
  isStudent,
  hasStudentPending,
  onUploaded,
}: StudentVerificationCardProps) {
  const t = useTranslations("portal.profile");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/user/student-verify", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setUploadSuccess(true);
        onUploaded();
      } else {
        const data = await res.json();
        setUploadError(data.error || t("uploadError"));
      }
    } catch {
      setUploadError(t("uploadError"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5" />
          {t("studentVerification")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isStudent ? (
          <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A]">
            <CheckCircle className="w-5 h-5 text-[#66BB66] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#EFEFEF]">{t("studentVerified")}</p>
              <p className="text-xs text-[#909090] mt-0.5">
                {t("studentVerifiedDesc", { percent: STUDENT_DISCOUNT_PERCENT })}
              </p>
            </div>
          </div>
        ) : hasStudentPending || uploadSuccess ? (
          <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
            <Clock className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#EFEFEF]">{t("studentPending")}</p>
              <p className="text-xs text-[#909090] mt-0.5">{t("studentPendingDesc")}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#909090]">
              {t("studentVerificationDesc", { percent: STUDENT_DISCOUNT_PERCENT })}
            </p>
            <p className="text-xs text-[#4A4A4A]">{t("uploadStudentIdHint")}</p>
          </div>
        )}

        {!isStudent && !uploadSuccess && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Upload className="w-4 h-4" />
              {uploading ? t("uploading") : hasStudentPending ? t("replaceStudentId") : t("uploadStudentId")}
            </button>
          </>
        )}

        {uploadError && (
          <p className="text-xs text-[#CC4444]">{uploadError}</p>
        )}
      </CardContent>
    </Card>
  );
}
