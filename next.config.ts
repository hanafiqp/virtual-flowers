import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Personal bouquet links and their preview images stay out of search engines.
  async headers() {
    return [{ source: "/b/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
