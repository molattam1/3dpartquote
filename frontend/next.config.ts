import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

const nextConfig: NextConfig = {
  experimental: {
    optimizeCss: true,
    // Student verification docs cap at 5 MB in the API route; 10mb leaves
    // headroom for multipart overhead without inviting abuse.
    proxyClientMaxBodySize: "10mb",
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
