// Adapted from SAS-Media-Engine scripts/v72/render.mjs (clipRing/renderMap).
// Public-domain Natural Earth 50m geometry, imported and verified offline.
import data from './regional-map.json';
export type Point = [number, number];
export type Bounds = [number, number, number, number];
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

// Preserve actual geographic line segments. Unlike clipped polygon fills, an
// open boundary trace never creates a fictional straight border on the frame.
const same=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7;
function clipSegment(a:Point,b:Point,box:Bounds):[Point,Point]|null {
  const [w,s,e,n]=box,dx=b[0]-a[0],dy=b[1]-a[1];
  let lo=0,hi=1;
  for(const [p,q] of [[-dx,a[0]-w],[dx,e-a[0]],[-dy,a[1]-s],[dy,n-a[1]]]){
    if(p===0){if(q<0)return null;continue;}
    const t=q/p;
    if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
    if(lo>hi)return null;
  }
  if(hi-lo<1e-10)return null;
  return [[a[0]+dx*lo,a[1]+dy*lo],[a[0]+dx*hi,a[1]+dy*hi]];
}
export function clipBoundary(ring:Point[],box:Bounds=bounds):Point[][]{
  if(ring.length<2)return [];
  const points=same(ring[0],ring[ring.length-1])?ring:[...ring,ring[0]];
  const runs:Point[][]=[];
  let run:Point[]=[];
  const finish=()=>{if(run.length>1)runs.push(run);run=[]};
  for(let k=1;k<points.length;k++){
    const cut=clipSegment(points[k-1],points[k],box);
    if(!cut){finish();continue;}
    if(run.length&&!same(run[run.length-1],cut[0]))finish();
    if(!run.length)run.push(cut[0]);
    run.push(cut[1]);
    if(!same(cut[1],points[k]))finish();
  }
  finish();
  // A closed source ring can have one visible trace spanning the array seam.
  if(runs.length>1&&same(runs[runs.length-1].at(-1)!,runs[0][0])){
    runs[0]=[...runs.pop()!,...runs[0].slice(1)];
  }
  return runs;
}

const dist=(a:Point,b:Point)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const lerp=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const unit=(a:Point,b:Point):Point=>{const d=dist(a,b)||1;return [(b[0]-a[0])/d,(b[1]-a[1])/d]};
const shapePath=(points:Point[])=>'M'+points.map(p=>p.map(round).join(',')).join('L')+'Z';

/**
 * A real variable-width pen ribbon centred on an unchanged polyline.
 * Open ends taper geometrically to a point rather than fading or blurring.
 * Densification only interpolates on original line segments.
 */
export function penRibbon(trace:Point[],weight=2.1,taperLength=52):string{
  if(trace.length<2)return '';
  const points:Point[]=[trace[0]];
  for(let i=1;i<trace.length;i++){
    const a=trace[i-1],b=trace[i],length=dist(a,b);
    if(length<.001)continue;
    const n=Math.ceil(length/7);
    for(let j=1;j<=n;j++)points.push(lerp(a,b,j/n));
  }
  if(points.length<2)return '';
  const closed=same(points[0],points.at(-1)!);
  const distances=[0];
  for(let i=1;i<points.length;i++)distances.push(distances[i-1]+dist(points[i-1],points[i]));
  const total=distances.at(-1)!;
  if(total<.01)return '';
  const left:Point[]=[],right:Point[]=[];
  for(let i=0;i<points.length;i++){
    const prev=points[i===0?(closed?points.length-2:0):i-1];
    const next=points[i===points.length-1?(closed?1:i):i+1];
    const a=unit(prev,points[i]),b=unit(points[i],next);
    let dx=a[0]+b[0],dy=a[1]+b[1];
    if(Math.hypot(dx,dy)<1e-6){[dx,dy]=dist(prev,points[i])>0?a:b;}
    const len=Math.hypot(dx,dy)||1;
    const d=distances[i],taper=closed?1:Math.min(1,d/taperLength,(total-d)/taperLength);
    const pressure=closed?1:.96+.04*Math.sin(d/26);
    const half=weight*.5*Math.pow(Math.max(0,taper),.82)*pressure;
    const nx=-dy/len*half,ny=dx/len*half;
    left.push([points[i][0]+nx,points[i][1]+ny]);
    right.push([points[i][0]-nx,points[i][1]-ny]);
  }
  return closed?shapePath(left)+' '+shapePath(right):shapePath([...left,...right.reverse()]);
}

// Hand-inked editorial reach, not geographic coordinates or measured radii.
export function inkOrbit(center:Point,rx:number,ry:number,start:number,sweep:number,phase:number,weight:number){
  const points:Point[]=[];
  for(let i=0;i<=108;i++){
    const t=start+sweep*i/108;
    const r=1+.036*Math.sin(t*3+phase)+.023*Math.cos(t*5-phase);
    const x=rx*r*Math.cos(t),y=ry*r*Math.sin(t);
    const rotation=-.14;
    points.push([center[0]+x*Math.cos(rotation)-y*Math.sin(rotation),center[1]+x*Math.sin(rotation)+y*Math.cos(rotation)]);
  }
  return penRibbon(points,weight,40);
}

export const countries=data.features.map(feature=>{
  const rings=feature.rings.map(r=>clipRing(r as Point[])).filter(r=>r.length);
  const boundary=feature.rings.flatMap(r=>clipBoundary(r as Point[])).map(r=>r.map(project));
  return {
    code:feature.code,
    rings:rings.length,
    path:rings.map(r=>'M'+r.map(point=>project(point).join(',')).join('L')+'Z').join(' '),
    inkPath:boundary.map(line=>penRibbon(line)).filter(Boolean).join(' ')
  };
}).filter(feature=>feature.path);
