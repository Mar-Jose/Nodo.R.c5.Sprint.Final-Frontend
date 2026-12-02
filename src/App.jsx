import useAppController from './hooks/useAppController.js'
import AppContent from './AppContent.jsx'
import ThemeToggle from './components/layout/ThemeToggle.jsx'

function App() {
  const { app, auth, appearance, profiles, catalog, watchlist } = useAppController()

  return (
    <>
      <AppContent
        app={app}
        auth={auth}
        profiles={profiles}
        catalog={catalog}
        watchlist={watchlist}
      />
      <ThemeToggle theme={appearance.theme} onToggle={appearance.toggleTheme} />
    </>
  )
}

export default App