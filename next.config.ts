import type { NextConfig } from "next";
import { INDEXNOW_KEY } from "./src/lib/indexnow";

const nextConfig: NextConfig = {
  async rewrites() {
    // IndexNow key file at /<key>.txt, served from the single key constant.
    return [{ source: `/${INDEXNOW_KEY}.txt`, destination: "/indexnow-key" }];
  },
};

export default nextConfig;
