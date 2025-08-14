/**
 * This is a minimal reproduction of
 * https://github.com/vercel/next.js/discussions/69635
 *
 * Repeated calls to doFetch fails because the original
 * response from which repeated calls are cloned from has
 * its body mistakenly cancelled due to a bug in undici
 */

import { setImmediate } from "node:timers/promises";

export default async function Home() {
  const doFetch = async () => {
    await fetch("http://upstream:8080/512KB-min.json");
  };

  try {
    while (true) {
      global.gc();
      await setImmediate();
      await doFetch();
    }
  } catch (e) {
    return <div id="error">{e.message}</div>;
  }
}

export const dynamic = "force-dynamic";
