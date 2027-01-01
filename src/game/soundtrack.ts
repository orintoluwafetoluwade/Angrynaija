import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { useAudioPlayer } from "expo-audio";

// End cues exclude quiet tails. The other deck is loaded an entire song early.
const songs = [
  ["Danfo Dash", require("../../assets/audio/danfo-dash.mp3"), 48],
  ["Palm Breeze", require("../../assets/audio/palm.mp3"), 44],
  ["Market Highlife", require("../../assets/audio/market.mp3"), 37.8],
  ["Marina Nights", require("../../assets/audio/marina.mp3"), 44],
  ["Fast Lane", require("../../assets/audio/race.mp3"), 42],
  ["Turbo Rush", require("../../assets/audio/turbo.mp3"), 44],
  ["Pixel Parade", require("../../assets/audio/pixel.mp3"), 39.3],
  ["Island Sunrise", require("../../assets/audio/sunrise.mp3"), 39],
  ["Lagoon Sunset", require("../../assets/audio/lagoon.mp3"), 40],
  ["Junction Jam", require("../../assets/audio/junction.mp3"), 29.7],
] as const;
const volume = 0.36,
  overlap = 2.8;
export function useSoundtrack(enabled: boolean) {
  const [mix, change] = useState({ active: 0, slots: [0, 1], fade: 0 });
  const [playing, report] = useState(false);
  const first = useAudioPlayer(songs[mix.slots[0]][1]);
  const second = useAudioPlayer(songs[mix.slots[1]][1]);
  const current = mix.active === 0 ? first : second;
  const standby = mix.active === 0 ? second : first;
  const index = mix.slots[mix.active],
    other = 1 - mix.active;
  const requested = useRef<number | null>(null);
  function cue(i: number) {
    requested.current = i;
  }
  useEffect(() => {
    function isPlaying(p: typeof current) {
      return p.playing ?? !p.paused;
    }
    if (!enabled) {
      current.pause();
      standby.pause();
      report(false);
      return;
    }
    function activate() {
      if (!isPlaying(current) && !current.currentTime) current.play();
      if (mix.fade && !isPlaying(standby)) standby.play();
    }
    const gains = (t: number) => {
      current.volume = volume * Math.cos((t * Math.PI) / 2);
      standby.volume = volume * Math.sin((t * Math.PI) / 2);
    };
    gains(mix.fade ? Math.min(1, standby.currentTime / mix.fade) : 0);
    if (!isPlaying(current)) current.play();
    if (mix.fade && !isPlaying(standby)) standby.play();
    let transitioning = false;
    const timer = setInterval(() => {
      if (transitioning) return;
      report(isPlaying(current) || isPlaying(standby));
      if (mix.fade) {
        // Use actual playback time so buffering can't fade both decks out.
        const t = Math.min(1, standby.currentTime / mix.fade);
        gains(t);
        if (t >= 1) {
          transitioning = true;
          current.pause();
          const slots = [...mix.slots];
          slots[mix.active] = (slots[other] + 1) % songs.length;
          change({ active: other, slots, fade: 0 });
        }
        return;
      }
      const explicit = requested.current;
      requested.current = null;
      const remain =
        Math.min(current.duration || Infinity, songs[index][2]) -
        current.currentTime;
      if ((explicit !== null && explicit !== index) || remain <= overlap) {
        transitioning = true;
        const slots = [...mix.slots];
        slots[other] = explicit ?? (index + 1) % songs.length;
        change({ ...mix, slots, fade: explicit === null ? overlap : 0.72 });
      }
    }, 50);
    if (Platform.OS === "web") {
      window.addEventListener("pointerdown", activate, true);
      window.addEventListener("keydown", activate);
    }
    return () => {
      clearInterval(timer);
      if (Platform.OS === "web") {
        window.removeEventListener("pointerdown", activate, true);
        window.removeEventListener("keydown", activate);
      }
    };
  }, [enabled, current, standby, mix, index, other]);
  const showing = mix.fade ? mix.slots[other] : index;
  return {
    title: (playing ? "♫ " : "") + songs[showing][0],
    next: () => cue((showing + 1) % songs.length),
    training: () => cue(8),
  };
}
