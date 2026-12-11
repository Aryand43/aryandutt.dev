/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // /blog was renamed to /writing; keep the old URLs resolvable.
  async redirects() {
    return [
      { source: "/blog", destination: "/writing", permanent: true },
      { source: "/blog/:slug", destination: "/writing/:slug", permanent: true },
      { source: "/projects", destination: "/work", permanent: true },
      // Research was folded into Experience and About.
      { source: "/research", destination: "/experience", permanent: true },
      {
        source: "/work/systematic-trading-research-platform",
        destination: "/work/agentic-trading-research-platform",
        permanent: true,
      },
      {
        source: "/writing/hello-world",
        destination: "/writing/between-solvers-and-models",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
