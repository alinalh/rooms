import axios from "axios";

/**
 * Достаёт из ошибки текст, который можно показать пользователю.
 * Сервер присылает ошибки в формате Problem Details: человекочитаемое описание лежит в поле detail.
 */
export function getErrorMessage(e: unknown, fallback = "Что-то пошло не так"): string {
  if (axios.isAxiosError(e)) {
    const detail = (e.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string" && detail) return detail;
    if (!e.response) return "Нет связи с сервером";
  }
  return e instanceof Error && e.message ? e.message : fallback;
}