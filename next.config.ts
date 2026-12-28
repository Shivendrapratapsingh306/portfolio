import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',                       // plain files, so it runs on any host
  images: { unoptimized: true },          // images are already compressed WebP
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  outputFileTracingRoot: __dirname,
};
export default config;
