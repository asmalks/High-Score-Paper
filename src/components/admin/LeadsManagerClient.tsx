"use client";

import { useState, useEffect, useCallback } from "react";
import { Download, Search } from "lucide-react";

interface LeadRow {
  id: string;
  name: string;
  mobile_number: string;
  email: string | null;
  target_exam_text: string;
  qualification: string | null;
  state_name: string | null;
  source_page: string;
  utm_campaign: string | null;
  consent_given: boolean;
  follow_up_status: string;
  integration_status: string;
  created_at: string;
}

export function LeadsManagerClient() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/entities/leads");
    const json = await res.json();
    if (res.ok) setLeads(json.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  async function updateStatus(id: string, follow_up_status: string) {
    await fetch("/api/admin/entities/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, follow_up_status }),
    });
    await loadLeads();
  }

  const filtered = leads.filter((l) => {
    if (statusFilter !== "all" && l.follow_up_status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.name.toLowerCase().includes(q) ||
        l.mobile_number.includes(q) ||
        l.target_exam_text.toLowerCase().includes(q) ||
        l.source_page.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lead Management</h1>
          <p className="text-sm text-slate-500">Protected aspirant enquiries with consent timestamps, source page tracking, and authorised export.</p>
        </div>
        <a
          href="/api/admin/leads/export"
          download
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2 text-sm font-semibold"
        >
          <Download className="h-4 w-4" /> Export Leads CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, exam, page..."
            className="rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="all">All Follow-up Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="enrolled">Enrolled</option>
          <option value="closed">Closed</option>
          <option value="spam">Spam</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name &amp; Contact</th>
              <th className="px-4 py-3">Target Exam</th>
              <th className="px-4 py-3">Source Page</th>
              <th className="px-4 py-3">Consent</th>
              <th className="px-4 py-3">CRM Sync</th>
              <th className="px-4 py-3">Follow-up Status</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading leads...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No leads captured yet.</td></tr>
            ) : (
              filtered.map((lead) => (
                <tr key={lead.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{lead.name}</div>
                    <div className="text-xs text-slate-600">{lead.mobile_number} {lead.email ? `• ${lead.email}` : ""}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-800">{lead.target_exam_text}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-[180px] truncate">{lead.source_page}</td>
                  <td className="px-4 py-3 text-xs">{lead.consent_given ? "Verified" : "No"}</td>
                  <td className="px-4 py-3 text-xs capitalize text-slate-600">{lead.integration_status.replace("_", " ")}</td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.follow_up_status}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="closed">Closed</option>
                      <option value="spam">Spam</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{new Date(lead.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
