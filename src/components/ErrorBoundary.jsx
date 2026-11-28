import { Component } from 'react'

/* Catches render errors (and failed lazy imports) in its children and shows
   `fallback` instead of letting React unmount the whole app. React logs the
   caught error to the console itself.
   `resetKey`: when it changes, the boundary clears the error and tries again —
   used around the routes, so navigating away from a broken page recovers. */
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
