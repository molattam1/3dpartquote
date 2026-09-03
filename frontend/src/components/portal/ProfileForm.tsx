"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

const COUNTRY_CODES = [
  { code: "+20", label: "🇪🇬 +20" },
  { code: "+1", label: "🇺🇸 +1" },
  { code: "+44", label: "🇬🇧 +44" },
  { code: "+49", label: "🇩🇪 +49" },
  { code: "+33", label: "🇫🇷 +33" },
  { code: "+34", label: "🇪🇸 +34" },
  { code: "+966", label: "🇸🇦 +966" },
  { code: "+971", label: "🇦🇪 +971" },
  { code: "+974", label: "🇶🇦 +974" },
  { code: "+965", label: "🇰🇼 +965" },
  { code: "+962", label: "🇯🇴 +962" },
  { code: "+961", label: "🇱🇧 +961" },
  { code: "+249", label: "🇸🇩 +249" },
  { code: "+218", label: "🇱🇾 +218" },
  { code: "+216", label: "🇹🇳 +216" },
  { code: "+212", label: "🇲🇦 +212" },
  { code: "+7", label: "🇷🇺 +7" },
  { code: "+86", label: "🇨🇳 +86" },
];

function splitPhone(phone: string): { code: string; number: string } {
  if (!phone) return { code: "+20", number: "" };
  const match = COUNTRY_CODES.find((c) => phone.startsWith(c.code));
  if (match) return { code: match.code, number: phone.slice(match.code.length).trim() };
  if (phone.startsWith("+")) return { code: "+20", number: phone };
  return { code: "+20", number: phone };
}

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
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const initialPhone = splitPhone(user.phone || "");
  const [phoneCode, setPhoneCode] = React.useState(initialPhone.code);
  const [phoneNumber, setPhoneNumber] = React.useState(initialPhone.number);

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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setSuccess(false);
    setError(null);
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    setPhoneNumber(digits);
    setFieldErrors((prev) => ({ ...prev, phone: "" }));
    setSuccess(false);
    setError(null);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!phoneNumber.trim()) errors.phone = t("validation.phoneRequired");
    if (!formData.addressArea.trim()) errors.addressArea = t("validation.areaRequired");
    if (!formData.addressStreet.trim()) errors.addressStreet = t("validation.streetRequired");
    if (!formData.addressBuilding.trim()) errors.addressBuilding = t("validation.buildingRequired");
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setSuccess(false);
    setError(null);

    const fullPhone = phoneCode + phoneNumber;
    try {
      await onSave({ ...formData, phone: fullPhone });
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

          <div>
            <label className="block text-sm font-medium text-[#909090] mb-1.5">
              {t("phone")} <span className="text-[#CC4444]">*</span>
            </label>
            <div className="flex gap-2">
              <select
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
                disabled={isLoading}
                className="shrink-0 px-2 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none focus:border-[#404040] transition-all disabled:opacity-50 text-sm"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#0E0E0E]">{c.label}</option>
                ))}
              </select>
              <input
                type="tel"
                value={phoneNumber}
                onChange={handlePhoneNumberChange}
                placeholder="1xxxxxxxxx"
                disabled={isLoading}
                className={`flex-1 px-4 py-2.5 rounded-[4px] bg-[#151515] border text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none transition-all disabled:opacity-50 text-sm ${fieldErrors.phone ? "border-red-700" : "border-[#2A2A2A] focus:border-[#404040]"}`}
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-500">{fieldErrors.phone}</p>
            )}
          </div>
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
              <label className="block text-sm font-medium text-[#909090] mb-1.5">
                {t("addressCity")}
              </label>
              <select
                name="addressCity"
                value={formData.addressCity}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none focus:border-[#404040] transition-all disabled:opacity-50"
              >
                <option value="" className="bg-[#0E0E0E]">{tCities("placeholder")}</option>
                {GOVERNORATE_KEYS.map((key) => (
                  <option key={key} value={key} className="bg-[#0E0E0E]">
                    {tCities(key)}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label={<>{t("addressArea")} <span className="text-[#CC4444]">*</span></>}
              type="text"
              name="addressArea"
              value={formData.addressArea}
              onChange={handleChange}
              placeholder={t("addressAreaPlaceholder")}
              disabled={isLoading}
              error={fieldErrors.addressArea}
            />
          </div>
          <Input
            label={<>{t("addressStreet")} <span className="text-[#CC4444]">*</span></>}
            type="text"
            name="addressStreet"
            value={formData.addressStreet}
            onChange={handleChange}
            placeholder={t("addressStreetPlaceholder")}
            disabled={isLoading}
            error={fieldErrors.addressStreet}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label={<>{t("addressBuilding")} <span className="text-[#CC4444]">*</span></>}
              type="text"
              name="addressBuilding"
              value={formData.addressBuilding}
              onChange={handleChange}
              placeholder={t("addressBuildingPlaceholder")}
              disabled={isLoading}
              error={fieldErrors.addressBuilding}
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
        <div className="p-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm">
          {t("success")}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-[4px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444] text-sm">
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
