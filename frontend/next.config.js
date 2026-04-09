/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        // Fallback to the service name if the env var isn't set during build
        destination: `${process.env.INTERNAL_API_URL || 'http://backend:3001'}/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;