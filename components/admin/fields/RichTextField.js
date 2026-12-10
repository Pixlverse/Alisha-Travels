"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The styled body editor for blog posts.
 *
 * What it can produce is deliberately the same short list the server keeps
 * when it sanitises the HTML (lib/rich-html.js) - headings, paragraphs,
 * emphasis, lists, quotes, links, alignment, tables - so what the editor shows is
 * what the post will look like. No photos in the body: a post's only image
 * is its thumbnail (the cover photo field), per the client.
 */
export default function RichTextField({ id, value, onChange }) {
  const editor = useEditor({
    // Rendered on the client only - required with server components.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight,
      Placeholder.configure({ placeholder: "Start writing the post…" }),
      // Tables: insert from the toolbar, or paste one from Google Docs, Word
      // or a spreadsheet. Column widths follow the content on the site, so
      // drag-to-resize is off.
      TableKit.configure({ table: { resizable: false } }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        id,
        class: "rich-text rich-text-editor min-h-[22rem] px-5 py-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  // Re-render the toolbar when the selection or marks change.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            underline: e.isActive("underline"),
            strike: e.isActive("strike"),
            highlight: e.isActive("highlight"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            paragraph: e.isActive("paragraph"),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            quote: e.isActive("blockquote"),
            link: e.isActive("link"),
            left: e.isActive({ textAlign: "left" }),
            center: e.isActive({ textAlign: "center" }),
            right: e.isActive({ textAlign: "right" }),
            table: e.isActive("table"),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : {},
  }) || {};

  const setLink = () => {
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt("Link address (https://…)", previous);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    const href = /^(https?:|mailto:|tel:|\/)/i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  if (!editor) {
    return <div className="min-h-[26rem] rounded-lg border border-input bg-white" aria-busy="true" />;
  }

  const run = (fn) => () => fn(editor.chain().focus()).run();

  return (
    <div className="overflow-hidden rounded-lg border border-input bg-white focus-within:ring-2 focus-within:ring-ring/40">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-mist-50/95 p-1.5 backdrop-blur"
      >
        <Tool label="Paragraph" active={state.paragraph && !state.h2 && !state.h3} onClick={run((c) => c.setParagraph())} icon={Pilcrow} />
        <Tool label="Heading" active={state.h2} onClick={run((c) => c.toggleHeading({ level: 2 }))} icon={Heading2} />
        <Tool label="Sub-heading" active={state.h3} onClick={run((c) => c.toggleHeading({ level: 3 }))} icon={Heading3} />
        <Divider />
        <Tool label="Bold" active={state.bold} onClick={run((c) => c.toggleBold())} icon={Bold} />
        <Tool label="Italic" active={state.italic} onClick={run((c) => c.toggleItalic())} icon={Italic} />
        <Tool label="Underline" active={state.underline} onClick={run((c) => c.toggleUnderline())} icon={UnderlineIcon} />
        <Tool label="Strikethrough" active={state.strike} onClick={run((c) => c.toggleStrike())} icon={Strikethrough} />
        <Tool label="Highlight" active={state.highlight} onClick={run((c) => c.toggleHighlight())} icon={Highlighter} />
        <Divider />
        <Tool label="Bulleted list" active={state.bullet} onClick={run((c) => c.toggleBulletList())} icon={List} />
        <Tool label="Numbered list" active={state.ordered} onClick={run((c) => c.toggleOrderedList())} icon={ListOrdered} />
        <Tool label="Quote" active={state.quote} onClick={run((c) => c.toggleBlockquote())} icon={Quote} />
        <Tool label="Divider line" onClick={run((c) => c.setHorizontalRule())} icon={Minus} />
        <Divider />
        <Tool label="Align left" active={state.left} onClick={run((c) => c.setTextAlign("left"))} icon={AlignLeft} />
        <Tool label="Align centre" active={state.center} onClick={run((c) => c.setTextAlign("center"))} icon={AlignCenter} />
        <Tool label="Align right" active={state.right} onClick={run((c) => c.setTextAlign("right"))} icon={AlignRight} />
        <Divider />
        <Tool label={state.link ? "Edit link" : "Add link"} active={state.link} onClick={setLink} icon={Link2} />
        {state.link ? (
          <Tool label="Remove link" onClick={run((c) => c.extendMarkRange("link").unsetLink())} icon={Link2Off} />
        ) : null}
        <Tool
          label="Insert table"
          active={state.table}
          onClick={run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))}
          icon={TableIcon}
        />
        <Divider />
        <Tool label="Clear formatting" onClick={run((c) => c.unsetAllMarks().clearNodes())} icon={RemoveFormatting} />
        <Tool label="Undo" onClick={run((c) => c.undo())} icon={Undo2} disabled={!state.canUndo} />
        <Tool label="Redo" onClick={run((c) => c.redo())} icon={Redo2} disabled={!state.canRedo} />
      </div>

      {/* Table controls - shown while the cursor is inside a table. */}
      {state.table ? (
        <div
          role="toolbar"
          aria-label="Table"
          className="sticky top-[2.875rem] z-10 flex flex-wrap items-center gap-1 border-b border-line bg-brand-50/95 px-2 py-1.5 backdrop-blur"
        >
          <span className="mr-1 text-[0.6875rem] font-bold tracking-wide text-brand-800 uppercase">Table</span>
          <TableTool onClick={run((c) => c.addRowBefore())}>+ Row above</TableTool>
          <TableTool onClick={run((c) => c.addRowAfter())}>+ Row below</TableTool>
          <TableTool onClick={run((c) => c.addColumnBefore())}>+ Column left</TableTool>
          <TableTool onClick={run((c) => c.addColumnAfter())}>+ Column right</TableTool>
          <TableTool onClick={run((c) => c.toggleHeaderRow())}>Header row on/off</TableTool>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-brand-200" />
          <TableTool danger onClick={run((c) => c.deleteRow())}>Delete row</TableTool>
          <TableTool danger onClick={run((c) => c.deleteColumn())}>Delete column</TableTool>
          <TableTool danger onClick={run((c) => c.deleteTable())}>Delete table</TableTool>
        </div>
      ) : null}

      <EditorContent editor={editor} />
    </div>
  );
}

function Tool({ label, icon: Icon, onClick, active = false, disabled = false }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-white hover:text-ink disabled:pointer-events-none disabled:opacity-40",
        active && "bg-white text-brand-800 shadow-sm ring-1 ring-line"
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

function TableTool({ children, onClick, danger = false }) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "rounded-md px-2 py-1 text-xs font-medium ring-1 transition-colors",
        danger
          ? "text-destructive ring-destructive/20 hover:bg-destructive/10"
          : "bg-white text-ink-soft ring-line hover:text-ink hover:ring-brand-300"
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;
}
