"use client";

import * as React from "react";
import { GraduationCap, Check, X, ExternalLink, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

interface StudentUser {
  id: string;
  name: string | null;
  email: string;
  isStudent: boolean;
  studentVerifiedAt: string | null;
  idImageUrl: string | null;
}

export default function AdminStudentVerificationsPage() {
  const [users, setUsers] = React.useState<StudentUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [actioning, setActioning] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    const res = await fetch("/api/admin/student-verifications");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }, []);

  React.useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    setActioning(id);
    const res = await fetch(`/api/admin/student-verifications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      if (action === "approve") {
        setUsers((prev) => prev.map((u) =>
          u.id === id ? { ...u, isStudent: true, studentVerifiedAt: new Date().toISOString() } : u
        ));
      } else {
        // Remove rejected user from list (ID cleared)
        setUsers((prev) => prev.filter((u) => u.id !== id));
      }
    }
    setActioning(null);
  };

  const pending = users.filter((u) => !u.isStudent);
  const verified = users.filter((u) => u.isStudent);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#EFEFEF]">Student Verifications</h1>
        <p className="text-[#909090]">
          {pending.length} pending · {verified.length} verified
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-[#4A4A4A]">
              <GraduationCap className="w-8 h-8" />
              <p>No student ID submissions yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verified At</TableHead>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <p className="text-[#EFEFEF] font-medium">{user.name || "N/A"}</p>
                        <p className="text-xs text-[#4A4A4A]">{user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isStudent ? "success" : "warning"}>
                        {user.isStudent ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[#909090]">
                      {user.studentVerifiedAt
                        ? new Date(user.studentVerifiedAt).toLocaleDateString("en", {
                            month: "short", day: "numeric", year: "numeric",
                          })
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {user.idImageUrl ? (
                        <a
                          href={user.idImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-[#909090] hover:text-[#EFEFEF] transition-colors"
                        >
                          View ID <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#4A4A4A]">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {!user.isStudent ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAction(user.id, "approve")}
                            disabled={actioning === user.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#66BB66] hover:bg-[#0F2A0F] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                          >
                            {actioning === user.id
                              ? <Loader2 className="w-3 h-3 animate-spin" />
                              : <Check className="w-3 h-3" />}
                            Approve
                          </button>
                          <button
                            onClick={() => handleAction(user.id, "reject")}
                            disabled={actioning === user.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-[4px] bg-[#1A0A0A] border border-[#3A1A1A] text-[#CC4444] hover:bg-[#2A0F0F] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                          >
                            {actioning === user.id
                              ? <Loader2 className="w-3 h-3 animate-spin" />
                              : <X className="w-3 h-3" />}
                            Reject
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAction(user.id, "reject")}
                          disabled={actioning === user.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-[4px] bg-[#1A0A0A] border border-[#3A1A1A] text-[#CC4444] hover:bg-[#2A0F0F] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        >
                          {actioning === user.id
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <X className="w-3 h-3" />}
                          Revoke
                        </button>
                      )}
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
