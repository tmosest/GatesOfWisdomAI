/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Value is read at build time in Docker
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://api:5057';
    return [{ source: '/api/:path*', destination: `${api}/:path*` }];
  },
};
module.exports = nextConfig;
