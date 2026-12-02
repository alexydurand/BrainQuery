import { createClient } from "@supabase/supabase-js";
import type { Remote } from "./core/sync";
import type { AnswerEvent } from "./core/types";

// Public values only: the publishable (anon) key is meant to ship in the site; row level security protects the data.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

const COLUMNS = "id,ts,question_id,concept_id,correct,confidence,response_ms,session_id,received_at";

export function supabaseRemote(client: NonNullable<typeof supabase>): Remote {
  return {
    async insert(events) {
      const { error } = await client.from("events").upsert(events, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw error;
    },
    async fetchAfter(cursor, limit) {
      let query = client.from("events").select(COLUMNS).order("received_at").order("id").limit(limit);
      if (cursor) {
        // values quoted: timestamps contain '.' and ':', reserved in PostgREST filters
        const at = `"${cursor.received_at}"`;
        query = query.or(`received_at.gt.${at},and(received_at.eq.${at},id.gt.${cursor.id})`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as AnswerEvent[];
    },
  };
}
