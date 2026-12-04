import { AccessibilityChangeEventName, AccessibilityInfo } from "react-native"

type Listener = () => void
type Subscription = { remove?: () => void }

export type AccessibilityInfoStaticInitializer =
	| "isBoldTextEnabled"
	| "isScreenReaderEnabled"
	| "isGrayscaleEnabled"
	| "isInvertColorsEnabled"
	| "isReduceMotionEnabled"
	| "isReduceTransparencyEnabled"

type Store = {
	value: boolean | undefined
	generation: number
	readVersion: number
	listeners: Set<Listener>
	subscription: Subscription | undefined
}

const stores = new Map<AccessibilityChangeEventName, Store>()

function getStore(eventName: AccessibilityChangeEventName) {
	let store = stores.get(eventName)

	if (!store) {
		store = {
			value: undefined,
			generation: 0,
			readVersion: 0,
			listeners: new Set(),
			subscription: undefined,
		}
		stores.set(eventName, store)
	}

	return store
}

function setValue(store: Store, value: boolean) {
	if (store.value === value) {
		return
	}

	store.value = value
	store.listeners.forEach((listener) => listener())
}

function startListening(
	store: Store,
	eventName: AccessibilityChangeEventName,
	initializerName: AccessibilityInfoStaticInitializer,
) {
	if (!AccessibilityInfo[initializerName]) {
		return
	}

	const storeGeneration = store.generation
	const readVersion = store.readVersion

	AccessibilityInfo[initializerName]().then((value) => {
		if (store.generation !== storeGeneration || store.readVersion !== readVersion) {
			return
		}

		setValue(store, value)
	})

	store.subscription = AccessibilityInfo.addEventListener(eventName, (value) => {
		if (store.generation !== storeGeneration) {
			return
		}

		store.readVersion += 1
		setValue(store, value)
	})
}

export function getAccessibilityState(eventName: AccessibilityChangeEventName) {
	return stores.get(eventName)?.value
}

export function subscribeAccessibilityState(
	eventName: AccessibilityChangeEventName,
	initializerName: AccessibilityInfoStaticInitializer,
	listener: Listener,
) {
	const store = getStore(eventName)

	store.listeners.add(listener)

	if (store.listeners.size === 1) {
		startListening(store, eventName, initializerName)
	}

	return () => {
		store.listeners.delete(listener)

		if (store.listeners.size === 0) {
			store.generation += 1
			store.readVersion += 1
			store.subscription?.remove?.()
			store.subscription = undefined
			store.value = undefined
		}
	}
}
