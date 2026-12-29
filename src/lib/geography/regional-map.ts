// Adapted from SAS-Media-Engine scripts/v72/render.mjs (clipRing/renderMap).
// Public-domain Natural Earth 50m geometry, imported and verified offline.
import data from './regional-map.json';
type Point = [number, number];
type Bounds = [number, number, number, number];
export const bounds = data.bounds as Bounds;
export const width = 760;
export const height = 520;
const [west, south, east, north] = bounds;
const cos = Math.cos((north+south)/2 * Math.PI/180);
const scale = Math.min(width/((east-west)*cos), height/(north-south));
const xoff = (width-(east-west)*cos*scale)/2;
const yoff = (height-(north-south)*scale)/2;
const round = (v:number) => Number(v.toFixed(2));
export const project = ([x,y]:Point):Point => [
  round(xoff+(x-west)*cos*scale), round(yoff+(north-y)*scale)
];

/** Same polygon clipping algorithm used by the HyperFrames regional map. */
export function clipRing(r:Point[], b:Bounds=bounds):Point[]{
  const [w,s,e,n]=b;
  const edges:[0|1,number,number][]=[[0,w,1],[0,e,-1],[1,s,1],[1,n,-1]];
  let points=r.slice();
  for(const [axis,limit,sign] of edges){
    if(!points.length)break;
    const out:Point[]=[];
    let prev=points[points.length-1];
    const inside=(p:Point)=>sign*(p[axis]-limit)>=0;
    for(const cur of points){
      if(inside(cur)!==inside(prev)){
        const t=(limit-prev[axis])/(cur[axis]-prev[axis]);
        out.push([prev[0]+t*(cur[0]-prev[0]),prev[1]+t*(cur[1]-prev[1])]);
      }
      if(inside(cur))out.push(cur);
      prev=cur;
    }
    points=out;
  }
  return points.length>=3?points:[];
}

export const countries=data.features.map(feature=>{
  const rings=feature.rings.map(r=>clipRing(r as Point[])).filter(r=>r.length);
  return {
    code:feature.code,
    rings:rings.length,
    path:rings.map(r=>'M'+r.map(point=>project(point).join(',')).join('L')+'Z').join(' ')
  };
}).filter(feature=>feature.path);
