const STORAGE_KEY = 'bkmclock:settings'

const DEFAULT_SETTINGS = {
  use24Hour: false,
  showSeconds: true,
  theme: 'auto',
  font: 'sans',
  layout: 'center',
  size: 'normal',
  backdrop: 'none',
  blurBackdrop: false,
}

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

function saveSettings(settings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

class Model {
  constructor() {
    this.state = {
      BigClock: '',
      countdownTarget: null,
      countdownTargetLabel: null,
      countdownDisplay: null,
      countdownDone: false,
      settings: loadSettings(),
    }
    this.tellViewToUpdate = null
  }

  getReactState() {
    return this.state
  }

  setReactState(changes) {
    this.state = { ...this.state, ...changes }
    if (changes.settings) {
      saveSettings(this.state.settings)
    }
    this.tellViewToUpdate?.()
  }

  setUpdater(updatingFunction) {
    this.tellViewToUpdate = updatingFunction
  }
}

export default Model
