/** @type {import('next').NextConfig} */
const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  reactStrictMode: true,
  ...(isGitHubPages
    ? {
        output: 'export',
        trailingSlash: true,
        images: { unoptimized: true },
        basePath: '/my-site',
      }
    : {
        async rewrites() {
          return [
            { source: '/hall', destination: '/hall/index.html' },
            { source: '/hall/', destination: '/hall/index.html' },
          ];
        },
      }),
};

export default nextConfig;
