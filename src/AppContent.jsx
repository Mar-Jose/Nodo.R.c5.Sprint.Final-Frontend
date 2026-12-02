import AuthenticatedApp from './components/layout/AuthenticatedApp.jsx'
import AppRouteViews from './routes/AppRouteViews.jsx'

export default function AppContent({ app, auth, profiles, catalog, watchlist }) {
  const authenticatedLayout = (
    <AuthenticatedApp
      app={app}
      auth={auth}
      profiles={profiles}
      catalog={catalog}
      watchlist={watchlist}
    />
  )

  return (
    <AppRouteViews
      app={app}
      auth={auth}
      profiles={profiles}
      authenticatedLayout={authenticatedLayout}
    />
  )
}
