export const richContentPrefix = "IGP-RICH-DOC/1\n";
export const maxEditorialImages = 10;

export type RichMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "underline" }
  | {
      type: "link";
      attrs: {
        href: string;
        target?: string | null;
        rel?: string | null;
        class?: string | null;
        title?: string | null;
      };
    };

export type RichInline =
  | { type: "text"; text: string; marks?: RichMark[] }
  | { type: "hardBreak" };

export type RichImageAttributes = {
  src: string;
  alt: string;
  title?: string | null;
  mediaId: string;
  caption?: string | null;
  credit?: string | null;
  alignment: "left" | "center" | "right";
  width?: null;
  height?: null;
};

export type RichBlock =
  | { type: "paragraph"; content?: RichInline[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: RichInline[] }
  | { type: "bulletList"; content: RichBlock[] }
  | { type: "orderedList"; attrs?: { start: 1; type: null }; content: RichBlock[] }
  | { type: "listItem"; content: RichBlock[] }
  | { type: "blockquote"; content: RichBlock[] }
  | { type: "image"; attrs: RichImageAttributes };

export type RichDocument = { type: "doc"; content: RichBlock[] };
type ValidationState = { nodes: number; textLength: number; imageCount: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

export function isSafeEditorialLink(value: string): boolean {
  if (!value || value !== value.trim() || /[\u0000-\u0020\\]/.test(value)) {
    return false;
  }
  if (/^mailto:/i.test(value)) {
    return /^mailto:[^@/?#\s]+@[^@/?#\s]+\.[^@/?#\s]+$/i.test(value);
  }
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.length > 0 &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function validateMarks(value: unknown): boolean {
  if (!Array.isArray(value) || value.length > 4) return false;
  return value.every((mark) => {
    if (!isRecord(mark) || typeof mark.type !== "string") return false;
    if (["bold", "italic", "underline"].includes(mark.type)) {
      return hasOnlyKeys(mark, ["type"]);
    }
    if (mark.type !== "link" || !hasOnlyKeys(mark, ["type", "attrs"])) {
      return false;
    }
    if (
      !isRecord(mark.attrs) ||
      !hasOnlyKeys(mark.attrs, ["href", "target", "rel", "class", "title"])
    ) {
      return false;
    }
    const { href, target, rel, class: className, title } = mark.attrs;
    if (typeof href !== "string" || !isSafeEditorialLink(href)) return false;
    if (target !== undefined && target !== null && target !== "_blank") return false;
    if (rel !== undefined && rel !== null && rel !== "noopener noreferrer nofollow") {
      return false;
    }
    if (className !== undefined && className !== null && className !== "") return false;
    if (
      title !== undefined &&
      title !== null &&
      (typeof title !== "string" || title.length > 240)
    ) return false;
    return true;
  });
}

function validateInline(value: unknown, state: ValidationState): boolean {
  if (!isRecord(value) || typeof value.type !== "string") return false;
  state.nodes += 1;
  if (state.nodes > 300) return false;
  if (value.type === "hardBreak") return hasOnlyKeys(value, ["type"]);
  if (value.type !== "text" || !hasOnlyKeys(value, ["type", "text", "marks"])) {
    return false;
  }
  if (typeof value.text !== "string" || value.text.length > 5_000) return false;
  state.textLength += value.text.length;
  if (state.textLength > 20_000) return false;
  return value.marks === undefined || validateMarks(value.marks);
}

function validateBlock(value: unknown, state: ValidationState, depth = 0): boolean {
  if (!isRecord(value) || typeof value.type !== "string" || depth > 12) return false;
  state.nodes += 1;
  if (state.nodes > 300) return false;

  if (value.type === "image") {
    if (!hasOnlyKeys(value, ["type", "attrs"]) || !isRecord(value.attrs)) return false;
    if (
      !hasOnlyKeys(value.attrs, [
        "src",
        "alt",
        "title",
        "mediaId",
        "caption",
        "credit",
        "alignment",
        "width",
        "height",
      ])
    ) return false;
    const attributes = value.attrs;
    if (
      typeof attributes.mediaId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        attributes.mediaId,
      ) ||
      attributes.src !== `/api/media/${attributes.mediaId}/` ||
      typeof attributes.alt !== "string" ||
      !attributes.alt.trim() ||
      attributes.alt.length > 160 ||
      !["left", "center", "right"].includes(String(attributes.alignment))
    ) return false;
    for (const key of ["title", "caption", "credit"] as const) {
      const item = attributes[key];
      if (item !== undefined && item !== null && typeof item !== "string") return false;
      if (typeof item === "string" && item.length > 240) return false;
    }
    if (
      (attributes.width !== undefined && attributes.width !== null) ||
      (attributes.height !== undefined && attributes.height !== null)
    ) return false;
    state.imageCount += 1;
    return state.imageCount <= maxEditorialImages;
  }

  if (value.type === "paragraph" || value.type === "heading") {
    if (!hasOnlyKeys(value, ["type", "attrs", "content"])) return false;
    if (
      value.type === "paragraph" &&
      value.attrs !== undefined
    ) return false;
    if (value.type === "heading") {
      if (
        !isRecord(value.attrs) ||
        !hasOnlyKeys(value.attrs, ["level"]) ||
        (value.attrs.level !== 2 && value.attrs.level !== 3)
      ) return false;
    }
    if (value.content === undefined) return true;
    return (
      Array.isArray(value.content) &&
      value.content.every((item) => validateInline(item, state))
    );
  }

  const isOrderedList = value.type === "orderedList";
  if (
    !["bulletList", "orderedList", "listItem", "blockquote"].includes(value.type) ||
    !hasOnlyKeys(value, isOrderedList ? ["type", "attrs", "content"] : ["type", "content"]) ||
    !Array.isArray(value.content) ||
    value.content.length === 0
  ) return false;
  if (isOrderedList && value.attrs !== undefined) {
    if (
      !isRecord(value.attrs) ||
      !hasOnlyKeys(value.attrs, ["start", "type"]) ||
      value.attrs.start !== 1 ||
      value.attrs.type !== null
    ) return false;
  }
  if (value.type === "bulletList" || value.type === "orderedList") {
    return value.content.every(
      (item) => isRecord(item) && item.type === "listItem" && validateBlock(item, state, depth + 1),
    );
  }
  if (value.type === "listItem") {
    return value.content.every(
      (item) => isRecord(item) && validateBlock(item, state, depth + 1),
    );
  }
  return value.content.every((item) => validateBlock(item, state, depth + 1));
}

export function isRichDocument(value: unknown): value is RichDocument {
  if (
    !isRecord(value) ||
    value.type !== "doc" ||
    !hasOnlyKeys(value, ["type", "content"]) ||
    !Array.isArray(value.content)
  ) return false;
  const state: ValidationState = { nodes: 0, textLength: 0, imageCount: 0 };
  return value.content.every((item) => validateBlock(item, state));
}

export function parseStoredRichDocument(body: string): RichDocument | null {
  if (!body.startsWith(richContentPrefix)) return null;
  try {
    const stored: unknown = JSON.parse(body.slice(richContentPrefix.length));
    if (
      !isRecord(stored) ||
      !hasOnlyKeys(stored, ["version", "document"]) ||
      stored.version !== 1 ||
      !isRichDocument(stored.document)
    ) return null;
    return stored.document;
  } catch {
    return null;
  }
}

export function encodeRichDocument(value: unknown): string | null {
  if (!isRichDocument(value)) return null;
  return `${richContentPrefix}${JSON.stringify({ version: 1, document: value })}`;
}

export function extractEditorialMediaIds(body: string): string[] {
  const document = parseStoredRichDocument(body);
  if (!document) return [];
  const ids = new Set<string>();
  const visit = (node: RichBlock) => {
    if (node.type === "image") ids.add(node.attrs.mediaId);
    else if ("content" in node) {
      node.content?.forEach((child) => {
        if (isRichBlockNode(child)) visit(child);
      });
    }
  };
  document.content.forEach(visit);
  return [...ids];
}

export function countRichImages(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce((count, item) => count + countRichImages(item), 0);
  }
  if (!isRecord(value)) return 0;
  return (value.type === "image" ? 1 : 0) +
    ("content" in value ? countRichImages(value.content) : 0);
}

function isRichBlockNode(value: RichBlock | RichInline): value is RichBlock {
  return value.type !== "text" && value.type !== "hardBreak";
}

function collectNodeText(node: RichBlock | RichInline): string {
  if (node.type === "text") return node.text;
  if (node.type === "image") return node.attrs.alt;
  if (!("content" in node) || !node.content) return "";
  return node.content.map(collectNodeText).join(" ");
}

export function isValidArticleBody(body: string): boolean {
  if (body.length > 100_000) return false;
  if (!body.startsWith(richContentPrefix)) {
    return body.length <= 20_000 && body.trim().length >= 20;
  }
  const document = parseStoredRichDocument(body);
  return (
    document !== null &&
    document.content.map(collectNodeText).join(" ").trim().length >= 20
  );
}
