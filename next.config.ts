import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image autonome pour le conteneur de production (ADR 009).
  output: "standalone",
};

export default nextConfig;
