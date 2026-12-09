import { auth } from "@/lib/firebase";

export const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Allows access to habits, habitLogs, goals, journal, focusSessions, and manifestation subcollections
      match /{allPaths=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}`;

type Listener = (hasPermissionError: boolean) => void;
const listeners = new Set<Listener>();
let currentPermissionError = false;

function notifyListeners() {
  listeners.forEach((listener) => listener(currentPermissionError));
}

export function subscribeFirestorePermissionError(listener: Listener): () => void {
  listeners.add(listener);
  listener(currentPermissionError);
  return () => {
    listeners.delete(listener);
  };
}

export function isPermissionDeniedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; message?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = typeof candidate.message === "string" ? candidate.message : "";
  return (
    code === "permission-denied" ||
    code.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  );
}

export function reportFirestoreError(context: string, error: unknown): void {
  if (isPermissionDeniedError(error)) {
    // Ignore transient listener errors emitted during sign-out before unmount completes
    if (!auth.currentUser) return;
    if (!currentPermissionError) {
      currentPermissionError = true;
      notifyListeners();
    }
    console.warn(`[Firestore permission-denied] ${context}`);
    return;
  }

  const msg = error instanceof Error ? error.message : String(error);
  console.warn(`[Firestore] ${context}: ${msg}`);
}

export function clearFirestorePermissionError(): void {
  if (currentPermissionError) {
    currentPermissionError = false;
    notifyListeners();
  }
}
