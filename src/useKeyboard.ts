import { useSyncExternalStore } from "react"
import { getKeyboardSnapshot, subscribeKeyboard } from "./keyboardStore"

export function useKeyboard() {
	return useSyncExternalStore(subscribeKeyboard, getKeyboardSnapshot)
}
