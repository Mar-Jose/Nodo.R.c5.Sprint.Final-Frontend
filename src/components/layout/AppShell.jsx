import { useEffect, useRef } from 'react'
import plainText from '../../utils/plainText.js'
import CatalogView from '../../views/CatalogView.jsx'
import ProfileManagementView from '../../views/ProfileManagementView.jsx'
import WatchlistView from '../../views/WatchlistView.jsx'
import Footer from '../../views/partials/Footer.jsx'

export default function AppShell({
  session,
  screen,
  error,
  activeProfileId,
  profiles,
  loadingProfiles,
  profilesError,
  catalog,
  watchlist,
  navigateTo,
  onLogoutProfile,
  onLogout,
  onNavigateCatalog,
  onNavigateWatchlist,
  onNavigateProfileManagement,
  onRetryProfileLoad,
  onCreateProfile,
  onDeleteProfile,
  onUpdateProfile,
}) {
  const modalRef = useRef(null)
  const detailsOpen = Boolean(catalog.details)

  useEffect(() => {
    if (!detailsOpen) return undefined

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    modalRef.current?.querySelector('.modal-close')?.focus()
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [detailsOpen])

  const handleDetailsKeyDown = (event) => {
    if (event.key === 'Escape') {
      catalog.closeDetails()
      return
    }
    if (event.key !== 'Tab') return

    const focusable = modalRef.current?.querySelectorAll(
      'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    )
    if (!focusable?.length) {
      event.preventDefault()
      modalRef.current?.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <header className="topbar">
        <a className="brand" href="/" aria-label="Nodo, inicio">NODO<span>+</span></a>
        <nav className="main-nav" aria-label="Navegación principal">
          <button
            type="button"
            className={screen === 'catalog' ? 'active' : ''}
            onClick={onNavigateCatalog}
          >
            Inicio
          </button>
          <button
            type="button"
            className={screen === 'watchlist' ? 'active' : ''}
            onClick={onNavigateWatchlist}
          >
            Mi lista <span className="nav-count">{watchlist.items.length}</span>
          </button>
          {session.profile?.type === 'adult' && (
            <button
              type="button"
              className={screen === 'manage-profiles' ? 'active' : ''}
              onClick={onNavigateProfileManagement}
            >
              <span className="profile-management-full-label">Administrar perfiles</span>
              <span className="profile-management-short-label">Admin</span>
            </button>
          )}
        </nav>
        <div className="user-menu">
          <span className="user-avatar">
            {session.profile?.name?.slice(0, 1).toUpperCase() || 'N'}
          </span>
          <span className="user-name">{session.profile?.name}</span>
          <button type="button" className="text-button" onClick={onLogoutProfile}>Perfiles</button>
          <button type="button" className="text-button logout-button" onClick={onLogout}>Salir</button>
        </div>
      </header>

      <main id="main-content">
        {screen === 'catalog' ? (
          <CatalogView
            profileName={session.profile?.name}
            error={error}
            isSaved={watchlist.isSaved}
            loading={catalog.loading}
            loadingWatchlist={watchlist.loading}
            onChangePage={catalog.loadCatalog}
            onOpenDetails={catalog.openDetails}
            onRetryWatchlist={watchlist.retry}
            onShowAllCatalog={catalog.loadAllCatalog}
            onSearch={catalog.handleSearch}
            onSearchTextChange={catalog.setSearchText}
            onSearchYearChange={catalog.setSearchYear}
            selectedGenre={catalog.selectedGenre}
            setSelectedGenre={catalog.setSelectedGenre}
            onToggleWatchlist={watchlist.toggle}
            page={catalog.page}
            searchText={catalog.searchText}
            searchYear={catalog.searchYear}
            shows={catalog.shows}
            watchlistReady={watchlist.ready}
          />
        ) : screen === 'manage-profiles' ? (
          <ProfileManagementView
            activeProfileId={activeProfileId}
            loading={loadingProfiles}
            loadError={profilesError}
            onBack={() => navigateTo('catalog')}
            onCreate={onCreateProfile}
            onDelete={onDeleteProfile}
            onRetry={onRetryProfileLoad}
            onUpdate={onUpdateProfile}
            profiles={profiles}
          />
        ) : (
          <WatchlistView
            error={error}
            loading={watchlist.loading}
            onBrowseCatalog={onNavigateCatalog}
            onDetails={catalog.openDetails}
            onRetry={watchlist.retry}
            onToggle={watchlist.toggle}
            watchlist={watchlist.items}
            watchlistReady={watchlist.ready}
          />
        )}
      </main>

      <Footer />

      {catalog.details && (
        <div className="modal-backdrop" role="presentation" onClick={catalog.closeDetails}>
          <section
            ref={modalRef}
            className="details-modal"
            role="dialog"
            aria-modal="true"
            aria-label={catalog.details.show?.name || 'Detalles de la serie'}
            tabIndex="-1"
            onKeyDown={handleDetailsKeyDown}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="modal-close" type="button" onClick={catalog.closeDetails} aria-label="Cerrar">
              ×
            </button>
            {catalog.details.loading ? (
              <div className="loading-state"><span className="spinner" />Cargando detalles…</div>
            ) : catalog.details.error ? (
              <p className="error-message" role="alert">{catalog.details.error}</p>
            ) : catalog.details.show && (
              <div className="detail-content">
                <div className="detail-poster">
                  {catalog.details.show.image?.original || catalog.details.show.image?.medium
                    ? <img src={catalog.details.show.image.original || catalog.details.show.image.medium} alt="" />
                    : <span>✳</span>}
                </div>
                <div className="detail-copy">
                  <p className="eyebrow">{catalog.details.show.premiered?.slice(0, 4)} · {catalog.details.show.status}</p>
                  <h2>{catalog.details.show.name}</h2>
                  <div className="genre-list">
                    {catalog.details.show.genres?.map((genre) => <span key={genre}>{genre}</span>)}
                  </div>
                  <p className="detail-summary">{plainText(catalog.details.show.summary || 'Sin descripción disponible.')}</p>
                  <p className="detail-meta">
                    {catalog.details.show.language || 'Idioma no disponible'}
                    {catalog.details.show.rating?.average ? ` · ★ ${catalog.details.show.rating.average}` : ''}
                  </p>
                  <h3>Reparto</h3>
                  <p className="detail-meta">
                    {catalog.details.cast.slice(0, 5).map((person) => person.person?.name).filter(Boolean).join(' · ')
                      || 'Reparto no disponible'}
                  </p>
                  <h3>Episodios</h3>
                  <p className="detail-meta">
                    {catalog.details.episodes.length
                      ? `${catalog.details.episodes.length} episodios · ${catalog.details.episodes.slice(0, 3).map((episode) => episode.name).join(' · ')}`
                      : 'Episodios no disponibles'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
