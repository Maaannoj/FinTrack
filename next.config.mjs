/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // No ESLint is wired into this project; don't let linting block the production
  // build. TypeScript type-checking still runs and will fail on real errors.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
