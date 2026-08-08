import NodePolyfillPlugin from 'node-polyfill-webpack-plugin';

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  httpAgentOptions: {
    keepAlive: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.google.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'image.thum.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  transpilePackages: [
    'genkit',
    '@genkit-ai/core',
    '@genkit-ai/google-genai',
    'zod-to-json-schema',
  ],
  serverExternalPackages: [
    '@opentelemetry/sdk-node',
    'pdf-lib',
    'pdfjs-dist',
    'handlebars',
    'firebase-admin',
    '@google-cloud/firestore',
  ],
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'date-fns', 'clsx'],
  },
  turbopack: {
    resolveAlias: {
      'node:process': 'process/browser',
      'zod/v3': 'zod',
    },
  },
  webpack: (config, { isServer }) => {
    config.experiments = { ...config.experiments, topLevelAwait: true };

    if (!isServer) {
        config.externals = config.externals || [];
        config.externals.push('canvas');
    }
    config.externals = config.externals || [];
    config.externals.push('pdfjs-dist/build/pdf.worker.min.mjs');

    if (!config.resolve) {
      config.resolve = {};
    }
    config.resolve.alias = {
      ...config.resolve.alias,
      'node:process': 'process/browser',
      'zod/v3': 'zod',
    };

    config.plugins.push(new NodePolyfillPlugin());
    
    return config;
  },
};

export default nextConfig;
