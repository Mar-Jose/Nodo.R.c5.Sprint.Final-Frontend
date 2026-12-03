import { useState } from 'react'
import MediaCard from '../cards/MediaCard.jsx'
import SearchBar from '../search/SearchBar.jsx'

export default function SeriesCatalog({
  error,
  isSaved,
  loading,
  loadingWatchlist,
  onChangePage,
  onOpenDetails,
  onRetryWatchlist,
  onSearch,
  onSearchTextChange,
  onSearchYearChange,
  onToggleWatchlist,
  page,
  searchText,
  searchYear,
  selectedGenre,
  setSelectedGenre,
  shows,
  watchlistReady,
}) {
  const [genreMenuOpen, setGenreMenuOpen] = useState(false)
  const genresByKey = new Map()
  shows.forEach((show) => {
    if (!Array.isArray(show.genres)) return
    show.genres.forEach((genre) => {
      if (typeof genre !== 'string' || !genre.trim()) return
      const label = genre.trim()
      genresByKey.set(label.toLocaleLowerCase(), label)
    })
  })
  if (selectedGenre && !genresByKey.has(selectedGenre.toLocaleLowerCase())) {
    genresByKey.set(selectedGenre.toLocaleLowerCase(), selectedGenre)
  }
  const genres = [...genresByKey.values()].sort((first, second) => first.localeCompare(second, 'es'))
  const visibleShows = selectedGenre
    ? shows.filter((show) => show.genres?.some(
      (genre) => typeof genre === 'string'
        && genre.toLocaleLowerCase() === selectedGenre.toLocaleLowerCase(),
    ))
    : shows

  return (
    <section className="catalog-section" id="catalog">
      <div className="section-heading">
        <div>
          <p className="eyebrow">CATÁLOGO</p>
          <h2>Descubre series</h2>
        </div>
        <div className="section-controls">
          <SearchBar
            key={page}
            onSearch={onSearch}
            onSearchTextChange={onSearchTextChange}
            onSearchYearChange={onSearchYearChange}
            searchText={searchText}
            searchYear={searchYear}
          />
          <div className="genre-filter">
            <button
              type="button"
              className="genre-filter-toggle primary-button"
              aria-expanded={genreMenuOpen}
              aria-controls="catalog-genre-options"
              onClick={() => setGenreMenuOpen((isOpen) => !isOpen)}
            >
              {selectedGenre ? `Género: ${selectedGenre}` : 'Buscar por género'}
            </button>
            <div
              className="genre-filter-menu"
              id="catalog-genre-options"
              role="group"
              aria-label="Géneros de las series"
              hidden={!genreMenuOpen}
            >
              <button
                type="button"
                className={`genre-filter-option${selectedGenre ? '' : ' selected'}`}
                aria-pressed={!selectedGenre}
                onClick={() => {
                  setSelectedGenre('')
                  setGenreMenuOpen(false)
                }}
              >
                Todos los géneros
              </button>
              {genres.map((genre) => (
                <button
                  type="button"
                  className={`genre-filter-option${selectedGenre.toLocaleLowerCase() === genre.toLocaleLowerCase() ? ' selected' : ''}`}
                  aria-pressed={selectedGenre.toLocaleLowerCase() === genre.toLocaleLowerCase()}
                  key={genre}
                  onClick={() => {
                    setSelectedGenre(genre)
                    setGenreMenuOpen(false)
                  }}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {!watchlistReady && (
        <p className="watchlist-sync-message" role="status">
          {loadingWatchlist
            ? 'Sincronizando tu lista personal…'
            : <>No se pudo sincronizar tu lista.{' '}
              <button type="button" className="text-button" onClick={onRetryWatchlist}>
                Reintentar
              </button>
            </>}
        </p>
      )}
      {loading ? (
        <div className="loading-state"><span className="spinner" />Cargando catálogo…</div>
      ) : visibleShows.length ? (
        <>
          <div className="media-grid">
            {visibleShows.map((show) => (
              <MediaCard
                key={show.id}
                show={show}
                saved={isSaved(show)}
                onToggle={onToggleWatchlist}
                onDetails={onOpenDetails}
                saveDisabled={!watchlistReady}
              />
            ))}
          </div>
          {!searchText && (
            <div className="pagination">
              <button type="button" disabled={page === 0 || loading} onClick={() => onChangePage(page - 1)}>
                Anterior
              </button>
              <span>Página {page + 1}</span>
              <button type="button" disabled={loading} onClick={() => onChangePage(page + 1)}>
                Siguiente
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">✳</span>
          <h3>
            {selectedGenre
              ? 'No encontramos series de este género'
              : searchText ? 'No encontramos resultados' : 'No hay series para mostrar'}
          </h3>
          <p>
            {selectedGenre
              ? 'Prueba con otro género o elige “Todos los géneros”.'
              : searchText ? 'Prueba con otro título o cambia el año.' : 'Vuelve a intentarlo en un momento.'}
          </p>
        </div>
      )}
    </section>
  )
}
