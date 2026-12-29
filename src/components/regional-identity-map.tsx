import { bounds, countries, project, width, height } from '@/lib/geography/regional-map';

// Geographic labels are placed within the countries; concentric rings are
// a non-operational brand motif, not office locations, movements or air routes.
const labels = [
  {name:'السعودية',at:[44.8,23.1]},
  {name:'عُمان',at:[56.3,20.6]},
  {name:'الإمارات',at:[54.3,24.5]},
  {name:'إثيوبيا',at:[39.4,9.6]},
  {name:'الصومال',at:[49.05,8.25]},
  {name:'اليمن',at:[47.2,15.8],focus:true},
] as const;

export function RegionalIdentityMap(){
  const center=project([48,15.7]);
  const [left,top]=project([bounds[0],bounds[3]]);
  const [right,bottom]=project([bounds[2],bounds[1]]);
  return <svg className="regional-identity-map" viewBox={`0 0 ${width} ${height}`} role="img"
    aria-label="خريطة إقليمية مبسطة تبرز اليمن بحدوده وجزره والدول المحيطة به">
    <defs>
      <clipPath id="regional-map-clip"><rect x={left} y={top} width={right-left} height={bottom-top}/></clipPath>
    </defs>
    <g clipPath="url(#regional-map-clip)">
      <g className="regional-map-grid" aria-hidden="true">
        {[35,40,45,50,55,60].map(lon=><path key={lon} d={`M${project([lon,bounds[3]]).join(' ')}V${bottom}`}/>)}
        {[10,15,20,25].map(lat=><path key={lat} d={`M${project([bounds[0],lat]).join(' ')}H${right}`}/>)}
      </g>
      <g className="regional-map-land">
        {countries.filter(f=>f.code!=='YEM').map(f=><path key={f.code} data-country={f.code} d={f.path} fillRule="evenodd"/>)}
      </g>
      <g className="regional-map-orbits" aria-hidden="true">
        <circle cx={center[0]} cy={center[1]} r="104"/>
        <circle cx={center[0]} cy={center[1]} r="177"/>
        <circle className="regional-map-orbit-outer" cx={center[0]} cy={center[1]} r="248"/>
      </g>
      {countries.filter(f=>f.code==='YEM').map(f=><path key={f.code} data-country="YEM" className="regional-map-yemen" d={f.path} fillRule="evenodd"/>)}
      <g className="regional-map-labels" aria-hidden="true">
        {labels.map(label=>{
          const [x,y]=project([...label.at]);
          return <text key={label.name} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className={'focus' in label?'regional-map-label-focus':undefined}>{label.name}</text>
        })}
      </g>
    </g>
  </svg>;
}
