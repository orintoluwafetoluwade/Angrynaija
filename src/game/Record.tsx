import React, { useEffect, useRef, useState } from "react";
import { Platform, Text, AppState, PermissionsAndroid } from "react-native";
import { Tap, letter, gold, pink } from "../ui";
import { requireOptionalNativeModule } from "expo";
export const native =
  Platform.OS === "android" && Number(Platform.Version) >= 29
    ? requireOptionalNativeModule<any>("NaijaCapture")
    : null;
export function Record({ say }: { say: (v: string) => void }) {
  const [state, set] = useState("idle");
  const alive = useRef(true);
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    let active = true;
    alive.current = true;
    const sub = native?.addListener(
      "status",
      ({ state: v }: { state: string }) => {
        if (!active) return;
        set(
          v.startsWith("recording")
            ? "recording"
            : v === "saving"
              ? "pending"
              : "idle",
        );
        say(
          v === "saving"
            ? "Saving recording…"
            : v === "recordingAudio"
              ? "Recording screen + game audio"
              : v === "savedSilent"
                ? "Saved without sound"
                : v === "recording"
                  ? "Recording screen • no audio"
                  : v === "saved"
                    ? "Saved in Movies / Happy Naija"
                    : v === "cancelled"
                      ? "Recording cancelled"
                      : "Recording could not be saved",
        );
      },
    );
    const bg = AppState.addEventListener("change", (v) => {
      if (v === "background") stop.current();
    });
    return () => {
      bg.remove();
      alive.current = false;
      active = false;
      sub?.remove();
      stop.current();
    };
  }, []);
  async function record() {
    if (state === "recording") {
      stop.current();
      return;
    }
    set("pending");
    try {
      if (native) {
        if (native.supportsAudio?.()) {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            {
              title: "Include game sound?",
              message:
                "Android needs audio permission to capture this game’s playback. Your microphone is not recorded. Deny for silent video.",
              buttonPositive: "Continue",
            },
          );
          if (!alive.current) return;
        }
        stop.current = () => native.stop();
        native.request();
        return;
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const data: Blob[] = [];
      try {
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = (e) => data.push(e.data);
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const a = document.createElement("a");
          a.download =
            "Happy-Naija." + (rec.mimeType.includes("mp4") ? "mp4" : "webm");
          a.href = URL.createObjectURL(new Blob(data, { type: rec.mimeType }));
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 60000);
          set("idle");
        };
        stop.current = () => {
          if (rec.state !== "inactive") rec.stop();
        };
        stream.getVideoTracks()[0].onended = stop.current;
        rec.start(1000);
        say(
          stream.getAudioTracks().length
            ? "Recording screen + audio"
            : "Recording without sound • enable tab audio to include it",
        );
        set("recording");
      } catch (e) {
        stream.getTracks().forEach((t) => t.stop());
        throw e;
      }
    } catch {
      set("idle");
      say("Recording unavailable or cancelled");
    }
  }
  if (
    !native &&
    !(
      Platform.OS === "web" &&
      typeof MediaRecorder !== "undefined" &&
      navigator.mediaDevices?.getDisplayMedia
    )
  )
    return null;
  return (
    <Tap
      disabled={state === "pending"}
      onPress={record}
      accessibilityLabel={
        state === "recording" ? "Stop recording" : "Record screen"
      }
      style={{
        backgroundColor: state === "recording" ? pink : gold,
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
      }}
    >
      <Text style={letter(12)}>
        {state === "pending" ? "…" : state === "recording" ? "STOP" : "REC"}
      </Text>
    </Tap>
  );
}
