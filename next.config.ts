import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

const nextConfig: NextConfig = {
  experimental: {
    optimizeCss: true,
    // Raise the body size limit from the default 10 MB so large 3D model
    // files (up to 50 MB) can be uploaded through the Next.js API routes.
    proxyClientMaxBodySize: "100mb",
  },
  allowedDevOrigins: [
    "local-origin.dev",
    "*.local-origin.dev",
    "192.168.1.33",
    "192.168.1.15",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**", // allows all paths under this domain
      },
    ],
  },
};

export default withNextIntl(nextConfig);
