import AppShell from './AppShell.jsx'

export default function AuthenticatedApp({ app, auth, profiles, catalog, watchlist }) {
  return (
    <AppShell
      activeProfileId={profiles.activeId}
      catalog={catalog}
      error={app.error}
      loadingProfiles={profiles.loading}
      navigateTo={app.navigateTo}
      onCreateProfile={profiles.create}
      onDeleteProfile={profiles.remove}
      onLogout={auth.logout}
      onLogoutProfile={profiles.logout}
      onNavigateCatalog={catalog.navigate}
      onNavigateProfileManagement={profiles.navigateToManagement}
      onNavigateWatchlist={watchlist.navigate}
      onRetryProfileLoad={profiles.retry}
      onUpdateProfile={profiles.update}
      profiles={profiles.items}
      profilesError={profiles.error}
      screen={app.screen}
      session={app.session}
      watchlist={watchlist}
    />
  )
}
