import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Files",
  description: "Manage your uploaded 3D model files.",
};

export default function FilesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
