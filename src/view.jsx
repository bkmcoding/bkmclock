import { Component, createRef } from 'react'
import FestiveScene from './FestiveScene.jsx'

const TOGGLE_CONTROLS = [
  {
    key: 'use24Hour',
    label: 'Format',
    options: [
      { value: false, label: '12h' },
      { value: true, label: '24h' },
    ],
  },
  {
    key: 'showSeconds',
    label: 'Seconds',
    options: [
      { value: true, label: 'On' },
      { value: false, label: 'Off' },
    ],
  },
]

const SELECT_CONTROLS = [
  {
    key: 'theme',
    label: 'Theme',
    options: [
      { value: 'auto', label: 'Auto' },
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
      { value: 'charcoal', label: 'Charcoal' },
      { value: 'dusk', label: 'Dusk' },
      { value: 'espresso', label: 'Espresso' },
      { value: 'plum', label: 'Plum' },
      { value: 'paper', label: 'Paper' },
      { value: 'nordic', label: 'Nordic' },
      { value: 'cobalt', label: 'Cobalt' },
      { value: 'matcha', label: 'Matcha' },
      { value: 'terracotta', label: 'Clay' },
      { value: 'amber', label: 'Amber' },
      { value: 'festive', label: 'Festive' },
    ],
  },
  {
    key: 'layout',
    label: 'View',
    options: [
      { value: 'center', label: 'Center' },
      { value: 'stacked', label: 'Stacked' },
      { value: 'exam', label: 'Exam' },
      { value: 'equal', label: 'Equal' },
      { value: 'card', label: 'Card' },
    ],
  },
  {
    key: 'size',
    label: 'Size',
    options: [
      { value: 'max', label: 'Maximum' },
      { value: 'xlarge', label: 'Very Large' },
      { value: 'large', label: 'Large' },
      { value: 'normal', label: 'Normal' },
      { value: 'small', label: 'Small' },
    ],
  },
]

const FONT_OPTIONS = [
  { id: 'sans', label: 'Sans', family: "'Inter', var(--sans)" },
  { id: 'bricolage', label: 'Bricolage', family: "'Bricolage Grotesque', var(--sans)" },
  { id: 'newsreader', label: 'Newsreader', family: "'Newsreader', Georgia, serif" },
  { id: 'harmond', label: 'Harmond', family: "'Harmond', 'Instrument Serif', Georgia, serif" },
  { id: 'clash', label: 'Clash Display', family: "'Clash Display', var(--sans)" },
  { id: 'satoshi', label: 'Satoshi', family: "'Satoshi', var(--sans)" },
  { id: 'whois', label: 'Whois Mono', family: "'Whoismono', var(--mono)" },
  { id: 'cabinet', label: 'Cabinet', family: "'Cabinet Grotesk', var(--sans)" },
  { id: 'plex', label: 'Plex Mono', family: "'IBM Plex Mono', var(--mono)" },
]

const BACKDROP_THEMES = [
  { id: 'none', label: 'Solid', image: null, glass: 'var(--surface)', ink: 'var(--text-h)' },
  { id: 'alpine', label: 'Alpine', image: '/wallpapers/alpine.jpg', glass: 'rgba(30, 32, 36, 0.45)', ink: '#f7f5f0' },
  { id: 'canal', label: 'Canal', image: '/wallpapers/canal.jpg', glass: 'rgba(18, 13, 10, 0.5)', ink: '#fcebd2' },
  { id: 'forest', label: 'Forest', image: '/wallpapers/forest.jpg', glass: 'rgba(18, 28, 20, 0.48)', ink: '#eef4ea' },
  { id: 'study', label: 'Study', image: '/wallpapers/study.jpg', glass: 'rgba(22, 19, 17, 0.5)', ink: '#f2eadc' },
  { id: 'vista', label: 'Vista', image: '/wallpapers/vista.jpg', glass: 'rgba(22, 24, 26, 0.44)', ink: '#fdf4dc' },
  { id: 'festive', label: 'Festive', image: '/wallpapers/festive.jpg', glass: 'rgba(18, 28, 22, 0.56)', ink: '#fdf4e3' },
]

function stepWrapped(rawValue, delta, count, min = 0, pad = false) {
  const fallback = min === 1 ? count : 0
  const current = Number.parseInt(rawValue, 10) || fallback
  const next = ((current - min + delta + count) % count) + min
  return pad ? String(next).padStart(2, '0') : String(next)
}

