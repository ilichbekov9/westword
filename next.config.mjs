/** @type {import('next').NextConfig} */
const config = {
  ...(process.env.WESTWORD_STATIC === '1' ? { output: 'export' } : {}),
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: { cpus: 2 }
};
export default config;
