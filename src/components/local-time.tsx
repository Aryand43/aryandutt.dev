"use client";

import * as React from "react";

const format = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Singapore",
});

function subscribe(notify: () => void) {
  const id = window.setInterval(notify, 10_000);
  return () => window.clearInterval(id);
}

/**
 * The current time in Singapore. Empty on the server and filled in after
 * hydration, so the markup never disagrees with the visitor's clock.
 */
export function LocalTime() {
  const time = React.useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => "",
  );

  if (!time) return null;

  return (
    <span className="tabular-nums">
      <span aria-hidden className="mx-2 text-line">
        /
      </span>
      Singapore {time}
    </span>
  );
}
