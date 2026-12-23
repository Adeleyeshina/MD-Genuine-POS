import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import UnderlineExtension from '@tiptap/extension-underline'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  ChevronDown,
  Code,
  Italic,
  Link2,
  List,
  ListOrdered,
  Paperclip,
  Quote,
  Send,
  Smile,
  Strikethrough,
  Trash2,
  Underline,
} from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
  label?: string
  required?: boolean
  error?: string
  hint?: string
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  containerClassName?: string
}

const RichTextEditor = ({
  label,
  required,
  error,
  hint,
  placeholder = 'Type your message',
  value = '',
  onChange,
  containerClassName,
}: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'min-h-28 p-3 text-large text-grey-900 outline-none focus:outline-none',
      },
    },
    onUpdate: ({ editor: instance }) => {
      const html = instance.isEmpty ? '' : instance.getHTML()
      onChange?.(html)
    },
  })

  // Sync external form resets
  useEffect(() => {
    if (!editor) return
    const current = editor.isEmpty ? '' : editor.getHTML()
    if (value !== current) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [editor, value])

  const handleLink = () => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Enter URL', previousUrl ?? 'https://')
    if (url === null) return
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const toolbarButtons = [
    {
      label: 'Bold',
      icon: Bold,
      isActive: editor?.isActive('bold') ?? false,
      onClick: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      label: 'Italic',
      icon: Italic,
      isActive: editor?.isActive('italic') ?? false,
      onClick: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      label: 'Underline',
      icon: Underline,
      isActive: editor?.isActive('underline') ?? false,
      onClick: () => editor?.chain().focus().toggleUnderline().run(),
    },
    {
      label: 'Strikethrough',
      icon: Strikethrough,
      isActive: editor?.isActive('strike') ?? false,
      onClick: () => editor?.chain().focus().toggleStrike().run(),
    },
    {
      label: 'Link',
      icon: Link2,
      isActive: editor?.isActive('link') ?? false,
      onClick: handleLink,
    },
    {
      label: 'Ordered list',
      icon: ListOrdered,
      isActive: editor?.isActive('orderedList') ?? false,
      onClick: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      label: 'Bullet list',
      icon: List,
      isActive: editor?.isActive('bulletList') ?? false,
      onClick: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      label: 'Quote',
      icon: Quote,
      isActive: editor?.isActive('blockquote') ?? false,
      onClick: () => editor?.chain().focus().toggleBlockquote().run(),
    },
    {
      label: 'Code',
      icon: Code,
      isActive: editor?.isActive('code') ?? false,
      onClick: () => editor?.chain().focus().toggleCode().run(),
    },
  ]

  return (
    <div className={cn('flex flex-col gap-1 w-full', containerClassName)}>
      {label && (
        <span className="text-large font-medium text-grey-900 text-left">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </span>
      )}

      <div
        className={cn(
          'rounded-[6px] border bg-brand-white overflow-hidden transition-colors',
          error
            ? 'border-danger focus-within:border-danger'
            : 'border-secondary-soft focus-within:border-brand-primary',
        )}
      >
        <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-secondary-soft/60">
          {toolbarButtons.map(({ label: btnLabel, icon: Icon, isActive, onClick }) => (
            <button
              key={btnLabel}
              type="button"
              onClick={onClick}
              aria-label={btnLabel}
              title={btnLabel}
              className={cn(
                'size-8 rounded-[4px] flex items-center justify-center cursor-pointer transition-colors',
                isActive
                  ? 'bg-primary-100 text-brand-primary'
                  : 'text-grey-600 hover:bg-light-500 hover:text-grey-900',
              )}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>

        <EditorContent editor={editor} />

        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Attach file"
              className="size-8 rounded-[4px] flex items-center justify-center text-grey-600 hover:bg-light-500 hover:text-grey-900 cursor-pointer"
            >
              <Paperclip className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Insert emoji"
              className="size-8 rounded-[4px] flex items-center justify-center text-grey-600 hover:bg-light-500 hover:text-grey-900 cursor-pointer"
            >
              <Smile className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                editor?.commands.clearContent(true)
                onChange?.('')
              }}
              aria-label="Clear description"
              className="size-8 rounded-[4px] flex items-center justify-center text-grey-600 hover:bg-danger-soft hover:text-danger cursor-pointer"
            >
              <Trash2 className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 text-grey-500 pr-1">
            <Send className="size-4" />
            <span className="h-4 w-px bg-secondary-soft mx-1" />
            <ChevronDown className="size-3.5" />
          </div>
        </div>
      </div>

      {error ? (
        <p className="text-small text-danger text-left">{error}</p>
      ) : (
        hint && <p className="text-large text-grey-500 text-left">{hint}</p>
      )}
    </div>
  )
}

export default RichTextEditor
