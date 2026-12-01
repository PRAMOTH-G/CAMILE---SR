/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/webp'],
  },
  env: {
    NEXT_PUBLIC_APP_NAME: 'Camille',
    NEXT_PUBLIC_BRAND_NAME: 'Saint Roman',
  },
}

module.exports = nextConfig
