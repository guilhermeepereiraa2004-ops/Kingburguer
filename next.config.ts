import type {NextConfig} from 'next';
const config:NextConfig={
  devIndicators:false,
  images:{qualities:[75,90]},
  async headers() {
    // These asset URLs change when the artwork changes.
    return [
      '/fonts/poppins/king-loader-v1.woff2',
      '/king-burguer/hero-royal/burger-crown-juicy-v4-2x.webp',
      '/king-burguer/hero-royal/burger-crown-v5-:width(1672|2400).webp',
      '/king-burguer/hero-royal/layers-v1/:path*',
    ].map(source => ({
      source,
      headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}],
    }));
  },
};
export default config;
