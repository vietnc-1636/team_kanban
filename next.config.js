/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enable custom server for Socket.IO
  // Note: Will be configured in server.js when implementing WebSocket
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

module.exports = nextConfig
