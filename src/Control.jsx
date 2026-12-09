import { Temporal } from 'temporal-polyfill'

const pad2 = (n) => String(n).padStart(2, '0')

class Control {
  constructor(model) {
    this.model = model
    this.timerId = null
  }

  setView(view) {
    this.model.setUpdater(() => view.forceUpdate())
    this.applyAppearance(this.model.getReactState().settings)
    return this
  }

  stopClock() {
    clearTimeout(this.timerId)
    this.timerId = null
    this.model.setUpdater(null)
  }

  applyAppearance({ showSeconds, theme, font, layout, size, backdrop, blurBackdrop }) {
    const { dataset } = document.documentElement
    const setOrClear = (key, value, clearVal) => {
      if (!value || value === clearVal) delete dataset[key]
      else dataset[key] = value
    }

    setOrClear('seconds', showSeconds ? 'on' : 'off', 'on')
    setOrClear('theme', theme, 'auto')
    dataset.font = font
    dataset.layout = layout
    dataset.size = size
    setOrClear('backdrop', backdrop, 'none')
    setOrClear(
      'backdropBlur',
      backdrop !== 'none' && backdrop !== 'festive' && blurBackdrop ? 'on' : '',
      '',
    )
  }

  updateSetting(key, value) {
    const { settings, countdownTarget } = this.model.getReactState()
    const nextSettings = { ...settings, [key]: value }
    if (key === 'theme' && value === 'festive') {
      nextSettings.backdrop = 'festive'
    } else if (key === 'theme' && settings.backdrop === 'festive') {
      nextSettings.backdrop = 'none'
    } else if (key === 'backdrop' && value === 'festive') {
      nextSettings.theme = 'festive'
    } else if (key === 'backdrop' && settings.theme === 'festive') {
      nextSettings.theme = 'auto'
    }
    this.applyAppearance(nextSettings)

    const now = Temporal.Now.zonedDateTimeISO()
    this.model.setReactState({
      settings: nextSettings,
      BigClock: this.formatTime(now, nextSettings),
      ...(countdownTarget
        ? { countdownTargetLabel: this.formatTime(countdownTarget, nextSettings) }
        : {}),
    })
  }

  formatTime(zonedDateTime, settings = this.model.getReactState().settings) {
    return zonedDateTime.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      ...(settings.showSeconds ? { second: '2-digit' } : {}),
      hour12: !settings.use24Hour,
    })
  }

  computeCountdown(now, target) {
    if (Temporal.ZonedDateTime.compare(now, target) >= 0) {
      return { countdownDisplay: '00:00:00', countdownDone: true }
    }

    const totalSeconds = Math.ceil(now.until(target).total({ unit: 'second' }))
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    return {
      countdownDisplay: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
      countdownDone: false,
    }
  }

  startCountdown(hour24, minute) {
    const now = Temporal.Now.zonedDateTimeISO()
    const plainTime = Temporal.PlainTime.from({ hour: hour24, minute, second: 0 })
    let target = now.withPlainTime(plainTime)
    if (Temporal.ZonedDateTime.compare(target, now) <= 0) {
      target = target.add({ days: 1 })
    }

    this.model.setReactState({
      countdownTarget: target,
      countdownTargetLabel: this.formatTime(target),
      ...this.computeCountdown(now, target),
    })
  }

  clearCountdown() {
    this.model.setReactState({
      countdownTarget: null,
      countdownTargetLabel: null,
      countdownDisplay: null,
      countdownDone: false,
    })
  }

  updateClock() {
    clearTimeout(this.timerId)
    const now = Temporal.Now.zonedDateTimeISO()
    const { countdownTarget } = this.model.getReactState()

    this.model.setReactState({
      BigClock: this.formatTime(now),
      ...(countdownTarget ? this.computeCountdown(now, countdownTarget) : {}),
    })

    this.timerId = setTimeout(() => this.updateClock(), 1000 - now.millisecond)
  }
}

export default Control
