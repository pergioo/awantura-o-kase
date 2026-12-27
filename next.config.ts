import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Zbundlowany przez webpack socket.io wywraca się w produkcji
  // ("unmask is not a function").
  serverExternalPackages: ["socket.io"],
};

export default nextConfig;
