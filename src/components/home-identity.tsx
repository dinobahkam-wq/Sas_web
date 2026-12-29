// A real, separately credited identity photograph — never an article thumbnail.
export function HomeIdentity(){
  return <section className="home-identity" aria-labelledby="home-identity-heading">
    <figure className="home-identity-photo">
      <img
        src="/brand/photography/shibam-1999.jpg"
        alt="المباني الطينية الشاهقة لمدينة شبام التاريخية في وادي حضرموت"
        width={2000}
        height={1320}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
      <figcaption className="home-photo-credit">
        <a href="https://commons.wikimedia.org/wiki/File:Shibam_Wadi_Hadhramaut_Yemen.jpg">شبام، حضرموت · 1999 · Jialiang Gao</a>
        <span aria-hidden="true"> · </span>
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
      </figcaption>
    </figure>
    <div className="container home-identity-inner">
      <p className="home-identity-name">ساس للإعلام والدراسات</p>
      <h1 id="home-identity-heading">من الخبر إلى المعرفة</h1>
    </div>
  </section>;
}
