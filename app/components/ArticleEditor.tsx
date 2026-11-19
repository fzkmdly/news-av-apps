"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";

type Props = {
    initialContent?: string | object,
    onChange?: (json: object, html: string) => void
}

export default function ArticleEditor({ initialContent, onChange }: Props) {
    const editor = useEditor({
      extensions: [
        StarterKit,
        Image,
        Placeholder.configure({ placeholder: "Write your article..." }),
      ],
      content: initialContent ?? "",
      immediatelyRender: false, // required for Next.js SSR
      editorProps: {
        attributes: {
          class: "prose max-w-none min-h-[300px] p-4 focus:outline-none",
        },
      },
      onUpdate: ({ editor }) => {
        onChange?.(editor.getJSON(), editor.getHTML());
      },
    });

    if (!editor) return null;

    const btn = (active: boolean) =>
        `px-2 py-1 rounded border text-sm ${active ? "bg-black text-white" : ""}`;

    return (
      <div className="border rounded-lg">
        <div className="flex flex-wrap gap-2 border-b p-2">
          <button
            type="button"
            className={btn(editor.isActive("bold"))}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            Bold
          </button>
          <button
            type="button"
            className={btn(editor.isActive("italic"))}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            Italic
          </button>
          <button
            type="button"
            className={btn(editor.isActive("heading", { level: 2 }))}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            H2
          </button>
          <button
            type="button"
            className={btn(editor.isActive("bulletList"))}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            List
          </button>
          <button
            type="button"
            className={btn(editor.isActive("blockquote"))}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            Quote
          </button>
        </div>
        <EditorContent editor={editor} />
      </div>
    );
}
