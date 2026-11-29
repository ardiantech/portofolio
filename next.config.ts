import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Gambar project bisa berasal dari Supabase Storage atau URL eksternal
    // yang diisi lewat admin. Izinkan https agar next/image tidak menolak host.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;