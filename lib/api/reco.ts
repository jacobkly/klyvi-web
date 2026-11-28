/** GET /v1/reco/feed: the personalized feed, up to 30 Scored items. */

import type { FeedMedia, FeedMood, Scored } from "@/lib/types";

import { browserFetch } from "./http";
import { mapScored } from "./map";
import type { WireScored } from "./wire";

/** `media` narrows the feed to films or series. `mood` ranks it for one mood,
 *  topped up with popular titles of that mood when the user's taste runs
 *  short, so a set always fills. The defaults, `all` and `any`, send nothing,
 *  so they share the API's cache entry with a plain request. */
export async function getFeed({
  media = "all",
  mood = "any",
  signal,
}: { media?: FeedMedia; mood?: FeedMood; signal?: AbortSignal } = {}): Promise<Scored[]> {
  const q = new URLSearchParams();
  if (media !== "all") q.set("media", media);
  if (mood !== "any") q.set("mood", mood);
  const query = q.toString();
  const path = query ? `/v1/reco/feed?${query}` : "/v1/reco/feed";
  const rows = await browserFetch<WireScored[] | null>(path, { signal });
  return (rows ?? []).map(mapScored);
}
