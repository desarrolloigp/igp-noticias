"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { Image } from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type ReactNodeViewProps,
} from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { z } from "zod";
import {
  countRichImages,
  encodeRichDocument,
  isSafeEditorialLink,
  maxEditorialImages,
  parseStoredRichDocument,
  type RichDocument,
} from "@/domain/rich-content";

const imageResponseSchema = z.object({
  media: z.object({
    id: z.uuid(),
    url: z.string().regex(/^\/api\/media\/[0-9a-f-]{36}\/$/i),
  }).optional(),
  error: z.string().optional(),
});
const imageAttributesSchema = z.object({
  src: z.string(),
  alt: z.string().nullable(),
  mediaId: z.uuid().nullable(),
  caption: z.string().nullable(),
  credit: z.string().nullable(),
  alignment: z.enum(["left", "center", "right"]),
});

function EditorialImageView({
  node,
  updateAttributes,
  deleteNode,
}: ReactNodeViewProps) {
  const parsed = imageAttributesSchema.safeParse(node.attrs);
  if (!parsed.success) {
    return (
      <NodeViewWrapper className="editorial-image-node">
        <p role="alert">La imagen tiene metadatos no válidos.</p>
      </NodeViewWrapper>
    );
  }
  const image = parsed.data;
  return (
    <NodeViewWrapper className={`editorial-image-node align-${image.alignment}`} contentEditable={false}>
      <img alt={image.alt ?? ""} src={image.src} />
      <label>
        Texto alternativo (obligatorio)
        <input
          aria-required="true"
          maxLength={160}
          onChange={(event) => updateAttributes({ alt: event.currentTarget.value })}
          value={image.alt ?? ""}
        />
      </label>
      <label>
        Pie de imagen
        <input
          maxLength={240}
          onChange={(event) =>
            updateAttributes({ caption: event.currentTarget.value || null })
          }
          value={image.caption ?? ""}
        />
      </label>
      <label>
        Crédito o atribución
        <input
          maxLength={240}
          onChange={(event) =>
            updateAttributes({ credit: event.currentTarget.value || null })
          }
          value={image.credit ?? ""}
        />
      </label>
      <div aria-label="Alineación de imagen" className="editor-image-alignment">
        {(["left", "center", "right"] as const).map((alignment) => (
          <button
            aria-pressed={image.alignment === alignment}
            key={alignment}
            onClick={() => updateAttributes({ alignment })}
            type="button"
          >
            {alignment === "left" ? "Izquierda" : alignment === "center" ? "Centro" : "Derecha"}
          </button>
        ))}
        <button className="text-button text-button-danger" onClick={deleteNode} type="button">
          Quitar imagen
        </button>
      </div>
    </NodeViewWrapper>
  );
}

const EditorialImage = Image.extend({
  addOptions() {
    return {
      ...this.parent?.(),
      inline: false,
      allowBase64: false,
      resize: false,
      HTMLAttributes: {},
    };
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      mediaId: { default: null },
      caption: { default: null },
      credit: { default: null },
      alignment: { default: "center" },
    };
  },
  parseHTML() {
    return [];
  },
  addNodeView() {
    return ReactNodeViewRenderer(EditorialImageView);
  },
});

const extensions = [
  StarterKit.configure({
    blockquote: {},
    bold: {},
    bulletList: {},
    code: false,
    codeBlock: false,
    dropcursor: false,
    gapcursor: false,
    hardBreak: {},
    heading: { levels: [2, 3] },
    horizontalRule: false,
    italic: {},
    link: false,
    listItem: {},
    listKeymap: {},
    orderedList: {},
    strike: false,
    trailingNode: false,
    underline: false,
  }),
  Underline,
  Link.configure({
    openOnClick: false,
    autolink: false,
    linkOnPaste: false,
    defaultProtocol: "https",
    isAllowedUri: (href) => isSafeEditorialLink(href),
    HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" },
  }),
  EditorialImage,
];

function toEditorDocument(value: string): RichDocument {
  const stored = parseStoredRichDocument(value);
  if (stored) return stored;
  const paragraphs = value
    .split(/\r?\n\r?\n/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ type: "paragraph" as const, content: [{ type: "text" as const, text }] }));
  return {
    type: "doc",
    content: paragraphs.length ? paragraphs : [{ type: "paragraph" }],
  };
}

