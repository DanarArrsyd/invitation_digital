import { ImageOff } from "lucide-react";

import { getMediaPublicUrl } from "@/lib/supabase/storage";

export function InvitationThumb({ path }: { path: string | null }) {
  const url = getMediaPublicUrl(path);
  return (
    <span className="block aspect-[3/4] w-8 shrink-0 overflow-hidden rounded-md bg-muted">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full items-center justify-center text-muted-foreground">
          <ImageOff aria-hidden="true" className="size-3.5" />
        </span>
      )}
    </span>
  );
}
