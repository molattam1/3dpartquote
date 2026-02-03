"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FilesGrid } from "@/components/portal/FilesGrid";
import { FileUploader } from "@/components/portal/FileUploader";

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

    // Refresh file list
    await fetchFiles();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const response = await fetch(`/api/files/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setFiles((prev) => prev.filter((file) => file.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete file:", error);
    }
  };

  const handleDownload = (id: string) => {
    window.open(`/api/files/${id}/download`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-zinc-400">Loading files...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Files</h1>
        <p className="text-zinc-400">Manage your uploaded 3D files</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Files</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUploader onUpload={handleUpload} />
        </CardContent>
      </Card>

      {/* Files Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Your Files ({files.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <FilesGrid files={files} onDelete={handleDelete} onDownload={handleDownload} />
        </CardContent>
      </Card>
    </div>
  );
}
