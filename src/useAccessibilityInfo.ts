import { useCallback, useSyncExternalStore } from "react"
import { AccessibilityChangeEventName } from "react-native"
import {
	AccessibilityInfoStaticInitializer,
	getAccessibilityState,
	subscribeAccessibilityState,
} from "./accessibilityStore"

function useAccessibilityStateListener(
	eventName: AccessibilityChangeEventName,
	initializerName: AccessibilityInfoStaticInitializer,
) {
	const subscribe = useCallback(
		(listener: () => void) => subscribeAccessibilityState(eventName, initializerName, listener),
		[eventName, initializerName],
	)
	const getSnapshot = useCallback(() => getAccessibilityState(eventName), [eventName])

	return useSyncExternalStore(subscribe, getSnapshot)
}

export function useAccessibilityInfo() {
	const boldTextEnabled = useAccessibilityStateListener("boldTextChanged", "isBoldTextEnabled")
	const grayscaleEnabled = useAccessibilityStateListener("grayscaleChanged", "isGrayscaleEnabled")
	const invertColorsEnabled = useAccessibilityStateListener(
		"invertColorsChanged",
		"isInvertColorsEnabled",
	)
	const reduceMotionEnabled = useAccessibilityStateListener(
		"reduceMotionChanged",
		"isReduceMotionEnabled",
	)
	const reduceTransparencyEnabled = useAccessibilityStateListener(
		"reduceTransparencyChanged",
		"isReduceTransparencyEnabled",
	)
	const screenReaderEnabled = useAccessibilityStateListener(
		"screenReaderChanged",
		"isScreenReaderEnabled",
	)

	return {
		screenReaderEnabled,
		grayscaleEnabled,
		invertColorsEnabled,
		reduceMotionEnabled,
		reduceTransparencyEnabled,
		boldTextEnabled,
	}
}
