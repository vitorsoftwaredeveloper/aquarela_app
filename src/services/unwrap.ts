const corpoDe = (payload: unknown): unknown =>
  payload && typeof payload === "object" && "data" in payload
    ? payload.data
    : payload;

/** Lista sempre array — nunca `undefined`, nunca objeto solto. */
export function unwrapList<T>(payload: unknown): T[] {
  const corpo = corpoDe(payload);
  return Array.isArray(corpo) ? (corpo as T[]) : [];
}

/** Item único; retorna `null` quando a resposta não traz objeto. */
export function unwrapItem<T>(payload: unknown): T | null {
  const corpo = corpoDe(payload);
  return corpo && typeof corpo === "object" ? (corpo as T) : null;
}

export function exigirItem<T>(payload: unknown, operacao: string): T {
  const item = unwrapItem<T>(payload);
  if (!item) throw new Error(`Resposta inesperada ao ${operacao}.`);
  return item;
}
