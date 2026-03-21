/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't fail build on ESLint warnings (img tags, etc.)
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // Allow Firebase Storage and Google profile images
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "qr-drop-55664.firebasestorage.app" },
    ],
  },
};

export default nextConfig;
