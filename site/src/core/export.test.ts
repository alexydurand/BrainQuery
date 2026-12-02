import { expect, it } from "vitest";
import { toCsv } from "./export";
import { ev } from "./testing";

it("writes a header and one escaped row per event", () => {
  const e = { ...ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", 'x,"y"'), session_id: null };
  expect(toCsv([e])).toBe(
    "id,ts,question_id,concept_id,correct,confidence,response_ms,session_id,received_at\n" +
      '"x,""y""",2026-12-01T10:00:00Z,c01-a-001,c01-a,true,sur,1000,,\n',
  );
});
