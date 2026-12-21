"use client";

import { useState, useEffect, useCallback } from "react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { slugify } from "@/lib/seo/metadata";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";

export interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "textarea" | "richtext" | "select" | "checkbox" | "number" | "date" | "url" | "slug";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface GenericCrudManagerProps {
  entityKey: string;
  title: string;
  subtitle: string;
  fields: FieldConfig[];
  displayColumns: { key: string; label: string }[];
  slugSourceKey?: string;
  allowCreate?: boolean;
  allowDelete?: boolean;
}

export function GenericCrudManager({
  entityKey,
  title,
  subtitle,
  fields,
  displayColumns,
  slugSourceKey = "title",
  allowCreate = true,
  allowDelete = true,
}: GenericCrudManagerProps) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/entities/${entityKey}`);
      const json = await res.json();
      if (res.ok) {
        setItems(json.items ?? []);
      } else {
        setError(json.error ?? "Failed to load records.");
      }
    } catch {
      setError("Failed to reach server.");
    } finally {
      setLoading(false);
    }
  }, [entityKey]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  function openNew() {
    const empty: Record<string, unknown> = {};
    fields.forEach((f) => {
      if (f.type === "checkbox") empty[f.key] = false;
      else if (f.type === "select" && f.options?.[0]) empty[f.key] = f.options[0].value;
      else empty[f.key] = "";
    });
    setEditingItem(empty);
    setIsNew(true);
    setError(null);
  }

  function openEdit(item: Record<string, unknown>) {
    setEditingItem({ ...item });
    setIsNew(false);
    setError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    setError(null);

    const payload: Record<string, unknown> = {};
    if (!isNew && editingItem.id) {
      payload.id = editingItem.id;
    }

    fields.forEach((f) => {
      const val = editingItem[f.key];
      if (f.type === "number") {
        payload[f.key] = val === "" || val === null || val === undefined ? null : Number(val);
      } else if (f.type === "checkbox") {
        payload[f.key] = Boolean(val);
      } else {
        payload[f.key] = val === "" ? null : val;
      }
    });

    try {
      const res = await fetch(`/api/admin/entities/${entityKey}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to save.");
        setSaving(false);
        return;
      }
      setEditingItem(null);
      await loadItems();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this record? This action is logged.")) return;
    const res = await fetch(`/api/admin/entities/${entityKey}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadItems();
    } else {
      const json = await res.json();
      setError(json.error ?? "Delete failed.");
    }
  }

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return displayColumns.some((col) => String(item[col.key] ?? "").toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {allowCreate && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Create New
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">{error}</div>
      )}

      {/* Search bar */}
      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search records..."
          className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              {displayColumns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-semibold">{col.label}</th>
              ))}
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={displayColumns.length + 1} className="px-4 py-8 text-center text-slate-500">
                  Loading records...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={displayColumns.length + 1} className="px-4 py-8 text-center text-slate-500">
                  No records found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={String(item.id)} className="hover:bg-slate-50/70">
                  {displayColumns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-slate-800 max-w-xs truncate">
                      {typeof item[col.key] === "boolean"
                        ? item[col.key]
                          ? "Yes"
                          : "No"
                        : String(item[col.key] ?? "—")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(String(item.id))}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Editor */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {isNew ? `New ${title}` : `Edit ${title}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {fields.map((field) => {
                const value = editingItem[field.key];
                if (field.type === "richtext") {
                  return (
                    <RichTextEditor
                      key={field.key}
                      label={field.label}
                      value={String(value ?? "")}
                      onChange={(next) => setEditingItem((prev) => (prev ? { ...prev, [field.key]: next } : prev))}
                      rows={6}
                    />
                  );
                }

                if (field.type === "checkbox") {
                  return (
                    <label key={field.key} className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(e) =>
                          setEditingItem((prev) => (prev ? { ...prev, [field.key]: e.target.checked } : prev))
                        }
                      />
                      {field.label}
                    </label>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-slate-700 mb-1 whitespace-pre-line">{field.label}</label>
                      <select
                        required={field.required}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setEditingItem((prev) => (prev ? { ...prev, [field.key]: e.target.value } : prev))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        {(field.options ?? []).map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-slate-700 mb-1 whitespace-pre-line">{field.label}</label>
                      <textarea
                        rows={3}
                        required={field.required}
                        value={String(value ?? "")}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setEditingItem((prev) => (prev ? { ...prev, [field.key]: e.target.value } : prev))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-slate-700 mb-1 whitespace-pre-line">{field.label}</label>
                    <input
                      type={field.type === "slug" ? "text" : field.type}
                      required={field.required}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingItem((prev) => {
                          if (!prev) return prev;
                          const next = { ...prev, [field.key]: field.type === "slug" ? slugify(val) : val };
                          if (isNew && field.key === slugSourceKey && "slug" in next && !next.slug) {
                            next.slug = slugify(val);
                          }
                          return next;
                        });
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                );
              })}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#059669] hover:bg-[#047857] text-white px-5 py-2 text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
