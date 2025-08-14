/**
 * This is a minimal reproduction of a separate issue,
 * a memory leak which happens due to the stream tee
 * in https://github.com/vercel/next.js/pull/73274
 */

import { unstable_noStore } from "next/cache";
import { NextResponse } from "next/server";

const USE_ORIGINAL_FETCH = process.env.USE_ORIGINAL_FETCH === "1";
let i = 0;

export async function GET() {
  unstable_noStore();

  // Log memory use for analysis
  if (++i % 100 === 0) console.log(i, process.memoryUsage().rss);

  // Passing an abort signal will use the original fetch function
  const signal = USE_ORIGINAL_FETCH ? AbortSignal.timeout(1000) : undefined;
  const res = await fetch("http://upstream:8080/128KB-min.json", { signal });

  // Intentionally not consuming the body here
  // A more realistic example would be something like
  //
  // if (!res.ok) {
  //   return NextResponse.json({ error: "Failed to fetch" });
  // }
  return NextResponse.json({ statusText: res.statusText });
}
