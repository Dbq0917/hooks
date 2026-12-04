import { AppState, AppStateStatus } from "react-native"

type Listener = () => void
type Subscription = { remove?: () => void }

let currentState: AppStateStatus = AppState.currentState
let hasObservedChange = false
let generation = 0
let isListening = false
let subscription: Subscription | undefined

const listeners = new Set<Listener>()

function onChange(newState: AppStateStatus) {
	if (!isListening) {
		return
	}

	if (newState === "background") {
		generation += 1
	}

	currentState = newState
	hasObservedChange = true
	listeners.forEach((listener) => listener())
}

export function getAppState() {
	return hasObservedChange ? currentState : AppState.currentState
}

export function getAppStateGeneration() {
	return generation
}

export function subscribeAppState(listener: Listener) {
	listeners.add(listener)

	if (!isListening) {
		isListening = true
		subscription = AppState.addEventListener("change", onChange)
	}

	return () => {
		listeners.delete(listener)

		if (listeners.size === 0) {
			subscription?.remove?.()
			subscription = undefined
			isListening = false
			hasObservedChange = false
			generation = 0
			currentState = AppState.currentState
		}
	}
}
