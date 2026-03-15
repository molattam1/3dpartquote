"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Upload, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadResult {
  id: string;
  originalName: string;
  format: string | null;
  size: number;
  createdAt: string;
}

interface FileUploaderProps {
  /** POST endpoint that accepts multipart/form-data with field "files" */
  uploadUrl: string;
  /** Called after a successful upload with the server's file list + original File objects */
  onSuccess?: (uploaded: UploadResult[], files: File[]) => void;
  accept?: string;
  maxSize?: number; // MB
  multiple?: boolean;
}

const DEFAULT_ACCEPT = ".stl,.obj,.3mf,.step,.stp,.iges,.igs,.fbx,.glb,.gcode,.gc,.g";

export function FileUploader({
  uploadUrl,
  onSuccess,
  accept = DEFAULT_ACCEPT,
  maxSize = 50,
  multiple = true,
}: FileUploaderProps) {
  const t = useTranslations("portal.files");
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [isRetrying, setIsRetrying] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const xhrRef = React.useRef<XMLHttpRequest | null>(null);

  const validateFiles = (files: File[]): string | null => {
    const maxBytes = maxSize * 1024 * 1024;
    const accepted = accept.split(",").map((e) => e.trim().toLowerCase());
    for (const file of files) {
      const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
      if (!accepted.includes(ext)) {
        return t("errorUnsupportedType", { extension: ext, accepted: accept });
      }
      if (file.size > maxBytes) {
        return t("errorFileTooLarge", { fileName: file.name, maxSize: String(maxSize) });
      }
    }
    return null;
  };

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    const err = validateFiles(arr);
    if (err) { setError(err); return; }
    setError(null);
    setSelectedFiles((prev) => [...prev, ...arr]);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = "";
  };
  const removeFile = (i: number) => setSelectedFiles((prev) => prev.filter((_, j) => j !== i));

  const uploadViaXHR = (files: File[], attempt: number): Promise<UploadResult[]> =>
    new Promise((resolve, reject) => {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));

      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener("load", () => {
        xhrRef.current = null;
        let body: { files?: UploadResult[]; message?: string } = {};
        try { body = JSON.parse(xhr.responseText); } catch { /* ok */ }

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(body.files ?? []);
          return;
        }

        // Retry once on server error (5xx) or network timeout
        if (xhr.status >= 500 && attempt < 2) {
          setIsRetrying(true);
          setUploadProgress(0);
          setTimeout(() => {
            setIsRetrying(false);
            uploadViaXHR(files, attempt + 1).then(resolve).catch(reject);
          }, 2500);
          return;
        }

        reject(new Error(body.message || t("errorUploadFailed")));
      });

      xhr.addEventListener("error", () => {
        xhrRef.current = null;
        if (attempt < 2) {
          setIsRetrying(true);
          setUploadProgress(0);
          setTimeout(() => {
            setIsRetrying(false);
            uploadViaXHR(files, attempt + 1).then(resolve).catch(reject);
          }, 2500);
        } else {
          reject(new Error(t("errorUploadFailed")));
        }
      });

      xhr.addEventListener("timeout", () => {
        xhrRef.current = null;
        reject(new Error("Upload timed out. Please check your connection and try again."));
      });

      xhr.timeout = 10 * 60 * 1000; // 10 minutes — generous for large 3D files
      xhr.open("POST", uploadUrl);
      xhr.send(formData);
    });

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const uploaded = await uploadViaXHR(selectedFiles, 1);
      onSuccess?.(uploaded, selectedFiles);
      setSelectedFiles([]);
      setUploadProgress(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorUploadFailed"));
    } finally {
      setIsUploading(false);
      setIsRetrying(false);
    }
  };

  // Cancel in-flight XHR if the component unmounts mid-upload
  React.useEffect(() => () => { xhrRef.current?.abort(); }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-[6px] p-8 text-center
          transition-all duration-200
          ${isUploading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
          ${isDragging
            ? "border-[#404040] bg-[#151515]"
            : "border-[#2A2A2A] hover:border-[#404040] hover:bg-[#151515]"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
          disabled={isUploading}
        />
        <Upload
          className={`w-12 h-12 mx-auto mb-4 ${isDragging ? "text-[#EFEFEF]" : "text-[#4A4A4A]"}`}
        />
        <p className="text-[#EFEFEF] font-medium mb-1">
          {isDragging ? t("dropHere") : t("dragDrop")}
        </p>
        <p className="text-sm text-[#4A4A4A]">{t("orBrowse")}</p>
        <p className="text-xs text-[#272727] mt-2">{t("maxSize", { size: maxSize })}</p>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[4px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444] text-sm">
          {error}
        </div>
      )}

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          {selectedFiles.map((file, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-[4px] bg-[#151515] border border-[#1E1E1E]"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#909090] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-[#EFEFEF] truncate">{file.name}</p>
                  <p className="text-xs text-[#4A4A4A]">{formatSize(file.size)}</p>
                </div>
              </div>
              {!isUploading && (
                <button
                  onClick={() => removeFile(i)}
                  className="p-1 rounded-[3px] text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}

          {/* Progress bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#909090]">
                <span>
                  {isRetrying
                    ? "Retrying upload…"
                    : uploadProgress < 100
                    ? "Uploading…"
                    : "Processing…"}
                </span>
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <span>{uploadProgress}%</span>
                )}
              </div>
              <div className="h-1.5 rounded-full bg-[#1E1E1E] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#EFEFEF] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleUpload}
            isLoading={isUploading}
            disabled={isUploading}
            className="w-full"
          >
            {t("uploadCount", { count: selectedFiles.length })}
          </Button>
        </div>
      )}
    </div>
  );
}
