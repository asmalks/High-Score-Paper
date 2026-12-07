"use client";

import { useState, useEffect, useCallback } from "react";
import { Upload, Copy, Check, FileText, Image as ImageIcon } from "lucide-react";

interface MediaAsset {
  id: string;
  bucket: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  public_url: string | null;
  asset_category: string;
  alt_text: string | null;
  created_at: string;
}

export function MediaLibraryClient() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [bucket, setBucket] = useState<"public-media" | "public-resources" | "restricted-admin">("public-media");
  const [assetCategory, setAssetCategory] = useState("image");
  const [altText, setAltText] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/media");
    const json = await res.json();
    if (res.ok) setAssets(json.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    formData.append("asset_category", assetCategory);
    formData.append("alt_text", altText);

    const res = await fetch("/api/admin/media", { method: "POST", body: formData });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error ?? "Upload failed.");
    } else if (json.duplicateDetected) {
      setMessage(`Duplicate file detected (checksum match) — linked existing asset "${json.item.file_name}".`);
    } else {
      setMessage(`Uploaded "${json.item.file_name}" to ${bucket}.`);
      setAltText("");
      await loadAssets();
    }
    setUploading(false);
  }

  async function copyUrl(asset: MediaAsset) {
    if (!asset.public_url) return;
    await navigator.clipboard.writeText(asset.public_url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Media &amp; Document Library</h1>
        <p className="text-sm text-slate-500">
          Separated storage buckets: <code>public-media</code> (images/logos), <code>public-resources</code> (PDFs), and <code>restricted-admin</code> (private docs).
        </p>
      </div>

      {/* Upload Box */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Upload New File</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Storage Bucket</label>
            <select
              value={bucket}
              onChange={(e) => setBucket(e.target.value as typeof bucket)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="public-media">public-media (Images, Logos, Creatives)</option>
              <option value="public-resources">public-resources (PYQs &amp; Study PDFs)</option>
              <option value="restricted-admin">restricted-admin (Private Admin Docs)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Asset Category</label>
            <select
              value={assetCategory}
              onChange={(e) => setAssetCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="image">Image</option>
              <option value="pdf">PDF</option>
              <option value="logo">Logo</option>
              <option value="social_image">Social / OG Image</option>
              <option value="ad_creative">Ad Creative</option>
              <option value="document">Document</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Alt Text / Description</label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive alt text..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2.5 text-sm font-semibold cursor-pointer">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading & Validating..." : "Select File to Upload"}
          <input type="file" onChange={handleUpload} disabled={uploading} className="hidden" />
        </label>

        {message && <div className="rounded-lg bg-slate-100 border border-slate-200 p-3 text-sm text-slate-800">{message}</div>}
      </div>

      {/* Asset List */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">File</th>
              <th className="px-4 py-3 font-semibold">Bucket</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Size</th>
              <th className="px-4 py-3 text-right font-semibold">URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading media assets...</td></tr>
            ) : assets.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No uploaded files yet.</td></tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id}>
                  <td className="px-4 py-3 flex items-center gap-2.5">
                    {asset.mime_type.startsWith("image/") ? (
                      <ImageIcon className="h-4 w-4 text-blue-600 shrink-0" />
                    ) : (
                      <FileText className="h-4 w-4 text-emerald-600 shrink-0" />
                    )}
                    <div>
                      <div className="font-medium text-slate-900">{asset.file_name}</div>
                      <div className="text-xs text-slate-400">{asset.mime_type}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-600">{asset.bucket}</td>
                  <td className="px-4 py-3 text-xs capitalize text-slate-700">{asset.asset_category}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{Math.round(asset.file_size_bytes / 1024)} KB</td>
                  <td className="px-4 py-3 text-right">
                    {asset.public_url ? (
                      <button
                        type="button"
                        onClick={() => copyUrl(asset)}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {copiedId === asset.id ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedId === asset.id ? "Copied" : "Copy URL"}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Private</span>
                    )}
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
