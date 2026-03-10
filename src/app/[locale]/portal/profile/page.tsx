"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { StudentVerificationCard } from "@/components/portal/StudentVerificationCard";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const t = useTranslations("portal.profile");
  const [userProfile, setUserProfile] = React.useState<{
    phone?: string | null;
    company?: string | null;
    addressCity?: string | null;
    addressArea?: string | null;
    addressStreet?: string | null;
    addressBuilding?: string | null;
    addressFloor?: string | null;
    addressApartment?: string | null;
    isStudent?: boolean;
    hasStudentPending?: boolean;
  }>({});
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/user/profile");
        if (response.ok) {
          const data = await response.json();
          setUserProfile(data);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user) {
      fetchProfile();
    }
  }, [session?.user]);

  const handleSave = async (data: {
    name: string;
    phone: string;
    company: string;
    addressCity: string;
    addressArea: string;
    addressStreet: string;
    addressBuilding: string;
    addressFloor: string;
    addressApartment: string;
  }) => {
    const response = await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to update profile");
    }

    // Update session with new name
    await update({ name: data.name });
  };

  if (isLoading || !session?.user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[#909090]">{t("loading")}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-[#909090]">{t("subtitle")}</p>
      </div>

      {/* Profile Form */}
      <ProfileForm
        user={{
          ...session.user,
          ...userProfile,
        }}
        onSave={handleSave}
      />

      {/* Student Verification */}
      <StudentVerificationCard
        isStudent={userProfile.isStudent ?? false}
        hasStudentPending={userProfile.hasStudentPending ?? false}
        onUploaded={() => setUserProfile((prev) => ({ ...prev, hasStudentPending: true }))}
      />
    </div>
  );
}
