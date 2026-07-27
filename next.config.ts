import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // gera um build de produção compacto, ideal para Docker
  output: "standalone",
};

export default nextConfig;
