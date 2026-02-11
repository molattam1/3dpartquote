"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

const GOVERNORATE_KEYS = [
  "cairo", "giza", "alexandria", "qalyubia", "dakahlia", "sharqia", "monufia",
  "gharbia", "kafrElSheikh", "beheira", "damietta", "portSaid", "ismailia",
  "suez", "northSinai", "southSinai", "redSea", "newValley", "matrouh",
  "fayoum", "beniSuef", "minya", "assiut", "sohag", "qena", "luxor", "aswan",
] as const;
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
    addressCity?: string | null;
    addressArea?: string | null;
    addressStreet?: string | null;
    addressBuilding?: string | null;
    addressFloor?: string | null;
    addressApartment?: string | null;
  };
  onSave: (data: ProfileData) => Promise<void>;
}

interface ProfileData {
  name: string;
  phone: string;
  company: string;
  addressCity: string;
  addressArea: string;
  addressStreet: string;
  addressBuilding: string;
  addressFloor: string;
  addressApartment: string;
}

export function ProfileForm({ user, onSave }: ProfileFormProps) {
  const t = useTranslations("portal.profile");
  const tCities = useTranslations("cities");
  const [isLoading, setIsLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [formData, setFormData] = React.useState<ProfileData>({
    name: user.name || "",
    phone: user.phone || "",
    company: user.company || "",
    addressCity: user.addressCity || "",
    addressArea: user.addressArea || "",
    addressStreet: user.addressStreet || "",
    addressBuilding: user.addressBuilding || "",
    addressFloor: user.addressFloor || "",
    addressApartment: user.addressApartment || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
        </CardContent>
      </Card>

      {/* Address Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("addressInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                {t("addressCity")}
              </label>
              <select
                name="addressCity"
                value={formData.addressCity}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all disabled:opacity-50"
              >
                <option value="" className="bg-zinc-900">{tCities("placeholder")}</option>
                {GOVERNORATE_KEYS.map((key) => (
                  <option key={key} value={key} className="bg-zinc-900">
                    {tCities(key)}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label={t("addressArea")}
              type="text"
              name="addressArea"
              value={formData.addressArea}
              onChange={handleChange}
              placeholder={t("addressAreaPlaceholder")}
              disabled={isLoading}
            />
          </div>
          <Input
            label={t("addressStreet")}
            type="text"
            name="addressStreet"
            value={formData.addressStreet}
            onChange={handleChange}
            placeholder={t("addressStreetPlaceholder")}
            disabled={isLoading}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label={t("addressBuilding")}
              type="text"
              name="addressBuilding"
              value={formData.addressBuilding}
              onChange={handleChange}
              placeholder={t("addressBuildingPlaceholder")}
              disabled={isLoading}
            />
            <Input
              label={t("addressFloor")}
              type="text"
              name="addressFloor"
              value={formData.addressFloor}
              onChange={handleChange}
              placeholder={t("addressFloorPlaceholder")}
              disabled={isLoading}
            />
            <Input
              label={t("addressApartment")}
              type="text"
              name="addressApartment"
              value={formData.addressApartment}
              onChange={handleChange}
              placeholder={t("addressApartmentPlaceholder")}
              disabled={isLoading}
            />
          </div>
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
