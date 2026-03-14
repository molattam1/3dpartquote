"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, GraduationCap, Save, Loader2, Trash2, ShoppingCart,
  Mail, Phone, Building2, MapPin, Globe, Check, X, AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { getOrderStatusVariant } from "@/lib/order-status";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  _count: { items: number };
}

interface UserDetail {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  company: string | null;
  preferredLocale: string | null;
  isStudent: boolean;
  studentVerifiedAt: string | null;
  createdAt: string;
  addressCity: string | null;
  addressArea: string | null;
  addressStreet: string | null;
  addressBuilding: string | null;
  addressFloor: string | null;
  addressApartment: string | null;
  orders: Order[];
  _count: { orders: number; quotes: number; files: number };
}

const GOVERNORATE_KEYS = [
  "cairo", "giza", "alexandria", "qalyubia", "dakahlia", "sharqia", "monufia",
  "gharbia", "kafrElSheikh", "beheira", "damietta", "portSaid", "ismailia",
  "suez", "northSinai", "southSinai", "redSea", "newValley", "matrouh",
  "fayoum", "beniSuef", "minya", "assiut", "sohag", "qena", "luxor", "aswan",
];

export default function AdminUserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";

  const [user, setUser] = React.useState<UserDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    phone: "",
    company: "",
    preferredLocale: "en",
    addressCity: "",
    addressArea: "",
    addressStreet: "",
    addressBuilding: "",
    addressFloor: "",
    addressApartment: "",
  });

  React.useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setUser(data);
        setForm({
          name: data.name || "",
          phone: data.phone || "",
          company: data.company || "",
          preferredLocale: data.preferredLocale || "en",
          addressCity: data.addressCity || "",
          addressArea: data.addressArea || "",
          addressStreet: data.addressStreet || "",
          addressBuilding: data.addressBuilding || "",
          addressFloor: data.addressFloor || "",
          addressApartment: data.addressApartment || "",
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSuccess(false);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const updated = await res.json();
      setUser((prev) => prev ? { ...prev, ...updated } : prev);
      setSuccess(true);
    } else {
      const data = await res.json();
      setError(data.error || "Failed to save");
    }
    setSaving(false);
  };

  const handleToggleStudent = async () => {
    if (!user) return;
    const newVal = !user.isStudent;
    const confirmed = newVal
      ? confirm("Grant student discount to this user?")
      : confirm("Revoke student status from this user?");
    if (!confirmed) return;

    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isStudent: newVal }),
    });
    if (res.ok) {
      const updated = await res.json();
      setUser((prev) => prev ? { ...prev, isStudent: updated.isStudent, studentVerifiedAt: updated.studentVerifiedAt } : prev);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Permanently delete this user and all their data? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push(`/admin/users`);
    } else {
      setDeleting(false);
    }
  };

  const totalSpend = user?.orders.filter((o) => o.paymentStatus === "PAID").reduce((sum, o) => sum + o.totalAmount, 0) ?? 0;

  const field = (label: string, name: keyof typeof form, placeholder?: string) => (
    <div>
      <label className="block text-xs text-[#909090] mb-1">{label}</label>
      <input
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-all"
      />
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-32 text-[#4A4A4A]">
        <p>User not found.</p>
        <LocaleLink href="/admin/users" className="text-sm text-[#909090] hover:text-[#EFEFEF] mt-2 inline-block">← Back to Users</LocaleLink>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <LocaleLink href="/admin/users" className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </LocaleLink>
          <div>
            <h1 className="text-xl font-bold text-[#EFEFEF]">{user.name || "Unnamed User"}</h1>
            <p className="text-[#909090] text-sm flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3 h-3" /> {user.email}
            </p>
          </div>
          {user.isStudent && (
            <span className="flex items-center gap-1 text-xs bg-blue-950/30 border border-blue-800/30 text-blue-400 px-2 py-1 rounded-[4px]">
              <GraduationCap className="w-3.5 h-3.5" /> Student
            </span>
          )}
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-[4px] bg-red-950/20 border border-red-800/30 text-red-400 hover:bg-red-950/40 disabled:opacity-50 transition-all"
        >
          {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          Delete User
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: user._count.orders, icon: ShoppingCart },
          { label: "Total Spend (Paid)", value: `${totalSpend.toFixed(0)} EGP`, icon: ShoppingCart },
          { label: "Saved Quotes", value: user._count.quotes, icon: ShoppingCart },
          { label: "Uploaded Files", value: user._count.files, icon: ShoppingCart },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-[#909090] mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-[#EFEFEF]">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <p className="text-xs text-red-400 bg-red-950/20 border border-red-800/30 rounded-[3px] px-3 py-2">{error}</p>
            )}
            {success && (
              <p className="text-xs text-green-400 bg-green-950/20 border border-green-800/30 rounded-[3px] px-3 py-2 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> Saved successfully
              </p>
            )}

            {field("Full Name", "name")}
            <div>
              <label className="block text-xs text-[#909090] mb-1">Email</label>
              <input value={user.email} disabled className="w-full px-3 py-2 rounded-[4px] bg-[#0A0A0A] border border-[#1A1A1A] text-[#4A4A4A] text-sm cursor-not-allowed" />
            </div>
            {field("Phone", "phone", "+201xxxxxxxxx")}
            {field("Company", "company")}
            <div>
              <label className="block text-xs text-[#909090] mb-1">Preferred Locale</label>
              <select name="preferredLocale" value={form.preferredLocale} onChange={handleChange}
                className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]">
                {["en", "ar", "de", "es", "fr", "ru", "zh"].map((l) => (
                  <option key={l} value={l} className="bg-[#0E0E0E]">{l.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div className="pt-1 border-t border-[#1A1A1A] space-y-3">
              <p className="text-xs text-[#909090] font-medium flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Address</p>
              <div>
                <label className="block text-xs text-[#909090] mb-1">City / Governorate</label>
                <select name="addressCity" value={form.addressCity} onChange={handleChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]">
                  <option value="" className="bg-[#0E0E0E]">— Select city —</option>
                  {GOVERNORATE_KEYS.map((k) => (
                    <option key={k} value={k} className="bg-[#0E0E0E]">{k.charAt(0).toUpperCase() + k.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {field("Area", "addressArea", "e.g. Maadi")}
                {field("Street", "addressStreet", "Street name")}
                {field("Building", "addressBuilding")}
                {field("Floor", "addressFloor")}
              </div>
              {field("Apartment", "addressApartment")}
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E8E8E8] disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save Changes
            </button>
          </CardContent>
        </Card>

        {/* Admin controls */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Admin Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Account info */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#909090] flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Locale</span>
                  <span className="text-[#EFEFEF] uppercase font-mono">{user.preferredLocale || "en"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#909090]">Joined</span>
                  <span className="text-[#EFEFEF]">{new Date(user.createdAt).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#909090] flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</span>
                    <span className="text-[#EFEFEF] font-mono text-xs">{user.phone}</span>
                  </div>
                )}
                {user.company && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#909090] flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Company</span>
                    <span className="text-[#EFEFEF]">{user.company}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-[#1A1A1A] pt-4">
                <p className="text-xs text-[#909090] mb-3 font-medium">Student Discount</p>
                <div className="flex items-center justify-between p-3 rounded-[4px] border border-[#1E1E1E] bg-[#0A0A0A]">
                  <div>
                    <p className="text-sm text-[#EFEFEF] font-medium">{user.isStudent ? "Student Verified" : "Not a Student"}</p>
                    {user.studentVerifiedAt && (
                      <p className="text-xs text-[#4A4A4A]">Verified {new Date(user.studentVerifiedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</p>
                    )}
                  </div>
                  <button
                    onClick={handleToggleStudent}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-[4px] border transition-all ${user.isStudent
                      ? "bg-red-950/20 border-red-800/30 text-red-400 hover:bg-red-950/40"
                      : "bg-green-950/20 border-green-800/30 text-green-400 hover:bg-green-950/40"}`}
                  >
                    {user.isStudent ? <><X className="w-3 h-3" /> Revoke</> : <><Check className="w-3 h-3" /> Grant</>}
                  </button>
                </div>
              </div>

              <div className="border-t border-[#1A1A1A] pt-4">
                <p className="text-xs text-[#909090] mb-3 font-medium flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> Danger Zone
                </p>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-[4px] bg-red-950/20 border border-red-800/30 text-red-400 text-sm hover:bg-red-950/40 disabled:opacity-50 transition-all"
                >
                  {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  Delete Account & All Data
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Order history */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" /> Order History ({user._count.orders})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user.orders.length === 0 ? (
            <p className="text-[#4A4A4A] text-center py-8 text-sm">No orders yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {user.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <LocaleLink href={`/admin/orders/${order.id}`} className="text-[#EFEFEF] hover:text-[#909090] font-medium transition-colors text-sm">
                        {order.orderNumber}
                      </LocaleLink>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getOrderStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-xs text-[#909090]">{order.paymentMethod.replace("_", " ")}</p>
                        <Badge variant={order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "FAILED" ? "danger" : "warning"} className="mt-0.5">
                          {order.paymentStatus}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{order._count.items}</TableCell>
                    <TableCell className="font-mono text-sm">{order.totalAmount.toFixed(2)} {order.currency}</TableCell>
                    <TableCell className="text-[#909090] text-sm">
                      {new Date(order.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
