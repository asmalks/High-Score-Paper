"use client";

import { useState, useEffect, useCallback } from "react";
import { UserPlus, ShieldCheck } from "lucide-react";

interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  mfa_required: boolean;
  admin_roles?: { slug: string; name: string };
  admin_permissions?: {
    can_publish: boolean;
    can_archive: boolean;
    can_manage_leads: boolean;
    can_manage_ads: boolean;
    can_manage_seo: boolean;
    can_manage_homepage: boolean;
  };
}

export function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role_slug: "content_manager",
    can_publish: false,
    can_archive: false,
    can_manage_leads: true,
    can_manage_ads: false,
    can_manage_seo: true,
    can_manage_homepage: false,
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    const json = await res.json();
    if (res.ok) setUsers(json.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ?? "Failed to create user.");
      return;
    }
    setMsg(`Created ${form.role_slug} account for ${form.email}.`);
    setForm({ ...form, full_name: "", email: "", password: "" });
    await loadUsers();
  }

  async function togglePermission(user: AdminUserRow, permKey: string, nextVal: boolean) {
    const currentPerms = user.admin_permissions ?? {
      can_publish: false,
      can_archive: false,
      can_manage_leads: true,
      can_manage_ads: false,
      can_manage_seo: true,
      can_manage_homepage: false,
    };

    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: user.id,
        permissions: { ...currentPerms, [permKey]: nextVal },
      }),
    });
    await loadUsers();
  }

  async function toggleActive(user: AdminUserRow) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id, is_active: !user.is_active }),
    });
    await loadUsers();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Users &amp; Permissions</h1>
        <p className="text-sm text-slate-500">
          Strictly two initial roles: <strong>Super Admin</strong> (MFA enforced) and <strong>Content Manager</strong> with configurable publishing permissions.
        </p>
      </div>

      {/* Create Admin Form */}
      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-[#1e3a8a]" /> Provision New Administrator
        </h2>
        {msg && <div className="rounded-lg bg-slate-100 border border-slate-200 p-3 text-sm text-slate-800">{msg}</div>}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="email" required placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="password" required minLength={12} placeholder="Strong Password (12+ chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.role_slug} onChange={(e) => setForm({ ...form, role_slug: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
            <option value="content_manager">Content Manager</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
        {form.role_slug === "content_manager" && (
          <div className="flex flex-wrap gap-4 text-xs text-slate-700 pt-1">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.can_publish} onChange={(e) => setForm({ ...form, can_publish: e.target.checked })} /> Can Publish Directly</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.can_archive} onChange={(e) => setForm({ ...form, can_archive: e.target.checked })} /> Can Archive / Delete</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.can_manage_leads} onChange={(e) => setForm({ ...form, can_manage_leads: e.target.checked })} /> Can View &amp; Export Leads</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.can_manage_ads} onChange={(e) => setForm({ ...form, can_manage_ads: e.target.checked })} /> Can Manage Ads</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.can_manage_homepage} onChange={(e) => setForm({ ...form, can_manage_homepage: e.target.checked })} /> Can Manage Homepage</label>
          </div>
        )}
        <button type="submit" className="rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2 text-sm font-semibold cursor-pointer">
          Create Admin Account
        </button>
      </form>

      {/* Existing Users Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Publish</th>
              <th className="px-4 py-3">Archive</th>
              <th className="px-4 py-3">Leads</th>
              <th className="px-4 py-3">Ads</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading admin users...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No admin users found.</td></tr>
            ) : (
              users.map((u) => {
                const isSuper = u.admin_roles?.slug === "super_admin";
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{u.full_name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#1e3a8a]" />
                        {u.admin_roles?.name ?? "Admin"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isSuper ? "All" : <input type="checkbox" checked={Boolean(u.admin_permissions?.can_publish)} onChange={(e) => togglePermission(u, "can_publish", e.target.checked)} />}
                    </td>
                    <td className="px-4 py-3">
                      {isSuper ? "All" : <input type="checkbox" checked={Boolean(u.admin_permissions?.can_archive)} onChange={(e) => togglePermission(u, "can_archive", e.target.checked)} />}
                    </td>
                    <td className="px-4 py-3">
                      {isSuper ? "All" : <input type="checkbox" checked={Boolean(u.admin_permissions?.can_manage_leads)} onChange={(e) => togglePermission(u, "can_manage_leads", e.target.checked)} />}
                    </td>
                    <td className="px-4 py-3">
                      {isSuper ? "All" : <input type="checkbox" checked={Boolean(u.admin_permissions?.can_manage_ads)} onChange={(e) => togglePermission(u, "can_manage_ads", e.target.checked)} />}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer ${
                          u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                        }`}
                      >
                        {u.is_active ? "Active" : "Suspended"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
