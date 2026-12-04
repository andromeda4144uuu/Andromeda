import { connection } from "next/server";
import { getIdentity } from "../../../../cursor/identity";
import { probeActorKey } from "@/lib/admin-http";
import { noteProbe, probeBlocked } from "@/lib/admin-throttle";
import { isContentPerson } from "@/lib/content-viewer-policy";
import { probeResponse } from "@/lib/figma-probe";
import { originAllowed } from "@/lib/same-origin";

/** Lightweight status check so the About preview can keep its placeholder on 403. */
export async function GET(request: Request) {
  await connection();
  const identity = await getIdentity(request);
  return probeResponse(request, {
    sameOrigin: originAllowed(request.headers),
    viewer: isContentPerson(identity),
    actorKey: probeActorKey(request),
    throttle: {
      blocked: probeBlocked,
      hit: noteProbe,
    },
  });
}
