"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface ProfileFormProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    phone?: string | null;
    company?: string | null;
    address?: string | null;
  };
  onSave: (data: ProfileData) => Promise<void>;
}

interface ProfileData {
  name: string;
  phone: string;
  company: string;
  address: string;
}

export function ProfileForm({ user, onSave }: ProfileFormProps) {
  const t = useTranslations("portal.profile");
  const [isLoading, setIsLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [formData, setFormData] = React.useState<ProfileData>({
    name: user.name || "",
    phone: user.phone || "",
    company: user.company || "",
    address: user.address || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setSuccess(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccess(false);
    setError(null);

    try {
      await onSave(formData);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("accountInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label={t("fullName")}
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={t("fullNamePlaceholder")}
            disabled={isLoading}
          />

          <Input
            label={t("email")}
            type="email"
            value={user.email || ""}
            disabled
            helperText={t("emailNote")}
          />

          <Input
            label={t("phone")}
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder={t("phonePlaceholder")}
            disabled={isLoading}
          />
        </CardContent>
      </Card>

      {/* Business Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("businessInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label={t("company")}
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder={t("companyPlaceholder")}
            disabled={isLoading}
          />

          <Input
            label={t("address")}
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder={t("addressPlaceholder")}
            disabled={isLoading}
          />
        </CardContent>
      </Card>

      {/* Messages */}
      {success && (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
          {t("success")}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button type="submit" isLoading={isLoading}>
          {t("saveChanges")}
        </Button>
      </div>
    </form>
  );
}
