"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Trash2, Download, Eye } from "lucide-react";

interface FileItem {
  id: string;
  originalName: string;
  format?: string | null;
  size: number;
  width?: number | null;
  height?: number | null;
  depth?: number | null;
  createdAt: string;
}

interface FilesGridProps {
  files: FileItem[];
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
}

export function FilesGrid({ files, onDelete, onView, onDownload }: FilesGridProps) {
  const locale = useLocale();
  const t = useTranslations("portal.files");

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDimensions = (file: FileItem) => {
    if (file.width && file.height && file.depth) {
      return `${file.width.toFixed(1)} x ${file.height.toFixed(1)} x ${file.depth.toFixed(1)} mm`;
    }
    return null;
  };

  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-500">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>{t("noFiles")}</p>
        <p className="text-sm mt-1">{t("noFilesDescription")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {files.map((file) => (
        <Card key={file.id} className="group hover:border-white/20 transition-colors">
          <CardContent className="p-4">
            {/* File Icon & Format */}
            <div className="flex items-start justify-between mb-3">
              <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <FileText className="w-6 h-6 text-blue-400" />
              </div>
              {file.format && (
                <span className="text-xs font-medium text-zinc-500 uppercase">
                  {file.format}
                </span>
              )}
            </div>

            {/* File Name */}
            <h3 className="text-sm font-medium text-white truncate mb-1" title={file.originalName}>
              {file.originalName}
            </h3>

            {/* File Info */}
            <div className="space-y-1 text-xs text-zinc-500 mb-4">
              <p>{formatSize(file.size)}</p>
              {formatDimensions(file) && <p>{formatDimensions(file)}</p>}
              <p>{formatDate(file.createdAt)}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {onView && (
                <button
                  onClick={() => onView(file.id)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                  title={t("view")}
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              {onDownload && (
                <button
                  onClick={() => onDownload(file.id)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                  title={t("download")}
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(file.id)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title={t("delete")}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
