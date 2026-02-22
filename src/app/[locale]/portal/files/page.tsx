"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FilesGrid } from "@/components/portal/FilesGrid";
import { FileUploader } from "@/components/portal/FileUploader";
import { trackFileUpload, trackFileDownload, trackFileDelete } from "@/lib/analytics";

interface FileItem {
  id: string;
  originalName: string;
  format: string | null;
  size: number;
  width: number | null;
  height: number | null;
  depth: number | null;
  createdAt: string;
}

export default function FilesPage() {
  const { data: session } = useSession();
  const t = useTranslations("portal.files");
  const [files, setFiles] = React.useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchFiles = React.useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      const response = await fetch("/api/files");
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files || []);
      }
    } catch (error) {
      console.error("Failed to fetch files:", error);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.id]);

  React.useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleUpload = async (uploadedFiles: File[]) => {
    const formData = new FormData();
    uploadedFiles.forEach((file) => {
      formData.append("files", file);
    });

    const response = await fetch("/api/files/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    // Track file upload events
    uploadedFiles.forEach((file) => {
      const format = file.name.split(".").pop()?.toLowerCase() || "unknown";
      trackFileUpload({
        file_name: file.name,
        file_size_mb: file.size / (1024 * 1024),
        file_format: format,
        upload_source: "files_page",
      });
    });

    // Refresh file list
    await fetchFiles();
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;

    const fileToDelete = files.find((f) => f.id === id);

    try {
      const response = await fetch(`/api/files/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Track file delete event
        if (fileToDelete) {
          trackFileDelete({
            file_id: id,
            file_name: fileToDelete.originalName,
          });
        }
        setFiles((prev) => prev.filter((file) => file.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete file:", error);
    }
  };

  const handleDownload = (id: string) => {
    const file = files.find((f) => f.id === id);
    if (file) {
      trackFileDownload({
        file_id: id,
        file_name: file.originalName,
      });
    }
    window.open(`/api/files/${id}/download`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[#909090]">{t("loading")}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-[#909090]">{t("subtitle")}</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("upload")}</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUploader onUpload={handleUpload} />
        </CardContent>
      </Card>

      {/* Files Grid */}
      <Card>
        <CardHeader>
          <CardTitle>{t("yourFiles", { count: files.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          <FilesGrid files={files} onDelete={handleDelete} onDownload={handleDownload} />
        </CardContent>
      </Card>
    </div>
  );
}
