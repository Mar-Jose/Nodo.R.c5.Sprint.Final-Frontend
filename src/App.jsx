import useAppController from './hooks/useAppController.js'
import AppRouteViews from './routes/AppRouteViews.jsx'
import AuthenticatedApp from './components/layout/AuthenticatedApp.jsx'
import ThemeToggle from './components/layout/ThemeToggle.jsx'

function App() {
  const { app, auth, appearance, profiles, catalog, watchlist } = useAppController()

  const applicationShell = (
    <AuthenticatedApp
      app={app}
      auth={auth}
      profiles={profiles}
      catalog={catalog}
      watchlist={watchlist}
    />
  )

  return (
    <>
      <AppRouteViews
        app={app}
        auth={auth}
        profiles={profiles}
        applicationShell={applicationShell}
      />
      <ThemeToggle theme={appearance.theme} onToggle={appearance.toggleTheme} />
    </>
  )
}

export default App