class View extends Component {
  constructor(props) {
    super(props)
    this.control = props.control
    this.hourInputRef = createRef()
    this.minuteInputRef = createRef()

    this.state = {
      hoursInput: '',
      minutesInput: '',
      period: new Date().getHours() >= 12 ? 'PM' : 'AM',
      settingsOpen: false,
      glassOpen: false,
      fontOpen: false,
      controlsHidden: false,
    }
  }

  componentDidMount() {
    this.control.setView(this)
    this.control.updateClock()
    document.addEventListener('keydown', this.handleGlobalKeyDown)
  }

  componentWillUnmount() {
    document.removeEventListener('keydown', this.handleGlobalKeyDown)
    this.control.stopClock()
  }

  handleGlobalKeyDown = (event) => {
    if (event.key === 'Escape' && this.state.settingsOpen) {
      this.setState({ settingsOpen: false })
    }
  }

  toggle = (key) => {
    this.setState((prev) => ({ [key]: !prev[key] }))
  }

  toggleTray = (key) => {
    this.setState((prev) => ({
      glassOpen: key === 'glassOpen' ? !prev.glassOpen : false,
      fontOpen: key === 'fontOpen' ? !prev.fontOpen : false,
    }))
  }

  focusAndSelect = (ref) => {
    ref.current?.focus()
    ref.current?.select()
  }

