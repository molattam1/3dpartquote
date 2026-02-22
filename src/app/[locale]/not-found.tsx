// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-[#EFEFEF]">Page Not Found</h2>
      <p className="text-[#909090]">Could not find requested resource</p>
      <Link href="/" className="text-[#909090] hover:text-[#EFEFEF] underline">
        Return Home
      </Link>
    </div>
  );
}
