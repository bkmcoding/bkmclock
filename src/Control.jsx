import { Temporal } from 'temporal-polyfill'

class Control {
  constructor(model) {
    this.model = model
    this.view = null
    this.timerId = null
  }

  setView(view) {
    this.view = view
    this.model.setUpdater(this.view.forceUpdate.bind(this.view))
    return this
  }

  stopClock() {
    this.stopClockTimer()
    this.model.setUpdater(null)
    this.view = null
  }

  updateClock() {
    this.stopClockTimer()
    const now = Temporal.Now.zonedDateTimeISO()

    const formattedTime = now.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })

    this.model.setReactState({
      BigClock: formattedTime,
    })

    const msUntilNextSecond = 1000 - now.millisecond
    this.timerId = setTimeout(() => this.updateClock(), msUntilNextSecond)
  }

  stopClockTimer() {
    if (this.timerId !== null) {
      clearTimeout(this.timerId)
      this.timerId = null
    }
  }
}

export default Control
