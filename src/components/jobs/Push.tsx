import { useEffect, useState } from "react";
import type { App, Call } from "./JobsApp";
import { c } from "./shared";

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const current = async () => (supported() ? ((await (await navigator.serviceWorker.getRegistration("/jobs"))?.pushManager.getSubscription()) ?? null) : null);

function save(call: Call, sub: PushSubscription) {
  const { endpoint, keys } = sub.toJSON();
  return call("pushOn", { endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
}

export async function turnPushOff(call: Call) {
  const sub = await current();
  if (!sub) return;
  await call("pushOff", { endpoint: sub.endpoint });
  await sub.unsubscribe();
}

/** Offers phone notifications. Shows nothing until the server has its notification keys. */
export function PushCard({ app, always }: { app: App; always?: boolean }) {
  const { call, toast, state } = app;
  const key = state.pushKey;
  const [status, setStatus] = useState<"checking" | "unsupported" | "on" | "off" | "hidden">("checking");

  useEffect(() => {
    if (!key) return;
    let live = true;
    current()
      .catch(() => null)
      .then((sub) => live && setStatus(sub ? "on" : supported() ? "off" : "unsupported"));
    return () => {
      live = false;
    };
  }, [key]);

  if (!key || status === "checking" || (!always && status !== "off" && status !== "unsupported")) return null;

  const turnOn = async () => {
    try {
      if ((await Notification.requestPermission()) !== "granted") return toast("Notifications are blocked. Allow them in your browser's settings for this site.");
      await navigator.serviceWorker.register("/jobs-sw.js", { scope: "/jobs" });
      const reg = await navigator.serviceWorker.getRegistration("/jobs");
      // subscribing needs an active worker, and a brand new one takes a moment
      for (let i = 0; i < 50 && !reg?.active; i++) await new Promise((r) => setTimeout(r, 100));
      const sub = await reg!.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      if (!(await save(call, sub)).ok) return void (await sub.unsubscribe());
      setStatus("on");
      toast("Notifications turned on for this device");
    } catch {
      toast("Notifications could not be turned on in this browser.");
    }
  };

  return (
    <div className={c("card notice")}>
      <h3>Phone notifications</h3>
      {status === "on" ? (
        <>
          <p>On for this device. You&apos;ll be notified about new jobs, updates, approvals and comments.</p>
          <button className={c("ghost gap")} onClick={() => turnPushOff(call).then(() => setStatus("off"))}>Turn off on this device</button>
        </>
      ) : (
        <>
          <p>Get a notification on this device about new jobs, changes, approvals and comments.</p>
          <div className={c("row gap")}>
            {status === "off" && <button onClick={turnOn}>Turn on notifications</button>}
            {!always && <button className={c("ghost")} onClick={() => setStatus("hidden")}>Not now</button>}
          </div>
          <p className={c("muted small")}>On iPhone: first tap Share, then Add to Home Screen, and open Intella Jobs from there.</p>
        </>
      )}
    </div>
  );
}
