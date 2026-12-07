/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: '',
  env: {
    NEXT_PUBLIC_BASE_PATH: '',
    NEXT_PUBLIC_RECOGNITION_API_URL:
      'https://energymuse-recognition-kn7oqlibpq-an.a.run.app/api/taiji',
  },
};

export default nextConfig;
