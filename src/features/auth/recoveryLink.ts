export const RECOVERY_PATH = "/redefinir-senha";
export const PASSWORD_CHANGED_VALUE = "redefinida";
export const PASSWORD_CHANGED_QUERY = `senha=${PASSWORD_CHANGED_VALUE}`;
export const PASSWORD_CHANGED_NOTICE =
  "Senha nova guardada. Agora é só entrar com ela.";

export interface RecoveryLink {
  username: string;
  code: string;
}

export function parseRecoveryHash(hash: string): RecoveryLink | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const username = params.get("u")?.trim();
  const code = params.get("c")?.trim();
  return username && code ? { username, code } : null;
}

const DEAD_LINK_ERRORS = new Set([
  "CodeMismatchException",
  "ExpiredCodeException",
  "UserNotFoundException",
]);

const UNKNOWN_USERNAME_MESSAGE = /username\/client id combination not found/i;

function errorField(error: unknown, field: "name" | "message"): string {
  return error && typeof error === "object" && field in error
    ? String((error as Record<string, unknown>)[field])
    : "";
}

export function isDeadLinkError(error: unknown): boolean {
  return (
    DEAD_LINK_ERRORS.has(errorField(error, "name")) ||
    UNKNOWN_USERNAME_MESSAGE.test(errorField(error, "message"))
  );
}

export function isUnknownUserError(error: unknown): boolean {
  return (
    errorField(error, "name") === "UserNotFoundException" ||
    UNKNOWN_USERNAME_MESSAGE.test(errorField(error, "message"))
  );
}
