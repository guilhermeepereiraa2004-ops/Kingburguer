import {kingStorefrontManifest} from '@/domain/king-pwa';

export function GET(){
  return Response.json(kingStorefrontManifest,{headers:{
    'Content-Type':'application/manifest+json','Cache-Control':'public, max-age=0, must-revalidate',
  }});
}
