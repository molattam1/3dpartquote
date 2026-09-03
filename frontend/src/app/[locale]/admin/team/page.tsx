"use client";

import * as React from "react";
import { Search, Loader2, Users, ShieldCheck, Shield, BadgeCheck, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type UserRole = "USER" | "SALES" | "MANAGER" | "MASTER_ADMIN";

interface StaffMember {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  image: string | null;
  createdAt: string;
}

const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 0,
  SALES: 1,
  MANAGER: 2,
  MASTER_ADMIN: 3,
};

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "User",
  SALES: "Sales",
  MANAGER: "Manager",
  MASTER_ADMIN: "Master Admin",
};

const ROLE_DESCRIPTIONS: Record<Exclude<UserRole, "USER">, string> = {
  MASTER_ADMIN: "Full access including team management, all settings, and all admin features.",
  MANAGER:
    "Access to orders, catalog, analytics, campaigns, promo codes, and users.",
  SALES: "Access to orders and promo codes only.",
};

function roleBadge(role: UserRole) {
  if (role === "MASTER_ADMIN")
    return "bg-amber-950/40 border border-amber-700/40 text-amber-400";
  if (role === "MANAGER")
    return "bg-blue-950/40 border border-blue-800/40 text-blue-400";
  if (role === "SALES")
    return "bg-green-950/40 border border-green-800/40 text-green-400";
  return "bg-[#1A1A1A] border border-[#2A2A2A] text-[#909090]";
}

function RoleIcon({ role }: { role: UserRole }) {
  if (role === "MASTER_ADMIN") return <ShieldCheck className="w-3 h-3" />;
  if (role === "MANAGER") return <Shield className="w-3 h-3" />;
  if (role === "SALES") return <BadgeCheck className="w-3 h-3" />;
  return null;
}

function Avatar({ name, image }: { name: string | null; image: string | null }) {
  const initials = name
    ? name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  if (image) {
    return (
      <img
        src={image}
        alt={name ?? "Avatar"}
        className="w-9 h-9 rounded-full object-cover border border-[#2A2A2A] flex-shrink-0"
      />
    );
  }

  return (
    <div className="w-9 h-9 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center flex-shrink-0">
      <span className="text-xs font-semibold text-[#909090]">{initials}</span>
    </div>
  );
}