export function RichTextEditor({
  value,
  onChange,
  onMediaUpload,
}: {
  value: string;
  onChange: (value: string) => void;
  onMediaUpload: (mediaId: string) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const imageInputId = useId();
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({
    extensions,
    content: toEditorDocument(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": "Texto del artículo",
        "aria-multiline": "true",
        class: "rich-editor-content",
        role: "textbox",
      },
    },
    onUpdate({ editor: currentEditor }) {
      const encoded = encodeRichDocument(currentEditor.getJSON());
      if (!encoded) {
        setMessage("El documento contiene un bloque no permitido; revisa el contenido.");
        onChange("");
        return;
      }
      setMessage(null);
      onChange(encoded);
    },
  });

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !editor) return;
    setMessage(null);
    if (countRichImages(editor.getJSON()) >= maxEditorialImages) {
      setMessage(`Cada borrador admite hasta ${maxEditorialImages} imágenes.`);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setMessage("Solo se aceptan imágenes PNG, JPEG o WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("La imagen editorial debe pesar como máximo 5 MiB.");
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    setUploading(true);
    let response: Response;
    try {
      response = await fetch("/api/media/editorial/", {
        method: "POST",
        body: formData,
      });
    } catch {
      setMessage("No se pudo conectar con el servidor local.");
      setUploading(false);
      return;
    }
    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      setMessage("El servidor devolvió una respuesta no válida.");
      setUploading(false);
      return;
    }
    const parsed = imageResponseSchema.safeParse(responseBody);
    if (!parsed.success || !response.ok || !parsed.data.media) {
      setMessage(
        parsed.success
          ? parsed.data.error ?? "No se pudo cargar la imagen."
          : "El servidor devolvió una respuesta no válida.",
      );
      setUploading(false);
      return;
    }
    const { id, url } = parsed.data.media;
    editor
      .chain()
      .focus()
      .insertContent({
        type: "image",
        attrs: {
          src: url,
          alt: "",
          mediaId: id,
          title: null,
          width: null,
          height: null,
          caption: null,
          credit: null,
          alignment: "center",
        },
      })
      .run();
    onMediaUpload(id);
    setMessage("Completa el texto alternativo obligatorio antes de guardar.");
    setUploading(false);
  }

  if (!editor) {
    return <p className="muted">Cargando editor...</p>;
  }
  const activeEditor = editor;

  function addLink() {
    const currentHref = activeEditor.getAttributes("link").href;
    const href = window.prompt("Enlace HTTP(S) o correo electrónico", currentHref ?? "https://");
    if (href === null) return;
    const safeHref = href.trim();
    if (!isSafeEditorialLink(safeHref)) {
      setMessage("Usa un enlace HTTP(S) válido o un correo mailto seguro.");
      return;
    }
    activeEditor
      .chain()
      .focus()
      .setLink({ href: safeHref, target: "_blank", rel: "noopener noreferrer nofollow" })
      .run();
    setMessage(null);
  }

  return (
    <div className="rich-editor">
      <div aria-label="Herramientas de formato" className="rich-editor-toolbar" role="toolbar">
        <button
          aria-pressed={activeEditor.isActive("heading", { level: 2 })}
          onClick={() => activeEditor.chain().focus().toggleHeading({ level: 2 }).run()}
          type="button"
        >
          H2
        </button>
        <button
          aria-pressed={activeEditor.isActive("heading", { level: 3 })}
          onClick={() => activeEditor.chain().focus().toggleHeading({ level: 3 }).run()}
          type="button"
        >
          H3
        </button>
        <button
          aria-pressed={activeEditor.isActive("bold")}
          onClick={() => activeEditor.chain().focus().toggleBold().run()}
          type="button"
        >
          Negrita
        </button>
        <button
          aria-pressed={activeEditor.isActive("italic")}
          onClick={() => activeEditor.chain().focus().toggleItalic().run()}
          type="button"
        >
          Cursiva
        </button>
        <button
          aria-pressed={activeEditor.isActive("underline")}
          onClick={() => activeEditor.chain().focus().toggleUnderline().run()}
          type="button"
        >
          Subrayado
        </button>
        <button
          aria-pressed={activeEditor.isActive("bulletList")}
          onClick={() => activeEditor.chain().focus().toggleBulletList().run()}
          type="button"
        >
          Viñetas
        </button>
        <button
          aria-pressed={activeEditor.isActive("orderedList")}
          onClick={() => activeEditor.chain().focus().toggleOrderedList().run()}
          type="button"
        >
          Numerada
        </button>
        <button
          aria-pressed={activeEditor.isActive("blockquote")}
          onClick={() => activeEditor.chain().focus().toggleBlockquote().run()}
          type="button"
        >
          Cita destacada
        </button>
        <button onClick={addLink} type="button">Hipervínculo</button>
        <button
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
          type="button"
        >
          {uploading ? "Cargando imagen..." : "Agregar imagen"}
        </button>
        <label className="visually-hidden" htmlFor={imageInputId}>Subir imagen</label>
        <input
          accept="image/png,image/jpeg,image/webp"
          className="visually-hidden"
          id={imageInputId}
          onChange={uploadImage}
          ref={fileInput}
          type="file"
        />
      </div>
      {message && <p className="form-message form-message-error" role="status">{message}</p>}
      <EditorContent editor={activeEditor} />
    </div>
  );
}
