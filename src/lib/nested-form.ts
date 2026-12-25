export function setNestedValue<T>(source: T, path: string, value: unknown): T {
  const keys = path.split(".").filter(Boolean)
  if (keys.length === 0) return source

  const cloneLevel = (node: unknown, index: number): unknown => {
    const key = keys[index]
    const isLast = index === keys.length - 1
    const useArray = Array.isArray(node) || /^\d+$/.test(key)

    if (useArray) {
      const next = Array.isArray(node) ? [...node] : []
      const itemIndex = Number(key)
      next[itemIndex] = isLast ? value : cloneLevel(next[itemIndex], index + 1)
      return next
    }

    const next =
      node && typeof node === "object"
        ? { ...(node as Record<string, unknown>) }
        : {}
    next[key] = isLast ? value : cloneLevel(next[key], index + 1)
    return next
  }

  return cloneLevel(source, 0) as T
}