export default function AdminTeamPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [staff, setStaff] = React.useState<StaffMember[]>([]);
  const [staffLoading, setStaffLoading] = React.useState(true);
  const [staffError, setStaffError] = React.useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<StaffMember[]>([]);
  const [searchLoading, setSearchLoading] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [grantRole, setGrantRole] = React.useState<Record<string, UserRole>>({});
  const [granting, setGranting] = React.useState<string | null>(null);

  // Inline change/revoke state
  const [changeRole, setChangeRole] = React.useState<Record<string, UserRole>>({});
  const [saving, setSaving] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  // Current caller's role (loaded separately from staff list via session user id)
  const [callerRole, setCallerRole] = React.useState<UserRole>("USER");

  const fetchStaff = React.useCallback(async () => {
    setStaffLoading(true);
    setStaffError(null);
    try {
      const res = await fetch("/api/admin/team");
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to load team");
      const data: StaffMember[] = await res.json();
      setStaff(data);
      // Determine caller's role from the list
      if (currentUserId) {
        const me = data.find((m) => m.id === currentUserId);
        if (me) setCallerRole(me.role);
      }
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : "Failed to load team");
    } finally {
      setStaffLoading(false);
    }
  }, [currentUserId]);

  React.useEffect(() => {
    queueMicrotask(() => void fetchStaff());
  }, [fetchStaff]);

  // Debounced search
  React.useEffect(() => {
    if (!searchQuery.trim()) {
      queueMicrotask(() => {
        setSearchResults([]);
        setSearchError(null);
      });
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `/api/admin/team?search=${encodeURIComponent(searchQuery.trim())}`,
        );
        if (!res.ok) throw new Error((await res.json()).error ?? "Search failed");
        setSearchResults(await res.json());
      } catch (err) {
        setSearchError(err instanceof Error ? err.message : "Search failed");
      } finally {
        setSearchLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const grantableRoles = (["SALES", "MANAGER", "MASTER_ADMIN"] as const).filter(
    (r) => ROLE_HIERARCHY[r] < ROLE_HIERARCHY[callerRole],
  );

  const handleGrant = async (userId: string) => {
    const role = grantRole[userId];
    if (!role) return;
    setGranting(userId);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to grant role");
      setSearchQuery("");
      setSearchResults([]);
      setGrantRole({});
      await fetchStaff();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to grant role");
    } finally {
      setGranting(null);
    }
  };

  const handleChangeRole = async (userId: string) => {
    const role = changeRole[userId];
    if (!role) return;
    setSaving(userId);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to change role");
      await fetchStaff();
      setChangeRole((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to change role");
    } finally {
      setSaving(null);
    }
  };

  const handleRevoke = async (userId: string) => {
    setSaving(userId);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/team", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to revoke role");
      await fetchStaff();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to revoke role");
    } finally {
      setSaving(null);
    }
  };

  const canActOn = (member: StaffMember) => {
    if (member.id === currentUserId) return false;
    return ROLE_HIERARCHY[member.role] < ROLE_HIERARCHY[callerRole];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#EFEFEF]">Team & Access</h1>
        <p className="text-[#909090] text-sm mt-0.5">Manage staff roles and permissions</p>
      </div>

      {/* Global action error */}
      {actionError && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-[4px] bg-red-950/25 border border-red-800/50 text-red-400 text-sm">
          <span className="flex-1">{actionError}</span>
          <button onClick={() => setActionError(null)} className="flex-shrink-0 mt-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search / Grant */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Grant Role</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative max-w-sm">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4A4A4A]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full ps-8 pe-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-all"
            />
          </div>

          {searchLoading && (
            <div className="flex items-center gap-2 text-[#4A4A4A] text-sm py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Searching...
            </div>
          )}

          {searchError && (
            <p className="text-sm text-[#CC4444]">{searchError}</p>
          )}

          {!searchLoading && searchResults.length > 0 && (
            <div className="border border-[#1E1E1E] rounded-[6px] divide-y divide-[#1A1A1A] overflow-hidden">
              {searchResults.map((user) => {
                const alreadyStaff = staff.some((s) => s.id === user.id);
                const isMe = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 px-4 py-3 bg-[#0E0E0E]"
                  >
                    <Avatar name={user.name} image={user.image} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#EFEFEF] truncate">
                        {user.name || "—"}
                        {isMe && (
                          <span className="ms-1.5 text-xs text-[#4A4A4A]">(you)</span>
                        )}
                      </p>
                      <p className="text-xs text-[#4A4A4A] truncate">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-xs font-medium ${roleBadge(user.role)}`}
                      >
                        <RoleIcon role={user.role} />
                        {ROLE_LABELS[user.role]}
                      </span>
                      {!isMe && grantableRoles.length > 0 && (
                        <>
                          <select
                            value={grantRole[user.id] ?? ""}
                            onChange={(e) =>
                              setGrantRole((prev) => ({
                                ...prev,
                                [user.id]: e.target.value as UserRole,
                              }))
                            }
                            className="px-2 py-1.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-xs focus:outline-none focus:border-[#404040]"
                          >
                            <option value="" disabled className="bg-[#0E0E0E]">
                              {alreadyStaff ? "Change to..." : "Assign role..."}
                            </option>
                            {grantableRoles.map((r) => (
                              <option key={r} value={r} className="bg-[#0E0E0E]">
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleGrant(user.id)}
                            disabled={!grantRole[user.id] || granting === user.id}
                            className="px-3 py-1.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-xs font-medium hover:bg-[#E0E0E0] disabled:opacity-40 transition-all"
                          >
                            {granting === user.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              "Grant"
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!searchLoading && searchQuery.trim() && searchResults.length === 0 && !searchError && (
            <p className="text-sm text-[#4A4A4A] py-1">No users found.</p>
          )}

          {grantableRoles.length === 0 && (
            <p className="text-xs text-[#4A4A4A]">
              Your role does not permit granting roles to other users.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Staff list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Staff Members
            {!staffLoading && (
              <span className="ms-2 text-[#4A4A4A] font-normal">{staff.length}</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {staffLoading ? (
            <div className="flex items-center justify-center py-14">
              <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
            </div>
          ) : staffError ? (
            <div className="flex flex-col items-center gap-2 py-14 text-[#CC4444] text-sm">
              <p>{staffError}</p>
              <button
                onClick={fetchStaff}
                className="text-xs text-[#4A4A4A] hover:text-[#EFEFEF] underline transition-colors"
              >
                Retry
              </button>
            </div>
          ) : staff.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-14 text-[#4A4A4A]">
              <Users className="w-8 h-8" />
              <p className="text-sm">No staff members yet</p>
            </div>
          ) : (
            <div className="divide-y divide-[#141414]">
              {staff.map((member) => {
                const isMe = member.id === currentUserId;
                const canAct = canActOn(member);
                const pendingRole = changeRole[member.id];
                const isDirty = pendingRole !== undefined && pendingRole !== member.role;

                return (
                  <div
                    key={member.id}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-[#0A0A0A] transition-colors"
                  >
                    <Avatar name={member.name} image={member.image} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-[#EFEFEF] truncate">
                          {member.name || "—"}
                        </p>
                        {isMe && (
                          <span className="text-xs text-[#4A4A4A] flex-shrink-0">
                            (you)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4A4A4A] truncate">{member.email}</p>
                      <p className="text-[11px] text-[#3A3A3A] mt-0.5">
                        Since{" "}
                        {new Date(member.createdAt).toLocaleDateString("en", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {canAct ? (
                        <>
                          <select
                            value={pendingRole ?? member.role}
                            onChange={(e) =>
                              setChangeRole((prev) => ({
                                ...prev,
                                [member.id]: e.target.value as UserRole,
                              }))
                            }
                            disabled={saving === member.id}
                            className="px-2 py-1.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-xs focus:outline-none focus:border-[#404040] disabled:opacity-40"
                          >
                            {(["SALES", "MANAGER", "MASTER_ADMIN"] as const)
                              .filter((r) => ROLE_HIERARCHY[r] < ROLE_HIERARCHY[callerRole])
                              .map((r) => (
                                <option key={r} value={r} className="bg-[#0E0E0E]">
                                  {ROLE_LABELS[r]}
                                </option>
                              ))}
                          </select>

                          {isDirty && (
                            <button
                              onClick={() => handleChangeRole(member.id)}
                              disabled={saving === member.id}
                              className="px-3 py-1.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-xs font-medium hover:bg-[#E0E0E0] disabled:opacity-40 transition-all"
                            >
                              {saving === member.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                "Save"
                              )}
                            </button>
                          )}

                          <button
                            onClick={() => handleRevoke(member.id)}
                            disabled={saving === member.id}
                            title="Revoke role"
                            className="flex items-center justify-center w-7 h-7 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] hover:text-[#CC4444] hover:border-[#CC4444]/30 hover:bg-red-950/20 disabled:opacity-40 transition-all"
                          >
                            {saving === member.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <X className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </>
                      ) : (
                        <span
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-xs font-medium ${roleBadge(member.role)}`}
                        >
                          <RoleIcon role={member.role} />
                          {ROLE_LABELS[member.role]}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role descriptions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Role Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(["MASTER_ADMIN", "MANAGER", "SALES"] as const).map((role) => (
            <div key={role} className="flex items-start gap-3">
              <span
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-xs font-medium flex-shrink-0 mt-0.5 ${roleBadge(role)}`}
              >
                <RoleIcon role={role} />
                {ROLE_LABELS[role]}
              </span>
              <p className="text-xs text-[#4A4A4A] leading-relaxed">
                {ROLE_DESCRIPTIONS[role]}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
