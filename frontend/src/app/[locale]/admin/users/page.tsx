"use client";

import * as React from "react";
import { Search, GraduationCap, ArrowUpDown, ExternalLink, Loader2, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";
import { LocaleLink } from "@/components/ui/LocaleLink";

interface User {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  company: string | null;
  preferredLocale: string | null;
  isStudent: boolean;
  studentVerifiedAt: string | null;
  createdAt: string;
  _count: { orders: number };
  totalSpend?: number;
}

type SortKey = "name" | "email" | "orders" | "spend" | "joined";
type SortDir = "asc" | "desc";

function SortIcon({ active }: { active: boolean }) {
  return (
    <ArrowUpDown className={`w-3 h-3 ms-1 inline transition-colors ${active ? "text-[#EFEFEF]" : "text-[#3A3A3A]"}`} />
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [sortKey, setSortKey] = React.useState<SortKey>("joined");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [filterStudent, setFilterStudent] = React.useState<"all" | "student" | "non-student">("all");

  React.useEffect(() => {
    fetch("/api/admin/users-list")
      .then((r) => r.json())
      .then((data) => { setUsers(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = users
    .filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch = !q || (u.name?.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone?.includes(q) || u.company?.toLowerCase().includes(q));
      const matchesFilter = filterStudent === "all" || (filterStudent === "student" ? u.isStudent : !u.isStudent);
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      if (sortKey === "name") { av = a.name || ""; bv = b.name || ""; }
      else if (sortKey === "email") { av = a.email; bv = b.email; }
      else if (sortKey === "orders") { av = a._count.orders; bv = b._count.orders; }
      else if (sortKey === "spend") { av = a.totalSpend ?? 0; bv = b.totalSpend ?? 0; }
      else if (sortKey === "joined") { av = a.createdAt; bv = b.createdAt; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const studentCount = users.filter((u) => u.isStudent).length;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Users</h1>
          <p className="text-[#909090] text-sm">{users.length} registered · {studentCount} students</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4A4A4A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full ps-8 pe-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-all"
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "student", "non-student"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterStudent(f)}
              className={`px-3 py-2 text-xs rounded-[4px] border transition-all capitalize ${filterStudent === f ? "bg-[#1A1A1A] border-[#404040] text-[#EFEFEF]" : "border-[#1E1E1E] text-[#4A4A4A] hover:text-[#909090] hover:border-[#2A2A2A]"}`}
            >
              {f === "all" ? "All" : f === "student" ? "Students" : "Non-Students"}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-[#4A4A4A]">
              <Users className="w-8 h-8" />
              <p>{search ? "No users match your search" : "No users yet"}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button onClick={() => handleSort("name")} className="hover:text-[#EFEFEF] transition-colors">
                      Name <SortIcon active={sortKey === "name"} />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("email")} className="hover:text-[#EFEFEF] transition-colors">
                      Email <SortIcon active={sortKey === "email"} />
                    </button>
                  </TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("orders")} className="hover:text-[#EFEFEF] transition-colors">
                      Orders <SortIcon active={sortKey === "orders"} />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("spend")} className="hover:text-[#EFEFEF] transition-colors">
                      Total Spend <SortIcon active={sortKey === "spend"} />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("joined")} className="hover:text-[#EFEFEF] transition-colors">
                      Joined <SortIcon active={sortKey === "joined"} />
                    </button>
                  </TableHead>
                  <TableHead aria-label="Actions" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium text-[#EFEFEF]">{user.name || "—"}</TableCell>
                    <TableCell className="text-[#909090]">{user.email}</TableCell>
                    <TableCell className="text-[#909090] font-mono text-xs">{user.phone || "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {user.isStudent && (
                          <span className="flex items-center gap-1 text-xs bg-blue-950/30 border border-blue-800/30 text-blue-400 px-1.5 py-0.5 rounded-[3px]">
                            <GraduationCap className="w-3 h-3" /> Student
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#151515] text-[#909090] text-xs font-medium border border-[#2A2A2A]">
                        {user._count.orders}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-[#EFEFEF]">
                      {user.totalSpend ? `${user.totalSpend.toFixed(0)} EGP` : "—"}
                    </TableCell>
                    <TableCell className="text-[#909090] text-sm">
                      {new Date(user.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                    </TableCell>
                    <TableCell>
                      <LocaleLink
                        href={`/admin/users/${user.id}`}
                        className="flex items-center gap-1 text-xs text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </LocaleLink>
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
