import { bounds, countries, inkOrbit, project, width, height } from '@/lib/geography/regional-map';

// The boundary lines use real source geometry; only line width changes.
// The irregular, open orbits are decorative ink marks, not routes or coverage.
const labels = [
  {name:'السعودية',at:[44.8,23.1]},
  {name:'عُمان',at:[56.3,20.6]},
  {name:'الإمارات',at:[54.3,24.5]},
  {name:'إثيوبيا',at:[39.4,9.6]},
  {name:'الصومال',at:[49.05,8.65]},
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
      <g className="regional-map-ink-orbits" aria-hidden="true">
        <path d={inkOrbit([center[0]-3,center[1]-8],150,111,-2.55,5.6,.7,2.35)}/>
        <path className="regional-map-ink-orbit-outer" d={inkOrbit([center[0]-15,center[1]-18],224,168,.56,5.15,2.1,1.8)}/>
      </g>
      <g className="regional-map-land">
        {countries.filter(f=>f.code!=='YEM'&&f.inkPath).map(f=><path key={f.code} data-country={f.code} d={f.inkPath} fillRule="evenodd"/>)}
      </g>
      {countries.filter(f=>f.code==='YEM').map(f=><g key={f.code}>
        <path data-country="YEM" className="regional-map-yemen" d={f.path} fillRule="evenodd"/>
        <path className="regional-map-yemen-outline" d={f.inkPath} fillRule="evenodd"/>
      </g>)}
      <g className="regional-map-labels" aria-hidden="true">
        {labels.map(label=>{
          const [x,y]=project([...label.at]);
          return <text key={label.name} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className={'focus' in label?'regional-map-label-focus':undefined}>{label.name}</text>
        })}
      </g>
    </g>
  </svg>;
}
