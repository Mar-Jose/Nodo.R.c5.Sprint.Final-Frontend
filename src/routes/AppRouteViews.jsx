import AppRoutes from './AppRoutes.jsx'
import AuthView from '../views/AuthView.jsx'
import CreateProfileView from '../views/CreateProfileView.jsx'
import ProfileSelectionView from '../views/ProfileSelectionView.jsx'
import { getProfileId } from '../utils/profile.js'

export default function AppRouteViews({
  app,
  auth,
  profiles,
  authenticatedLayout,
}) {
  return (
    <AppRoutes
      session={app.session}
      authView={(
        <AuthView
          busy={auth.busy}
          error={app.error}
          onSubmit={auth.submit}
          onToggleRegister={auth.toggleRegister}
          registering={auth.registering}
        />
      )}
      profileSelectionView={(
        <ProfileSelectionView
          getProfileId={getProfileId}
          busy={auth.busy}
          error={app.error}
          loading={profiles.loading}
          onActivate={profiles.activate}
          onChooseProfile={profiles.select}
          onLogout={auth.logout}
          onRetry={profiles.retry}
          profiles={profiles.items}
          profilesError={profiles.error}
          selectedProfile={profiles.selected}
        />
      )}
      createProfileView={(
        <CreateProfileView
          busy={auth.busy}
          error={app.error}
          onLogout={auth.logout}
          onSubmit={profiles.bootstrap}
        />
      )}
      authenticatedLayout={authenticatedLayout}
      profiles={profiles.items}
      loadingProfiles={profiles.loading}
      profilesError={profiles.error}
      onRetryProfileLoad={profiles.retry}
    />
  )
}
