import { useSyncExternalStore } from "react"
import { getAppState, subscribeAppState } from "./appStateStore"

export function useAppState() {
	return useSyncExternalStore(subscribeAppState, getAppState)
}
