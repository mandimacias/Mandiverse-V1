"use client"

import { useEffect, useRef, useState } from "react"
import { Headphones, Volume2, VolumeX } from "lucide-react"

const MUSIC_SRC = "/audio/MMYS_INSTRUMENTAL.m4a"
const MUSIC_VOLUME = 0.6
export const PLAYLIST_EVENT = "sixteen:playlist-open"

export function WorldMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [entered, setEntered] = useState(false)
  const [muted, setMuted] = useState(false)
  const pausedForPlaylistRef = useRef(false)

  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current
      if (!audio || !entered) return
      if (document.hidden) audio.pause()
      else if (!muted && !pausedForPlaylistRef.current) audio.play().catch(() => {})
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [entered, muted])

  useEffect(() => {
    const onPlaylist = (event: Event) => {
      const open = (event as CustomEvent<boolean>).detail
      pausedForPlaylistRef.current = open
      const audio = audioRef.current
      if (!audio || !entered) return
      if (open) audio.pause()
      else if (!muted && !document.hidden) audio.play().catch(() => {})
    }
    window.addEventListener(PLAYLIST_EVENT, onPlaylist)
    return () => window.removeEventListener(PLAYLIST_EVENT, onPlaylist)
  }, [entered, muted])

  const enterWorld = () => {
    const audio = audioRef.current
    if (audio) {
      audio.volume = MUSIC_VOLUME
      audio.play().catch(() => {})
    }
    setEntered(true)
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    const next = !muted
    audio.muted = next
    if (!next && !pausedForPlaylistRef.current) audio.play().catch(() => {})
    setMuted(next)
  }

  return (
    <>
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" />

      {!entered && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 px-6 backdrop-blur-md"
          style={{ background: "rgba(243,217,203,0.82)" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8A6E7A" }}>
            EP · Make Me Your Star
          </p>
          <h1
            className="text-balance text-center font-[family-name:var(--font-unbounded)] text-4xl font-extrabold md:text-6xl"
            style={{ color: "#E656B0" }}
          >
            Sixteen Mandi World
          </h1>
          <button
            type="button"
            onClick={enterWorld}
            autoFocus
            className="rounded-full px-10 py-3.5 font-[family-name:var(--font-unbounded)] text-base font-bold shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4"
            style={{ background: "#FF8FD4", color: "#3A2734" }}
          >
            Enter
          </button>
          <p className="flex items-center gap-2 text-sm" style={{ color: "#8A6E7A" }}>
            <Headphones size={16} aria-hidden="true" />
            Sound on for the full experience
          </p>
        </div>
      )}

      {entered && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute music" : "Mute music"}
          aria-pressed={muted}
          className="fixed right-5 top-[84px] z-20 flex h-11 w-11 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-transform hover:scale-105"
          style={{ background: "rgba(255,255,255,0.7)", color: "#E656B0", border: "1px solid rgba(58,39,52,0.15)" }}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      )}
    </>
  )
}
