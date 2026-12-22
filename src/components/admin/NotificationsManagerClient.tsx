"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { Plus, Download, Upload, Search, CheckSquare, Edit3 } from "lucide-react";
import { ArchiveSchedulePanel } from "@/components/admin/ArchiveSchedulePanel";

interface NotificationListItem {
  id: string;
  title: string;
  slug: string;
  jurisdiction_level: string;
  publication_status: string;
  lifecycle_status: string;
  total_vacancies: number | null;
  application_closing_date: string | null;
  source_organisation_name: string | null;
  archived_at?: string | null;
  auto_archived?: boolean;
}

export function NotificationsManagerClient() {
  const [items, setItems] = useState<NotificationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [importReport, setImportReport] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/notifications");
    const json = await res.json();
    if (res.ok) setItems(json.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function applyBulkStatus(publication_status: string) {
    if (selectedIds.length === 0) return;
    setMessage(null);
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "bulk_status", ids: selectedIds, publication_status }),
    });
    const json = await res.json();
    if (res.ok) {
      const skipped: string[] = json.skipped ?? [];
      setMessage(
        `Updated ${json.updated} notification(s) to ${publication_status}.` +
          (skipped.length
            ? ` Not published (missing the official PDF or summary, or an AI draft still waiting for Verify): ${skipped.join("; ")}.`
            : "")
      );
      setSelectedIds([]);
      await load();
    } else {
      setMessage(json.error ?? "Bulk update failed.");
    }
  }

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) {
      setImportReport("CSV must contain a header row and at least one data row.");
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const rows = lines.slice(1).map((line) => {
      const cells = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cells[idx] ?? "";
      });
      return obj;
    });

    const res = await fetch("/api/admin/notifications/csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows, skipInvalid: true }),
    });
    const json = await res.json();
    setImportReport(
      `Imported ${json.imported ?? 0} draft(s). ${json.errors?.length ? `Errors: ${JSON.stringify(json.errors)}` : "No row errors."}`
    );
    await load();
  }

  const filtered = items.filter((item) => {
    // Auto-archived notifications stay "published" (their page is still readable) but count as archived here.
    const effectiveStatus = item.publication_status === "published" && item.archived_at ? "archived" : item.publication_status;
    if (statusFilter !== "all" && effectiveStatus !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.source_organisation_name ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Government Notifications</h1>
          <p className="text-sm text-slate-500">Create, verify, schedule, publish, and track official recruitment updates.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/admin/notifications/csv"
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Import CSV Drafts
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>
          <Link
            href="/admin/notifications/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" /> New Notification
          </Link>
        </div>
      </div>

      {message && <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-900">{message}</div>}
      {importReport && <div className="rounded-lg bg-slate-100 border border-slate-300 p-3 text-xs text-slate-800">{importReport}</div>}

      <ArchiveSchedulePanel onChanged={load} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or organisation..."
              className="rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="under_review">Under Review</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-600">{selectedIds.length} selected:</span>
            <button type="button" onClick={() => applyBulkStatus("published")} className="rounded bg-emerald-600 text-white px-2.5 py-1 font-medium cursor-pointer">
              Bulk Publish
            </button>
            <button type="button" onClick={() => applyBulkStatus("archived")} className="rounded bg-slate-700 text-white px-2.5 py-1 font-medium cursor-pointer">
              Bulk Archive
            </button>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-3 py-3 w-10"><CheckSquare className="h-4 w-4" /></th>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Level</th>
              <th className="px-4 py-3 font-semibold">Publication</th>
              <th className="px-4 py-3 font-semibold">Lifecycle</th>
              <th className="px-4 py-3 font-semibold">Closing Date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading notifications...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No notifications found. Create your first verified notification.</td></tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500">/notifications/{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 uppercase text-xs font-medium text-slate-600">{item.jurisdiction_level}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      item.publication_status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"
                    }`}>
                      {item.publication_status.replace("_", " ")}
                    </span>
                    {item.publication_status === "published" && item.archived_at && (
                      <span className="ml-1.5 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                        {item.auto_archived ? "Auto-archived" : "Archived"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 capitalize">{item.lifecycle_status.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.application_closing_date ?? "TBA"}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <Link
                        href={item.publication_status === "published" ? `/admin/intake/update/${item.id}` : `/admin/intake/verify/${item.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        {item.publication_status === "published" ? "Update from source" : "Verify"}
                      </Link>
                      <Link
                        href={`/admin/notifications/${item.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
