class Model {
  constructor() {
    this.state = {
      BigClock: '',
      countdownTarget: null,
      countdownTargetLabel: null,
      countdownDisplay: null,
      countdownDone: false,
      settings: {
        use24Hour: false,
        showSeconds: true,
        theme: 'auto',
        font: 'sans',
        layout: 'center',
        size: 'normal',
        backdrop: 'none',
        blurBackdrop: false,
      },
    }
    this.tellViewToUpdate = null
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
