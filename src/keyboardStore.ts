import { Keyboard, KeyboardEventListener, KeyboardMetrics } from "react-native"
import { getAppStateGeneration, subscribeAppState } from "./appStateStore"

type Listener = () => void
type Subscription = { remove?: () => void }
type Coordinates = {
	start: undefined | KeyboardMetrics
	end: KeyboardMetrics
}

export type KeyboardSnapshot = {
	keyboardShown: boolean
	coordinates: Coordinates
	keyboardHeight: number
}

const emptyCoordinates = Object.freeze({
	screenX: 0,
	screenY: 0,
	width: 0,
	height: 0,
})
const initialCoordinates = {
	start: emptyCoordinates,
	end: emptyCoordinates,
}

const createInitialSnapshot = (): KeyboardSnapshot => ({
	keyboardShown: false,
	coordinates: initialCoordinates,
	keyboardHeight: 0,
})

let snapshot = createInitialSnapshot()
let generation = 0
let lastAppStateGeneration = 0
let appStateUnsubscribe: Listener | undefined
let subscriptions: Subscription[] = []

const listeners = new Set<Listener>()

function notify() {
	listeners.forEach((listener) => listener())
}

function updateCoordinates(start: undefined | KeyboardMetrics, end: KeyboardMetrics) {
	snapshot = {
		...snapshot,
		coordinates: { start, end },
	}
	notify()
}

function attachKeyboardListeners() {
	const listenerGeneration = generation

	const isCurrent = () => listenerGeneration === generation

	const handleKeyboardWillShow: KeyboardEventListener = (event) => {
		if (!isCurrent()) {
			return
		}

		updateCoordinates(event.startCoordinates, event.endCoordinates)
	}

	const handleKeyboardDidShow: KeyboardEventListener = (event) => {
		if (!isCurrent()) {
			return
		}

		snapshot = {
			keyboardShown: true,
			coordinates: { start: event.startCoordinates, end: event.endCoordinates },
			keyboardHeight: event.endCoordinates.height,
		}
		notify()
	}

	const handleKeyboardWillHide: KeyboardEventListener = (event) => {
		if (!isCurrent()) {
			return
		}

		updateCoordinates(event.startCoordinates, event.endCoordinates)
	}

	const handleKeyboardDidHide: KeyboardEventListener = (event) => {
		if (!isCurrent()) {
			return
		}

		if (event) {
			snapshot = {
				...snapshot,
				keyboardShown: false,
				coordinates: { start: event.startCoordinates, end: event.endCoordinates },
			}
		} else {
			snapshot = createInitialSnapshot()
		}
		notify()
	}

	subscriptions = [
		Keyboard.addListener("keyboardWillShow", handleKeyboardWillShow),
		Keyboard.addListener("keyboardDidShow", handleKeyboardDidShow),
		Keyboard.addListener("keyboardWillHide", handleKeyboardWillHide),
		Keyboard.addListener("keyboardDidHide", handleKeyboardDidHide),
	]
}

function detachKeyboardListeners() {
	subscriptions.forEach((subscription) => subscription.remove?.())
	subscriptions = []
}

function resetAfterBackground() {
	generation += 1
	detachKeyboardListeners()
	snapshot = createInitialSnapshot()
	notify()

	if (listeners.size > 0) {
		attachKeyboardListeners()
	}
}

function handleAppStateChange() {
	const appStateGeneration = getAppStateGeneration()

	if (appStateGeneration === lastAppStateGeneration) {
		return
	}

	lastAppStateGeneration = appStateGeneration
	resetAfterBackground()
}

export function getKeyboardSnapshot() {
	return snapshot
}

export function subscribeKeyboard(listener: Listener) {
	listeners.add(listener)

	if (listeners.size === 1) {
		lastAppStateGeneration = getAppStateGeneration()
		appStateUnsubscribe = subscribeAppState(handleAppStateChange)
		attachKeyboardListeners()
	}

	return () => {
		listeners.delete(listener)

		if (listeners.size === 0) {
			generation += 1
			detachKeyboardListeners()
			appStateUnsubscribe?.()
			appStateUnsubscribe = undefined
			snapshot = createInitialSnapshot()
		}
	}
}
