"use client";
import { useState } from "react";
import { DEVICE_DATA_KEYS, clearableDeviceKeys } from "@/lib/trust";

export default function PrivacyChoices() {
  const [message, setMessage] = useState("");

  function clearDeviceData() {
    const present: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key) present.push(key);
    }
    const keys = clearableDeviceKeys(present);
    keys.forEach((key) => localStorage.removeItem(key));
    setMessage(
      keys.length
        ? `Cleared ${keys.length} Monarchis item${keys.length === 1 ? "" : "s"} from this device.`
        : "No Monarchis device data was stored in this browser.",
    );
  }

  return (
    <div className="cards">
      <article className="card">
        <span>ESSENTIAL</span>
        <h3>Sign-in and security</h3>
        <p>
          Essential cookies/storage keep you signed in and protect forms. They cannot be switched
          off here because the portal cannot work securely without them.
        </p>
      </article>
      <article className="card">
        <span>NOT CONFIGURED</span>
        <h3>Analytics and marketing</h3>
        <p>
          No analytics, advertising or marketing tracker is configured in this demonstration, so
          there is nothing optional to accept or reject. If that ever changes, this page must be
          updated and a real choice offered before any tracker loads.
        </p>
      </article>
      <article className="card">
        <span>THIS DEVICE</span>
        <h3>Device-local preferences</h3>
        <p>
          A few features save only in this browser: notification preference, read notifications,
          investment simulations and your goal plan ({DEVICE_DATA_KEYS.length} possible items).
          Nothing in that list is sent to a server by those features.
        </p>
        <button type="button" className="goldbtn" onClick={clearDeviceData}>
          Clear Monarchis data on this device
        </button>
        {message ? <p role="status">{message}</p> : null}
      </article>
    </div>
  );
}
