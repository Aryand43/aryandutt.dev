/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Writing is not published at the moment; old links land on the home page.
      { source: "/blog", destination: "/", permanent: false },
      { source: "/blog/:slug", destination: "/", permanent: false },
      { source: "/writing", destination: "/", permanent: false },
      { source: "/writing/:slug", destination: "/", permanent: false },
      { source: "/projects", destination: "/work", permanent: true },
      // Research was folded into Experience and About.
      { source: "/research", destination: "/experience", permanent: true },
      {
        source: "/work/systematic-trading-research-platform",
        destination: "/work/agentic-trading-research-platform",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
