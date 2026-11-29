import React, { useState } from "react";

// Same five illustrated avatars and tile colours as the Scan app, picked by
// the server's preset number, so a person looks the same on both.
const IMAGES = [1, 2, 3, 4, 5].map((n) => `/img/avatars/avatar${n}.webp`);
const TILES = ["#E7DDF7", "#F6E2C8", "#DCEBF7", "#F7D9E0", "#DDF0E4", "#F3E9C9"];

/** A person's profile photo, or their illustrated avatar when there is none. */
export default function SplitAvatar({ avatar, size = 56, className = "" }) {
  const [failed, setFailed] = useState(false);
  const preset = Number.isFinite(avatar?.preset) ? Math.abs(avatar.preset) : 0;
  const url = !failed && typeof avatar?.url === "string" ? avatar.url.trim() : "";
  const style = { width: size, height: size };

  if (url) {
    return (
      <div className={`split-avatar ${className}`} style={style} aria-hidden="true">
        <img src={url} alt="" onError={() => setFailed(true)} />
      </div>
    );
  }
  return (
    <div
      className={`split-avatar split-avatar-illustrated ${className}`}
      style={{ ...style, background: TILES[preset % TILES.length] }}
      aria-hidden="true"
    >
      <img src={IMAGES[preset % IMAGES.length]} alt="" />
    </div>
  );
}
