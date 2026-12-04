import { INDEXNOW_KEY } from "@/lib/indexnow";

// The IndexNow key file. next.config.ts rewrites /<key>.txt here, so the key
// lives in one constant instead of a separate file in public/.
export const dynamic = "force-static";

export function GET() {
  return new Response(INDEXNOW_KEY, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
