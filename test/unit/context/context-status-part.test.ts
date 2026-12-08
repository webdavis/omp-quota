import { expect, test } from "bun:test";
import { ContextStatusPart } from "../../../src/context/context-status-part.ts";
import { aContext, aSnapshot } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("says the share of the ceiling", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ context: aContext({ percentOfWindow: 17, ceilingPercentOfWindow: 50 }) }))).toEqual([
    { text: "ctx 34%", tone: "success" },
  ]);
});

test("says the share of the window when there is no ceiling", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ context: aContext({ percentOfWindow: 17, ceilingPercentOfWindow: "off" }) }))).toEqual([
    { text: "ctx 17%", tone: "success" },
  ]);
});

test("says the token count when the ceiling cannot be read", () => {
  const sut = makeSUT();

  expect(
    sut.render(aSnapshot({ context: aContext({ tokens: 250_400, ceilingPercentOfWindow: "unreadable" }) })),
  ).toEqual([{ text: "ctx 250K" }]);
});

test("says n/a when the agent on screen has no reading", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot())).toEqual([{ text: "ctx n/a", tone: "dim" }]);
});

test("marks the context with a dollar sign in the warning tone once the next request is priced higher", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({ context: aContext({ tokens: 200_001, longContext: { inputThreshold: 200_000, inclusive: false } }) }),
    ),
  ).toEqual([
    { text: "ctx 34%", tone: "success" },
    { text: "$", tone: "warning" },
  ]);
});

test("takes the tone of its share", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ context: aContext({ percentOfWindow: 40, ceilingPercentOfWindow: 50 }) }))).toEqual([
    { text: "ctx 80%", tone: "warning" },
  ]);
});

function makeSUT() {
  const sut = new ContextStatusPart({ warnAt: 80, alertAt: 95 });
  trackForMemoryLeaks(sut, "ContextStatusPart");
  return sut;
}
