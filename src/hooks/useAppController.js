import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authApi, profilesApi } from '../api.js'
import useCatalog from './useCatalog.js'
import useProfiles from './useProfiles.js'
import useWatchlist from './useWatchlist.js'
import { getScreenFromPath, ROUTES } from '../routes/routeConfig.js'
import { getProfileId } from '../utils/profile.js'
import { readSession, SESSION_KEYS } from '../utils/session.js'
import useUI from './useUI.js'

export default function useAppController() {
  const { error, setError, busy, setBusy, theme, toggleTheme } = useUI()
  const [session, setSession] = useState(readSession)
  const navigate = useNavigate()
  const location = useLocation()
  const screen = getScreenFromPath(location.pathname)
  const navigateTo = useCallback(
    (destination, options) => navigate(ROUTES[destination], options),
    [navigate],
  )
  const [selectedProfile, setSelectedProfile] = useState(null)
  const [registering, setRegistering] = useState(false)
  const profileState = useProfiles({ session, screen, navigateTo, setSession })
  const {
    profiles,
    replace: replaceProfiles,
    loading: loadingProfiles,
    error: profilesError,
    startLoading: startProfileLoading,
    retry: retryProfileLoad,
    resetForAccount: resetProfilesForAccount,
    clear: clearProfiles,
    create: createManagedProfile,
    update: updateManagedProfile,
    remove: deleteManagedProfile,
  } = profileState
  const activeProfileId = getProfileId(session.profile)
  const catalog = useCatalog({
    profileToken: session.profileToken,
    screen,
    setError,
  })
  const watchlistState = useWatchlist({
    profileToken: session.profileToken,
    profileId: activeProfileId,
    screen,
    setError,
  })
  const {
    watchlist,
    ready: watchlistReady,
    loading: loadingWatchlist,
    toggleWatchlist,
    isSaved,
    reload: retryWatchlistLoad,
    startLoading: startWatchlistLoading,
    stopLoading: stopWatchlistLoading,
    reset: resetWatchlists,
  } = watchlistState

  const saveAccountToken = (token) => {
    localStorage.setItem(SESSION_KEYS.account, token)
    localStorage.removeItem(SESSION_KEYS.profileToken)
    localStorage.removeItem(SESSION_KEYS.profile)
    resetProfilesForAccount()
    resetWatchlists()
    setSelectedProfile(null)
    setSession({ accountToken: token, profileToken: null, profile: null })
    navigateTo('profiles', { replace: true })
  }

  const saveActiveProfile = (token, profile) => {
    localStorage.setItem(SESSION_KEYS.profileToken, token)
    localStorage.setItem(SESSION_KEYS.profile, JSON.stringify(profile))
    setSession((current) => ({ ...current, profileToken: token, profile }))
    navigateTo('catalog', { replace: true })
    catalog.resetForProfile()
    startWatchlistLoading()
  }

  const handleAuth = async ({ email, password }) => {
    setBusy(true)
    setError('')
    try {
      const result = await (registering ? authApi.register : authApi.login)({ email, password })
      saveAccountToken(result.token)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const activateProfile = async (profile, pin, token = session.accountToken) => {
    const result = await profilesApi.activate(token, profile._id || profile.id, pin)
    saveActiveProfile(result.token, result.profile)
  }

  const handleActivateProfile = async ({ pin }) => {
    if (!selectedProfile) return
    setBusy(true)
    setError('')
    try {
      await activateProfile(selectedProfile, pin)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const handleBootstrap = async ({ profileName, bootstrapPin }) => {
    setBusy(true)
    setError('')
    try {
      const profile = await profilesApi.bootstrap(session.accountToken, {
        name: profileName,
        type: 'adult',
        pin: bootstrapPin,
      })
      replaceProfiles([profile])
      await activateProfile(profile, bootstrapPin)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const logoutProfile = () => {
    localStorage.removeItem(SESSION_KEYS.profileToken)
    localStorage.removeItem(SESSION_KEYS.profile)
    setSession((current) => ({
      ...current,
      profileToken: null,
      profile: null,
    }))
    navigateTo('profiles', { replace: true })
    setSelectedProfile(null)
    stopWatchlistLoading()
    setError('')
    startProfileLoading()
  }

  const logout = () => {
    Object.values(SESSION_KEYS).forEach((key) => localStorage.removeItem(key))
    setSession({ accountToken: null, profileToken: null, profile: null })
    navigateTo('auth', { replace: true })
    clearProfiles()
    resetWatchlists()
    setSelectedProfile(null)
    catalog.clearShows()
    setError('')
  }

  const toggleRegister = () => {
    setRegistering((value) => !value)
    setError('')
  }

  const selectProfile = (profile) => {
    setSelectedProfile(profile)
    setError('')
  }

  const goToCatalog = () => {
    catalog.loadCatalog(0)
    setError('')
    navigateTo('catalog')
  }

  const goToWatchlist = () => {
    retryWatchlistLoad()
    navigateTo('watchlist')
  }

  const goToProfileManagement = () => {
    startProfileLoading()
    navigateTo('manage-profiles')
  }

  return {
    app: {
      session,
      screen,
      error,
      navigateTo,
    },
    auth: {
      busy,
      registering,
      submit: handleAuth,
      toggleRegister,
      logout,
    },
    appearance: {
      theme,
      toggleTheme,
    },
    profiles: {
      activeId: activeProfileId,
      items: profiles,
      loading: loadingProfiles,
      error: profilesError,
      selected: selectedProfile,
      activate: handleActivateProfile,
      bootstrap: handleBootstrap,
      select: selectProfile,
      logout: logoutProfile,
      retry: retryProfileLoad,
      create: createManagedProfile,
      update: updateManagedProfile,
      remove: deleteManagedProfile,
      navigateToManagement: goToProfileManagement,
    },
    catalog: {
      ...catalog,
      navigate: goToCatalog,
    },
    watchlist: {
      items: watchlist,
      ready: watchlistReady,
      loading: loadingWatchlist,
      toggle: toggleWatchlist,
      isSaved,
      retry: retryWatchlistLoad,
      navigate: goToWatchlist,
    },
  }
}
