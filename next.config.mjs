import { withSentryConfig } from "@sentry/nextjs/config";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Vercel's free analytics count visits per path but not UTM tags, so each
  // channel, and every shared result, gets a path of its own. They all show the
  // home page. /go links preview in English: they are posted abroad.
  async rewrites() {
    return [
      { source: "/go/:channel(reddit|letterboxd|x|meta|ph)", destination: "/?lang=en" },
      { source: "/s", destination: "/" },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  silent: true,
  sourcemaps: {
    disable: true,
  },
  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
  },
});