  handleTimeInput = (field, rawValue) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 2)
    this.setState({ [field]: digits })
    if (field === 'hoursInput' && digits.length === 2) {
      this.focusAndSelect(this.minuteInputRef)
    }
  }

  handleTimeKeyDown = (field, event, use24Hour) => {
    const input = event.currentTarget
    const isHour = field === 'hoursInput'
    const key = event.key.toLowerCase()

    if (!use24Hour && (key === 'a' || key === 'p')) {
      event.preventDefault()
      this.setState({ period: key === 'a' ? 'AM' : 'PM' })
      return
    }

    if (isHour && (event.key === ':' || (event.key === 'ArrowRight' && input.selectionStart === input.value.length))) {
      event.preventDefault()
      this.focusAndSelect(this.minuteInputRef)
      return
    }

    if (!isHour && event.key === 'ArrowLeft' && input.selectionStart === 0) {
      event.preventDefault()
      this.focusAndSelect(this.hourInputRef)
      return
    }

    if (!isHour && event.key === 'Backspace' && input.value === '') {
      event.preventDefault()
      this.hourInputRef.current?.focus()
      return
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const delta = event.key === 'ArrowUp' ? 1 : -1
      const nextValue = isHour
        ? stepWrapped(this.state.hoursInput, delta, use24Hour ? 24 : 12, use24Hour ? 0 : 1, use24Hour)
        : stepWrapped(this.state.minutesInput, delta, 60, 0, true)
      this.setState({ [field]: nextValue })
    }
  }

  togglePeriod = () => {
    this.setState((prev) => ({ period: prev.period === 'AM' ? 'PM' : 'AM' }))
  }

  handleSubmit = (event) => {
    event.preventDefault()
    const { use24Hour } = this.control.model.getReactState().settings
    const hour = Number.parseInt(this.state.hoursInput, 10)
    const minute = this.state.minutesInput ? Number.parseInt(this.state.minutesInput, 10) : 0
    const minHour = use24Hour ? 0 : 1
    const maxHour = use24Hour ? 23 : 12

    if (Number.isNaN(hour) || hour < minHour || hour > maxHour || Number.isNaN(minute) || minute > 59) {
      return
    }

    const hour24 = use24Hour ? hour : (hour % 12) + (this.state.period === 'PM' ? 12 : 0)
    this.setState({ minutesInput: String(minute).padStart(2, '0'), controlsHidden: true })
    this.control.startCountdown(hour24, minute)
  }

  render() {
    const { BigClock, countdownDisplay, countdownTargetLabel, countdownDone, settings } =
      this.control.model.getReactState()
    const isActive = countdownDisplay !== null
    const isExamHero = settings.layout === 'exam' && isActive
    const activeBackdrop = BACKDROP_THEMES.find((b) => b.id === settings.backdrop) ?? BACKDROP_THEMES[0]
    const activeFont = FONT_OPTIONS.find((f) => f.id === settings.font) ?? FONT_OPTIONS[0]
    const glassTrayOpen = this.state.settingsOpen && this.state.glassOpen
    const fontTrayOpen = this.state.settingsOpen && this.state.fontOpen
    const { settingsOpen, controlsHidden } = this.state
    const primaryText = isExamHero ? countdownDisplay : BigClock

    return (
      <div className={`app-shell${isActive ? ' is-active' : ''}`}>
        {settings.backdrop === 'festive' && <FestiveScene />}
        <div className={`settings-drawer${settingsOpen ? ' is-open' : ''}`} aria-hidden={!settingsOpen}>
          <div className="settings-drawer-inner">
            <div className="settings-mobile-header">Settings</div>
            <div className="settings-drawer-content" role="region" aria-label="Clock settings">
              <div className="setting-zone-group">
                <span className="setting-zone-title">Clock</span>
                <div className="setting-zone">
                  {TOGGLE_CONTROLS.map((group) => (
                    <div key={group.key} className="setting-pill-group">
                      <span className="setting-label">{group.label}</span>
                      <div className="segmented-control" role="group" aria-label={group.label}>
                        {group.options.map((opt) => {
                          const selected = settings[group.key] === opt.value
                          return (
                            <button
                              key={String(opt.value)}
                              type="button"
                              className={`segmented-opt${selected ? ' is-selected' : ''}`}
                              tabIndex={settingsOpen ? 0 : -1}
                              aria-pressed={selected}
                              onClick={() => this.control.updateSetting(group.key, opt.value)}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="setting-zone-group">
                <span className="setting-zone-title">Style</span>
                <div className="setting-zone">
                  <div className="setting-pill-group">
                    <span className="setting-label">Font</span>
                    <button
                      type="button"
                      className={`font-toggle-btn${fontTrayOpen ? ' is-open' : ''}`}
                      tabIndex={settingsOpen ? 0 : -1}
                      aria-expanded={fontTrayOpen}
                      onClick={() => this.toggleTray('fontOpen')}
                    >
                      <span style={{ fontFamily: activeFont.family }}>{activeFont.label}</span>
                      <svg className="font-toggle-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </div>

                  {SELECT_CONTROLS.map((item) => (
                    <label key={item.key} className="setting-pill-group">
                      <span className="setting-label">{item.label}</span>
                      <select
                        className="setting-select"
                        value={settings[item.key]}
                        tabIndex={settingsOpen ? 0 : -1}
                        onChange={(e) => this.control.updateSetting(item.key, e.target.value)}
                      >
                        {item.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>

              <div className="setting-zone-group">
                <span className="setting-zone-title">Scene</span>
                <div className="setting-zone">
                  <div className="setting-pill-group">
                    <span className="setting-label setting-label--mobile">Background</span>
                    <button
                      type="button"
                      className={`glass-toggle-btn${glassTrayOpen ? ' is-open' : ''}`}
                      tabIndex={settingsOpen ? 0 : -1}
                      aria-expanded={glassTrayOpen}
                      onClick={() => this.toggleTray('glassOpen')}
                    >
                      <span
                        className={`glass-toggle-swatch${activeBackdrop.image ? '' : ' backdrop-thumb--solid'}`}
                        style={activeBackdrop.image ? { backgroundImage: `url(${activeBackdrop.image})` } : undefined}
                      />
                      <span>{activeBackdrop.label}</span>
                      <svg className="font-toggle-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </div>

                  {settings.backdrop !== 'none' && settings.backdrop !== 'festive' && (
                    <div className="setting-pill-group">
                      <span className="setting-label">Blur</span>
                      <div className="segmented-control" role="group" aria-label="Blur background">
                        {[
                          { value: false, label: 'Off' },
                          { value: true, label: 'On' },
                        ].map((opt) => {
                          const selected = settings.blurBackdrop === opt.value
                          return (
                            <button
                              key={String(opt.value)}
                              type="button"
                              className={`segmented-opt${selected ? ' is-selected' : ''}`}
                              tabIndex={settingsOpen ? 0 : -1}
                              aria-pressed={selected}
                              onClick={() => this.control.updateSetting('blurBackdrop', opt.value)}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className={`backdrop-tray${fontTrayOpen ? ' is-open' : ''}`} aria-hidden={!fontTrayOpen}>
              <div className="backdrop-tray-inner">
                <div className="font-grid" role="group" aria-label="Clock fonts">
                  {FONT_OPTIONS.map((item) => {
                    const selected = settings.font === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`font-card${selected ? ' is-selected' : ''}`}
                        tabIndex={fontTrayOpen ? 0 : -1}
                        aria-pressed={selected}
                        onClick={() => this.control.updateSetting('font', item.id)}
                      >
                        <span className="font-sample" style={{ fontFamily: item.family }}>
                          12:45
                        </span>
                        <span className="font-name">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className={`backdrop-tray${glassTrayOpen ? ' is-open' : ''}`} aria-hidden={!glassTrayOpen}>
              <div className="backdrop-tray-inner">
                <div className="backdrop-grid" role="group" aria-label="Glass wallpaper themes">
                  {BACKDROP_THEMES.map((item) => {
                    const selected = settings.backdrop === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`backdrop-card${item.image ? '' : ' backdrop-thumb--solid'}${selected ? ' is-selected' : ''}`}
                        style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
                        tabIndex={glassTrayOpen ? 0 : -1}
                        aria-pressed={selected}
                        onClick={() => this.control.updateSetting('backdrop', item.id)}
                      >
                        <span className="backdrop-bar" style={{ backgroundColor: item.glass, color: item.ink }}>
                          <span className="backdrop-label">{item.label}</span>
                          <span className="backdrop-time">12:00</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`settings-btn${settingsOpen ? ' is-open' : ''}`}
          aria-label="Settings"
          aria-expanded={settingsOpen}
          onClick={() => this.toggle('settingsOpen')}
          title="Settings"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
        </button>

        <div className="clocks-row">
          <div className="primary-clock-wrap">
            {isExamHero && (
              <span className="exam-status-label">
                {countdownDone ? `Done · ${countdownTargetLabel}` : `Until ${countdownTargetLabel}`}
              </span>
            )}
            <h1 className={`big-clock${isExamHero && countdownDone ? ' big-clock--done' : ''}`}>
              {primaryText.includes(' ') ? (
                <>
                  <span>{primaryText.slice(0, primaryText.lastIndexOf(' '))}</span>
                  <span className="big-clock-meridiem">{primaryText.slice(primaryText.lastIndexOf(' ') + 1)}</span>
                </>
              ) : (
                primaryText
              )}
            </h1>
          </div>

          <div className="secondary-clock-wrap" aria-hidden={!isActive}>
            <div
              className={`mini-clock${!isExamHero && countdownDone ? ' mini-clock--done' : ''}`}
              aria-live="polite"
            >
              <span className="mini-clock-label">
                {isExamHero
                  ? 'Current Time'
                  : countdownDone
                    ? `Done · ${countdownTargetLabel}`
                    : `Until ${countdownTargetLabel}`}
              </span>
              <span className="mini-clock-time">
                {isExamHero ? BigClock : (countdownDisplay ?? '00:00:00')}
              </span>
            </div>
          </div>
        </div>

        <div className={`countdown-dock${controlsHidden ? ' is-hidden' : ''}`}>
          <button
            type="button"
            className="dock-caret"
            onClick={() => this.toggle('controlsHidden')}
            aria-label={controlsHidden ? 'Show countdown controls' : 'Hide countdown controls'}
            aria-expanded={!controlsHidden}
            title={controlsHidden ? 'Show controls' : 'Hide controls'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <div className="countdown-dock-body" aria-hidden={controlsHidden}>
            <div className="countdown-dock-inner">
              <form className="countdown-form" onSubmit={this.handleSubmit}>
                <div className="time-picker">
                  <input
                    ref={this.hourInputRef}
                    className="time-segment"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder={settings.use24Hour ? '14' : '12'}
                    value={this.state.hoursInput}
                    tabIndex={controlsHidden ? -1 : 0}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => this.handleTimeInput('hoursInput', e.target.value)}
                    onKeyDown={(e) => this.handleTimeKeyDown('hoursInput', e, settings.use24Hour)}
                    aria-label={settings.use24Hour ? 'Target hour (0 to 23)' : 'Target hour (1 to 12)'}
                  />
                  <span className="time-colon" aria-hidden="true">:</span>
                  <input
                    ref={this.minuteInputRef}
                    className="time-segment"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="00"
                    value={this.state.minutesInput}
                    tabIndex={controlsHidden ? -1 : 0}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => this.handleTimeInput('minutesInput', e.target.value)}
                    onKeyDown={(e) => this.handleTimeKeyDown('minutesInput', e, settings.use24Hour)}
                    aria-label="Target minute (00 to 59)"
                  />
                  {!settings.use24Hour && (
                    <button
                      type="button"
                      className="period-toggle"
                      tabIndex={controlsHidden ? -1 : 0}
                      onClick={this.togglePeriod}
                      aria-label="Toggle AM or PM"
                    >
                      {this.state.period}
                    </button>
                  )}
                </div>

                <button className="countdown-btn countdown-btn--primary" type="submit" tabIndex={controlsHidden ? -1 : 0}>
                  {isActive ? 'Update' : 'Start'}
                </button>
                {isActive && (
                  <button
                    className="countdown-btn countdown-btn--ghost"
                    type="button"
                    tabIndex={controlsHidden ? -1 : 0}
                    onClick={() => this.control.clearCountdown()}
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }
}

export default View
