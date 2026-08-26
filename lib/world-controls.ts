"use client"

import { useEffect, useState } from "react"

/**
 * Shared, module-level joystick vector read by each world's Player on every
 * frame. x is strafe (right positive), y is forward/back (down/backward
 * positive) to match keyboard dz where "up"/W is negative.
 */
export const worldMove = { x: 0, y: 0 }

export function resetWorldMove() {
  worldMove.x = 0
  worldMove.y = 0
}

/** Fire the same interaction the "E" key triggers inside each Player. */
export function triggerInteract() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "e" }))
}

/** True once mounted on a touch-capable device (avoids SSR mismatch). */
export function useIsTouch() {
  const [touch, setTouch] = useState(false)
  useEffect(() => {
    const check = () => {
      const hasTouch =
        "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches
      // Fallback: a narrow viewport without a fine pointer is almost certainly a
      // phone, even if the browser under-reports touch capability.
      const smallNoMouse = window.innerWidth <= 820 && !window.matchMedia("(pointer: fine)").matches
      return hasTouch || smallNoMouse
    }
    setTouch(check())
    const onResize = () => setTouch(check())
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return touch
}
