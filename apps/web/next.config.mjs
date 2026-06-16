/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  transpilePackages: ["@hireready/shared-types", "@hireready/shared-utils"],
};

export default nextConfig;
