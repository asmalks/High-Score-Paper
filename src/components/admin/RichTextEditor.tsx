"use client";

import { useState } from "react";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (nextHtml: string) => void;
  placeholder?: string;
  rows?: number;
}

export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = "Enter structured HTML or use quick formatting buttons...",
  rows = 8,
}: RichTextEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");

  function insertSnippet(snippet: string) {
    onChange(`${value}${value && !value.endsWith("\n") ? "\n" : ""}${snippet}`);
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-sm font-medium text-slate-700">{label}</label>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === "edit" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === "preview" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
            }`}
          >
            Sanitized Preview
          </button>
        </div>
      </div>

      {mode === "edit" ? (
        <div className="rounded-lg border border-slate-300 bg-white overflow-hidden">
          <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
            <button type="button" onClick={() => insertSnippet("<h2>Section Heading</h2>")} className="px-2 py-1 rounded hover:bg-slate-200 font-semibold cursor-pointer">H2</button>
            <button type="button" onClick={() => insertSnippet("<h3>Subheading</h3>")} className="px-2 py-1 rounded hover:bg-slate-200 font-semibold cursor-pointer">H3</button>
            <button type="button" onClick={() => insertSnippet("<p>Paragraph text here.</p>")} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">P</button>
            <button type="button" onClick={() => insertSnippet("<ul>\n  <li>Item 1</li>\n  <li>Item 2</li>\n</ul>")} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">Bullet List</button>
            <button type="button" onClick={() => insertSnippet("<ol>\n  <li>Step 1</li>\n  <li>Step 2</li>\n</ol>")} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">Numbered List</button>
            <button type="button" onClick={() => insertSnippet("<blockquote><p>Official note or important highlight.</p></blockquote>")} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">Callout</button>
            <button type="button" onClick={() => insertSnippet('<table><thead><tr><th>Column 1</th><th>Column 2</th></tr></thead><tbody><tr><td>Value 1</td><td>Value 2</td></tr></tbody></table>')} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">Table</button>
            <button type="button" onClick={() => insertSnippet('<a href="https://example.gov.in" target="_blank" rel="noopener noreferrer">Official Link</a>')} className="px-2 py-1 rounded hover:bg-slate-200 cursor-pointer">Link</button>
          </div>
          <textarea
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-3 text-sm font-mono text-slate-800 focus:outline-none"
          />
        </div>
      ) : (
        <div
          className="rounded-lg border border-slate-200 bg-white p-4 min-h-[160px] prose-editorial text-sm"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(value) || "<p class='text-slate-400'>Nothing to preview yet.</p>" }}
        />
      )}
    </div>
  );
}
