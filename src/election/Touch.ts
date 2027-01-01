import { useRef } from "react";
import { Platform } from "react-native";

// Give each independent control its own contact. A pedal release must never
// end steering, even when Android delivers both touches in the same event.
export function useContact(
  move: (x: number, y: number, dx: number, dy: number, first: boolean) => void,
  end: () => void,
) {
  const owner = useRef<{
    id: number;
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  function down(e: any) {
    if (owner.current) return;
    const p = e.nativeEvent;
    const web = Platform.OS === "web";
    const r = web ? e.currentTarget.getBoundingClientRect() : null;
    const x = web ? p.clientX - r.left : p.locationX,
      y = web ? p.clientY - r.top : p.locationY;
    if (web) e.currentTarget.setPointerCapture?.(e.pointerId);
    owner.current = {
      id: web ? e.pointerId : p.identifier,
      x: p.pageX,
      y: p.pageY,
      left: x,
      top: y,
    };
    move(x, y, 0, 0, true);
  }
  function point(e: any) {
    const a = owner.current;
    if (!a) return;
    if (Platform.OS === "web")
      return e.pointerId === a.id ? e.nativeEvent : undefined;
    const p = e.nativeEvent;
    return (
      p.changedTouches?.find((v: any) => v.identifier === a.id) ??
      (p.identifier === a.id ? p : undefined)
    );
  }
  function drag(e: any) {
    const a = owner.current,
      p = point(e);
    if (!a || !p) return;
    const dx = p.pageX - a.x,
      dy = p.pageY - a.y;
    move(a.left + dx, a.top + dy, dx, dy, false);
  }
  function cancel() {
    owner.current = null;
    end();
  }
  function up(e: any) {
    if (point(e)) cancel();
  }
  return Platform.OS === "web"
    ? {
        onPointerDown: down,
        onPointerMove: drag,
        onPointerUp: up,
        onPointerCancel: up,
        onLostPointerCapture: up,
      }
    : {
        onTouchStart: down,
        onTouchMove: drag,
        onTouchEnd: up,
        onTouchCancel: cancel,
      };
}
