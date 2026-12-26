import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // slim Docker image for Fly.io
  allowedDevOrigins: ["localhost", "127.0.0.1"],
};

export default nextConfig;
