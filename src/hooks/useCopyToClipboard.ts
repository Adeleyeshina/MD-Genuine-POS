import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'

export function useCopyToClipboard(successMessage = 'Copied to clipboard') {
  const [copiedText, setCopiedText] = useState<string | null>(null)

  const copy = useCallback(
    async (text: string, customMessage?: string) => {
      if (!text) return false
      try {
        await navigator.clipboard.writeText(text)
        setCopiedText(text)
        toast.success(customMessage ?? successMessage)
        return true
      } catch {
        toast.error('Failed to copy')
        return false
      }
    },
    [successMessage],
  )

  return { copiedText, copy }
}
