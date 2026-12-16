import type {NextConfig} from 'next';
const config:NextConfig={
  devIndicators:false,
  images:{qualities:[75,90]},
  async headers() {
    // These asset URLs change when the artwork changes.
    const images = [
      '/fonts/poppins/king-loader-v1.woff2',
      '/king-burguer/hero-royal/burger-crown-juicy-v4-2x.webp',
      '/king-burguer/hero-royal/burger-crown-v5-:width(1672|2400).webp',
      '/king-burguer/hero-royal/layers-v1/:path*',
    ].map(source => ({
      source,
      headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}],
    }));
    return [...images,{source:'/king-storefront-sw.js',headers:[
      {key:'Cache-Control',value:'no-cache, no-store, must-revalidate'},
      {key:'X-Content-Type-Options',value:'nosniff'},
    ]}];
  },
};
export default config;
