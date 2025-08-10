/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NODE_ENV === 'production' 
      ? 'https://ai-dev-orchestrator-api.onrender.com'
      : 'http://localhost:8000'
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.NODE_ENV === 'production'
          ? 'https://ai-dev-orchestrator-api.onrender.com/api/:path*'
          : 'http://localhost:8000/api/:path*'
      }
    ]
  },
  images: {
    domains: ['localhost', 'ai-dev-orchestrator-api.onrender.com']
  }
}

module.exports = nextConfig