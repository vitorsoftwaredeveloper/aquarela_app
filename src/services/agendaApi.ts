import { api } from "./api";
import { getApiErrorStatus } from "./apiError";
import { unwrapItem } from "./unwrap";

export async function buscarAgenda<T>(
  criancaId: string,
  dia: string,
): Promise<T | null> {
  try {
    const { data } = await api.get("/agenda", {
      params: { criancaId, data: dia },
    });
    return unwrapItem<T>(data);
  } catch (err) {
    if (getApiErrorStatus(err) === 404) return null;
    throw err;
  }
}
