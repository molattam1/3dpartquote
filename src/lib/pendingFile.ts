// Module-level store for a file dropped in the hero dropzone.
// Lives for the duration of the browser session (cleared after quote page picks it up).
let _pendingFile: File | null = null;

export function setPendingFile(file: File) {
  _pendingFile = file;
}

export function consumePendingFile(): File | null {
  const f = _pendingFile;
  _pendingFile = null;
  return f;
}
