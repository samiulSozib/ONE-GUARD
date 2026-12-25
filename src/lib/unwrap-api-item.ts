export function unwrapApiItem<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    "item" in payload &&
    (payload as { item?: unknown }).item
  ) {
    return (payload as { item: T }).item
  }

  return payload as T
}
