export function debounce<T extends Array<unknown>>(
  fn: (...args: T) => void,
  delay = 300,
): (...args: T) => void {
  let timer: ReturnType<typeof setTimeout> | undefined

  return (...args: T) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn(...args)
    }, delay)
  }
}
