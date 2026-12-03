import { Temporal } from 'temporal-polyfill'

class Model {
  constructor() {
    const now = Temporal.Now.zonedDateTimeISO()

    const formattedTime = now.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })

    this.state = {
      BigClock: formattedTime,
      quote: 'Cogito ergo sum. --Descartes',
    }
  }

  getReactState() {
    return this.state
  }

  setReactState(changes) {
    this.state = { ...this.state, ...changes }
    this.tellViewToUpdate?.()
  }

  setUpdater(updatingFunction) {
    this.tellViewToUpdate = updatingFunction
  }
}

export default Model
