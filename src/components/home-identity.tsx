import localFont from 'next/font/local';
import { RegionalIdentityMap } from './regional-identity-map';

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
  return <section className={`home-identity regional-identity ${sloganFont.variable}`} aria-labelledby="home-identity-heading">
    <div className="container home-identity-inner">
      <div className="home-identity-copy">
        <p className="home-identity-name">ساس للإعلام والدراسات</p>
        <h1 id="home-identity-heading" aria-label={first+' '+second}>
          <span className="regional-slogan-segment" data-text={first} aria-hidden="true"><span>{first}</span></span>{' '}
          <span className="regional-slogan-segment regional-slogan-second" data-text={second} aria-hidden="true"><span>{second}</span></span>
        </h1>
      </div>
      <div className="home-identity-graphic"><RegionalIdentityMap/></div>
    </div>
  </section>;
}
