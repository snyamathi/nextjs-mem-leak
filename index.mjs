/**
 * This is a minimal reproduction of an issue in
 * https://github.com/nodejs/undici/pull/3458
 *
 * When cloning a response, the wrong stream is
 * registered with undici's finalization registry
 * causing the original stream to be reclaimed, not
 * the cloned stream.
 */

import { setImmediate } from "node:timers/promises";

const { promise, resolve } = Promise.withResolvers();
const registry = new FinalizationRegistry(resolve);

const doFetch = async () => {
  const res = await fetch(
    "https://microsoftedge.github.io/Demos/json-dummy-data/512KB-min.json"
  );

  // Clone res and consume its body
  const clone = res.clone();
  await clone.json();

  // Use finalization registry to know when the *clone* has been reclaimed
  registry.register(clone, {});

  return res;
};

const res = await doFetch();

global.gc();
await promise;
await setImmediate();

// TypeError: Response.clone: Body has already been consumed.
res.clone();
