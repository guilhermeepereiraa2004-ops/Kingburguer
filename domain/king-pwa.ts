export const kingPWABackground = '#100c09';
export const kingPWAIcons = [
  {src:'/king-burguer/pwa/icon-192-v1.png',sizes:'192x192',type:'image/png',purpose:'any'},
  {src:'/king-burguer/pwa/icon-512-v1.png',sizes:'512x512',type:'image/png',purpose:'any'},
  {src:'/king-burguer/pwa/maskable-512-v1.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
];
export const kingStorefrontManifest = {
  id:'/',name:'King Burguer',short_name:'King Burguer',lang:'pt-BR',
  description:'O cardápio da King Burguer, sempre por perto.',
  start_url:'/',scope:'/',display:'standalone',orientation:'any',
  background_color:kingPWABackground,theme_color:kingPWABackground,
  categories:['food','shopping'],prefer_related_applications:false,icons:kingPWAIcons,
};

// CSS device dimensions and DPR. Only the matching launch image is requested.
export const kingAppleScreens = [
  [320,568,2],[375,667,2],[414,736,3],[375,812,3],[390,844,3],
  [393,852,3],[402,874,3],[414,896,2],[414,896,3],[428,926,3],
  [430,932,3],[440,956,3],[768,1024,2],[810,1080,2],[820,1180,2],
  [834,1112,2],[834,1194,2],[1024,1366,2],[744,1133,2],
];
export const kingAppleStartupImages = kingAppleScreens.flatMap(([width,height,scale])=>
  ['portrait','landscape'].map(orientation=>({
    url:`/king-burguer/pwa/launch-${(orientation==='portrait'?width:height)*scale}x${(orientation==='portrait'?height:width)*scale}-v1.png`,
    media:`(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${scale}) and (orientation: ${orientation})`,
  })),
);
