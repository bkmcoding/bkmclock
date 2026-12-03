import { Component, Fragment } from 'react'

class View extends Component {
  constructor(props) {
    super(props)
    this.control = props.control
  }

  componentDidMount() {
    this.control.setView(this)
    this.control.updateClock()
  }

  componentWillUnmount() {
    this.control.stopClock()
  }

  render() {
    return (
      <Fragment>
        <h1>{this.control.model.getReactState().BigClock}</h1>
      </Fragment>
    )
  }
}

export default View
