"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Upload, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileUploaderProps {
  onUpload: (files: File[]) => Promise<void>;
  accept?: string;
  maxSize?: number; // in MB
  multiple?: boolean;
}

export function FileUploader({
  onUpload,
  accept = ".stl,.obj,.3mf,.step,.stp,.iges,.igs,.fbx,.glb,.gcode,.gc,.g",
  maxSize = 50,
  multiple = true,
}: FileUploaderProps) {
  const t = useTranslations("portal.files");
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFiles = (files: File[]) => {
    const maxBytes = maxSize * 1024 * 1024;
    const acceptedExtensions = accept.split(",").map((ext) => ext.trim().toLowerCase());

    for (const file of files) {
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      if (!acceptedExtensions.includes(extension)) {
        return t("errorUnsupportedType", { extension, accepted: accept });
      }
      if (file.size > maxBytes) {
        return t("errorFileTooLarge", { fileName: file.name, maxSize: String(maxSize) });
      }
    }
    return null;
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validationError = validateFiles(fileArray);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSelectedFiles((prev) => [...prev, ...fileArray]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setError(null);

    try {
      await onUpload(selectedFiles);
      setSelectedFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorUploadFailed"));
    } finally {
      setIsUploading(false);
    }
  };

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
        onClick={() => inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-[6px] p-8 text-center cursor-pointer
          transition-all duration-200
          ${
            isDragging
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
        />
        <Upload
          className={`w-12 h-12 mx-auto mb-4 ${
            isDragging ? "text-[#EFEFEF]" : "text-[#4A4A4A]"
          }`}
        />
        <p className="text-[#EFEFEF] font-medium mb-1">
          {isDragging ? t("dropHere") : t("dragDrop")}
        </p>
        <p className="text-sm text-[#4A4A4A]">
          {t("orBrowse")}
        </p>
        <p className="text-xs text-[#272727] mt-2">{t("maxSize", { size: maxSize })}</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 rounded-[4px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444] text-sm">
          {error}
        </div>
      )}

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 rounded-[4px] bg-[#151515] border border-[#1E1E1E]"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#909090]" />
                <div>
                  <p className="text-sm text-[#EFEFEF]">{file.name}</p>
                  <p className="text-xs text-[#4A4A4A]">{formatSize(file.size)}</p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="p-1 rounded-[3px] text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          <Button
            onClick={handleUpload}
            isLoading={isUploading}
            className="w-full"
          >
            {t("uploadCount", { count: selectedFiles.length })}
          </Button>
        </div>
      )}
    </div>
  );
}
