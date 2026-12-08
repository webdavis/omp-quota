import { expect, test } from "bun:test";
import { OmpAgentSessions } from "../../../src/context/omp-agent-sessions.ts";
import type { ContextSource } from "../../../src/context/omp-context-reader.ts";
import { aSource } from "../../helpers/omp-context-stub.ts";

type Session = ContextSource & { local: boolean };

test("gives a subagent's session only when it runs in this process", () => {
  const local: Session = { ...aSource(40_000), local: true };
  const remote: Session = { ...aSource(40_000), local: false };
  const agents = new Map([
    ["0-Local", { session: local }],
    ["1-Remote", { session: remote }],
    ["2-Parked", { session: null }],
  ]);
  const sut = new OmpAgentSessions(
    () => agents,
    (session: Session): session is Session => session.local,
  );

  expect([
    sut.sessionOf("0-Local"),
    sut.sessionOf("1-Remote"),
    sut.sessionOf("2-Parked"),
    sut.sessionOf("9-Gone"),
  ]).toEqual([local, undefined, undefined, undefined]);
});
