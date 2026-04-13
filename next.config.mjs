import createMDX from '@next/mdx';

const isGhPages = process.env.GITHUB_PAGES === 'true';
const repo = 'seventeen-point-one';

const withMDX = createMDX({});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ['ts', 'tsx', 'mdx'],
  ...(isGhPages ? { basePath: `/${repo}`, assetPrefix: `/${repo}/` } : {}),
};

export default withMDX(nextConfig);
