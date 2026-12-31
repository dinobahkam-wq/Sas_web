import localFont from 'next/font/local';
import { RegionalIdentityMap } from './regional-identity-map';
import { SloganReveal } from './slogan-reveal';
import { atlasHeaderEnabled } from '@/lib/editorial-experience';

// The original, unmodified headline font from SAS_Platform.
const sloganFont=localFont({
  src:'../app/fonts/thmanyah-serif-display/thmanyah-serif-display-regular.otf',
  weight:'400',
  style:'normal',
  display:'swap',
  preload:true,
  adjustFontFallback:false,
  variable:'--font-sas-slogan',
});

const first='مِن الخَبر،';
const second='إِلى المعرِفَة';

// The previous SAS_Platform slogan's phrase boundaries and diacritics are
// retained. The outline and fill reveal animate the whole shaped Arabic line.
export function HomeIdentity(){
  const atlas = atlasHeaderEnabled();
  return <section className={`home-identity regional-identity ${sloganFont.variable}${atlas ? ' home-identity--atlas' : ''}`} aria-labelledby="home-identity-heading">
    <div className="container home-identity-inner">
      <div className="home-identity-copy">
        {!atlas && <p className="home-identity-name">ساس للإعلام والدراسات</p>}
        <SloganReveal first={first} second={second}/>
        {atlas && <>
          <p className="home-identity-name">ساس للإعلام والدراسات</p>
          <p className="home-identity-subtitle">رؤية تحليلية معمقة</p>
        </>}
      </div>
      <div className="home-identity-graphic"><RegionalIdentityMap/></div>
    </div>
  </section>;
}
