"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
/** false during server render and hydration, when the cart has not been read from the device yet. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
