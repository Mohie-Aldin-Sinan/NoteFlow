import { createDemoApi } from "./demoApi";
import { createLiveApi } from "./liveApi";
import type { NoteflowApi } from "./types";

// Uses the real backend when VITE_API_URL is set at build time; otherwise the demo store.
export function createApi(): NoteflowApi {
  const url = import.meta.env.VITE_API_URL as string | undefined;
  return url ? createLiveApi(url) : createDemoApi();
}
