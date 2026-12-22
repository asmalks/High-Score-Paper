import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr",
  "strong", "b", "em", "i", "u", "s", "mark", "small", "sub", "sup",
  "ul", "ol", "li",
  "blockquote", "pre", "code",
  "a", "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "div", "span",
];

const ALLOWED_ATTR = [
  "href", "target", "rel",
  "src", "alt", "title", "width", "height", "loading",
  "class", "id", "colspan", "rowspan", "scope",
];

// sanitize-html is plain JavaScript. The earlier DOMPurify setup pulled in jsdom,
// which crashed Vercel's server functions on load.
export function sanitizeRichHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return "";
  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { "*": ALLOWED_ATTR },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    // Links that open a new tab must not hand the opener to the new page.
    transformTags: {
      a: (tagName, attribs) => {
        if (attribs.target === "_blank") {
          return { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } };
        }
        return { tagName, attribs };
      },
    },
  });
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export function extractHeadingsAndAddIds(html: string): { html: string; headings: TocHeading[] } {
  const headings: TocHeading[] = [];
  const usedIds = new Set<string>();

  const updatedHtml = html.replace(/<h([2-3])([^>]*)>(.*?)<\/h\1>/gi, (_match, lvl, attrs, inner) => {
    const plainText = inner.replace(/<[^>]+>/g, "").trim();
    if (!plainText) return _match;

    const baseId = plainText
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64) || "section";

    let finalId = baseId;
    let counter = 2;
    while (usedIds.has(finalId)) {
      finalId = `${baseId}-${counter++}`;
    }
    usedIds.add(finalId);
    headings.push({ id: finalId, text: plainText, level: Number(lvl) });

    const cleanAttrs = attrs.replace(/\s*id=["'][^"']*["']/gi, "");
    return `<h${lvl}${cleanAttrs} id="${finalId}">${inner}</h${lvl}>`;
  });

  return { html: updatedHtml, headings };
}

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/svg+xml"]);
const ALLOWED_DOC_MIMES = new Set(["application/pdf", "text/csv", "application/json"]);
const BLOCKED_EXTENSIONS = new Set([
  ".exe", ".bat", ".cmd", ".sh", ".ps1", ".js", ".mjs", ".cjs",
  ".php", ".py", ".rb", ".dll", ".msi", ".scr", ".vbs", ".html", ".htm",
]);

export function validateUploadFile(params: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  bucket: "public-media" | "public-resources" | "restricted-admin" | "temp-uploads";
}): { valid: true } | { valid: false; error: string } {
  const lower = params.fileName.toLowerCase();
  const extMatch = lower.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";

  if (!ext || BLOCKED_EXTENSIONS.has(ext)) {
    return { valid: false, error: `File extension "${ext || "unknown"}" is prohibited.` };
  }

  if (params.sizeBytes <= 0) {
    return { valid: false, error: "File cannot be empty." };
  }

  if (params.bucket === "public-media") {
    if (!ALLOWED_IMAGE_MIMES.has(params.mimeType)) {
      return { valid: false, error: "Only JPG, PNG, WebP, or SVG images are allowed in public-media." };
    }
    if (params.sizeBytes > 10 * 1024 * 1024) {
      return { valid: false, error: "Images must be 10 MB or smaller." };
    }
    return { valid: true };
  }

  if (params.bucket === "public-resources") {
    if (params.mimeType !== "application/pdf" || ext !== ".pdf") {
      return { valid: false, error: "Only PDF documents are allowed in public-resources." };
    }
    if (params.sizeBytes > 50 * 1024 * 1024) {
      return { valid: false, error: "PDF resources must be 50 MB or smaller." };
    }
    return { valid: true };
  }

  if (!ALLOWED_IMAGE_MIMES.has(params.mimeType) && !ALLOWED_DOC_MIMES.has(params.mimeType)) {
    return { valid: false, error: `Unsupported MIME type: ${params.mimeType}` };
  }

  if (params.sizeBytes > 50 * 1024 * 1024) {
    return { valid: false, error: "File exceeds maximum 50 MB limit." };
  }

  return { valid: true };
}
