"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { looksLikeMarkdown, markdownToHtml } from "@/lib/blog/markdown";
import { normalizeLinkUrl, sanitizeBlogHtml } from "@/lib/blog/sanitize";

type Props = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
};

export function BlogEditor({ value, onChange, disabled }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const openLinkRef = useRef<() => void>(() => {});

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      Image.configure({ allowBase64: false }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({
        placeholder: "Write, or paste Markdown / ChatGPT text — formatting is converted automatically…",
      }),
    ],
    content: value || "",
    editable: !disabled,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "blog-tiptap-editor",
      },
      transformPastedHTML(html) {
        return sanitizeBlogHtml(html);
      },
      handlePaste(_view, event) {
        const text = event.clipboardData?.getData("text/plain") || "";
        const html = event.clipboardData?.getData("text/html") || "";
        // Rich HTML paste (e.g. from ChatGPT web UI) keeps its formatting.
        // Plain-text Markdown is converted instead of landing literally.
        if (text && looksLikeMarkdown(text) && !/<(h[1-6]|ul|ol|table|blockquote|pre)\b/i.test(html)) {
          event.preventDefault();
          editor?.commands.insertContent(sanitizeBlogHtml(markdownToHtml(text)));
          return true;
        }
        return false;
      },
      handleKeyDown(_view, event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          openLinkRef.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(sanitizeBlogHtml(ed.getHTML()));
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (sanitizeBlogHtml(value || "") !== sanitizeBlogHtml(current)) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  function openLinkEditor() {
    if (!editor) return;
    const existing = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(existing || "");
    setLinkError("");
    setLinkOpen(true);
    window.setTimeout(() => linkInputRef.current?.focus(), 0);
  }
  openLinkRef.current = openLinkEditor;

  function applyLink() {
    if (!editor) return;
    const href = normalizeLinkUrl(linkUrl);
    if (!href) {
      setLinkError("Enter a valid URL, e.g. https://example.com or /contact");
      return;
    }
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive("link")) {
      // No selection: insert the URL as its own linked text.
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${href}">${href}</a> `)
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
    setLinkUrl("");
  }

  function removeLink() {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkOpen(false);
    setLinkUrl("");
  }

  function importMarkdown(replace: boolean) {
    if (!editor || !importText.trim()) return;
    const html = sanitizeBlogHtml(markdownToHtml(importText));
    if (replace) {
      editor.commands.setContent(html);
    } else {
      editor.chain().focus().insertContent(html).run();
    }
    setImportText("");
    setImportOpen(false);
  }

  async function uploadInlineImage(file: File) {
    if (!editor) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("kind", "blog");
      body.append("file", file);
      const { res, data } = await adminFetch("/api/admin/uploads", { method: "POST", body });
      if (!res.ok) {
        window.alert(data.error?.message || "Image upload failed");
        return;
      }
      const alt = window.prompt("Alt text for accessibility") || file.name;
      editor.chain().focus().setImage({ src: data.uploaded.url, alt }).run();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (!editor) return <div className="blog-tiptap-shell muted">Loading editor…</div>;

  const btn = (label: string, onClick: () => void, active = false) => (
    <button type="button" onClick={onClick} className={active ? "active" : ""}>
      {label}
    </button>
  );

  return (
    <div className="blog-tiptap-shell">
      <div className="blog-tiptap-toolbar" role="toolbar" aria-label="Formatting">
        {btn("Bold", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
        {btn("Italic", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
        {btn("Underline", () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline"))}
        {btn("H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }))}
        {btn("H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading", { level: 3 }))}
        {btn("List", () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"))}
        {btn("Numbered", () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"))}
        {btn("Quote", () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote"))}
        {btn("Code", () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive("codeBlock"))}
        {btn("Link (Ctrl+K)", openLinkEditor, editor.isActive("link"))}
        {btn("Table", () =>
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
        )}
        {btn(importOpen ? "Close import" : "Import Markdown", () => setImportOpen((v) => !v))}
        <button type="button" disabled={disabled || uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? "Uploading…" : "Image"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadInlineImage(f);
          }}
        />
      </div>

      {linkOpen ? (
        <div className="blog-link-popover" role="dialog" aria-label="Insert link">
          <input
            ref={linkInputRef}
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://example.com or /contact"
            aria-label="Link URL"
          />
          <button type="button" className="btn btn-sm" onClick={applyLink}>
            Apply link
          </button>
          {editor.isActive("link") ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={removeLink}>
              Remove
            </button>
          ) : null}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLinkOpen(false)}>
            Cancel
          </button>
          {linkError ? <span className="blog-link-error">{linkError}</span> : null}
        </div>
      ) : null}

      {importOpen ? (
        <div className="blog-import-box">
          <p className="muted small" style={{ margin: "0 0 0.5rem" }}>
            Paste Markdown (headings, bold, links, lists, tables, code) — it is converted to formatted text.
            You can also paste Markdown directly into the editor.
          </p>
          <textarea
            rows={8}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={"## Heading\n\nSome **bold** text with a [link](/contact).\n\n| A | B |\n|---|---|\n| 1 | 2 |"}
            aria-label="Markdown to import"
          />
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
            <button type="button" className="btn btn-sm" disabled={!importText.trim()} onClick={() => importMarkdown(false)}>
              Insert at cursor
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!importText.trim()}
              onClick={() => {
                if (window.confirm("Replace the whole article body with this Markdown?")) importMarkdown(true);
              }}
            >
              Replace body
            </button>
          </div>
        </div>
      ) : null}

      <EditorContent editor={editor} />
    </div>
  );
}
