"use client";

interface SeoFieldsPanelProps {
  title: string;
  slug: string;
  basePath: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  robotsDirective: string;
  onChange: (field: "seo_title" | "meta_description" | "canonical_url" | "robots_directive", value: string) => void;
}

export function SeoFieldsPanel({
  title,
  slug,
  basePath,
  seoTitle,
  metaDescription,
  canonicalUrl,
  robotsDirective,
  onChange,
}: SeoFieldsPanelProps) {
  const previewTitle = seoTitle.trim() || title || "Untitled Page";
  const previewDesc = metaDescription.trim() || "Meta description preview will appear here once entered.";
  const previewUrl = canonicalUrl.trim() || `https://yourdomain.in${basePath}/${slug || "slug"}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">SEO &amp; Search Preview</h3>
        <p className="text-xs text-slate-500">Configure search metadata, canonical URL, and indexing controls.</p>
      </div>

      {/* Live SERP Preview */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
        <div className="text-xs text-emerald-700 truncate">{previewUrl}</div>
        <div className="text-base font-medium text-[#1a0dab] truncate">{previewTitle}</div>
        <div className="text-xs text-slate-600 line-clamp-2">{previewDesc}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            SEO Title <span className="text-xs text-slate-400">({seoTitle.length}/70)</span>
          </label>
          <input
            type="text"
            value={seoTitle}
            onChange={(e) => onChange("seo_title", e.target.value)}
            placeholder={title}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Robots Directive</label>
          <select
            value={robotsDirective || "index,follow"}
            onChange={(e) => onChange("robots_directive", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="index,follow">index,follow (Default)</option>
            <option value="noindex,follow">noindex,follow</option>
            <option value="noindex,nofollow">noindex,nofollow</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Meta Description <span className="text-xs text-slate-400">({metaDescription.length}/160)</span>
        </label>
        <textarea
          rows={2}
          value={metaDescription}
          onChange={(e) => onChange("meta_description", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Concise summary for search engines..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Canonical URL Override (optional)</label>
        <input
          type="url"
          value={canonicalUrl}
          onChange={(e) => onChange("canonical_url", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Leave blank to auto-generate canonical URL"
        />
      </div>
    </div>
  );
}
