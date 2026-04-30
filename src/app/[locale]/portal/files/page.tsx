"use client";

import { useTranslations } from "next-intl";
import { Folder } from "lucide-react";

export default function FilesPage() {
  const t = useTranslations("portal");

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center gap-4">
      <Folder className="w-12 h-12 text-[#272727]" />
      <p className="text-[#909090]">{t("filesUnavailable", { defaultValue: "File storage is not available." })}</p>
    </div>
  );
}
