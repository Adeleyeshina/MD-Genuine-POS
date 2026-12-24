import { useEffect } from 'react'

interface ShortcutOptions {
  ctrlOrMeta?: boolean
  shift?: boolean
  alt?: boolean
  enabled?: boolean
}

export function useKeyboardShortcut(
  key: string,
  callback: (event: KeyboardEvent) => void,
  options: ShortcutOptions = {},
) {
  const { ctrlOrMeta = false, shift = false, alt = false, enabled = true } =
    options

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const matchesKey = event.key.toLowerCase() === key.toLowerCase()
      const matchesMod = ctrlOrMeta ? event.metaKey || event.ctrlKey : true
      const matchesShift = shift ? event.shiftKey : true
      const matchesAlt = alt ? event.altKey : true

      if (matchesKey && matchesMod && matchesShift && matchesAlt) {
        callback(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, callback, ctrlOrMeta, shift, alt, enabled])
}
