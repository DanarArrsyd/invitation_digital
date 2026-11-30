import { after } from "next/server";

import { recordVisibleAccess } from "@/server/public/access";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  // A browser POST from an invitation must originate from this site.
  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.slice(0, -1);
  if (!host || (protocol !== "https" && protocol !== "http") || !hasSameOrigin(request, protocol, host)) {
    return new Response(null, { status: 403, headers });
  }
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400, headers });

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 64) {
        await reader.cancel();
        return new Response(null, { status: 413, headers });
      }
      chunks.push(value);
    }
  } catch {
    return new Response(null, { status: 400, headers });
  }

  const invitationId = Buffer.concat(chunks).toString("utf8");
  after(() => recordVisibleAccess(invitationId, "visible_visit"));
  return new Response(null, { status: 204, headers });
}

function hasSameOrigin(request: Request, protocol: string, host: string): boolean {
  try {
    return request.headers.get("origin") === new URL(`${protocol}://${host}`).origin;
  } catch {
    return false;
  }
}
