import SeriesCatalog from '../components/catalog/SeriesCatalog.jsx'

export default function CatalogView({ profileName, onShowAllCatalog, ...catalogProps }) {
  return (
    <>
      <section className="welcome-banner">
        <div className="banner-copy">
          <p className="eyebrow welcome-eyebrow">Bienvenida {profileName?.toUpperCase()}</p>
          <h1>Las mejores series<br />están aquí.</h1>
          <p>Explora series, encuentra algo nuevo y guárdalo para ver después.</p>
          <div className="banner-actions">
            <a className="banner-link" href="#catalog">Explorar catálogo <span aria-hidden="true">↓</span></a>
            <button type="button" className="primary-button" onClick={onShowAllCatalog}>
              Ver todo el catálogo
            </button>
          </div>
        </div>
        <div className="banner-art" aria-hidden="true">
          <span className="art-orbit orbit-one" />
          <span className="art-orbit orbit-two" />
          <span className="art-star">✳</span>
          <span className="art-caption">PLAY<br /><b>YOUR</b><br />STORY</span>
        </div>
      </section>
      <SeriesCatalog {...catalogProps} />
    </>
  )
}
