import { expect, test } from "bun:test";
import { providerNameOf } from "../../../src/report/provider-name.ts";

test("calls Anthropic's accounts claude", () => {
  expect(providerNameOf("anthropic")).toBe("claude");
});

test("calls OpenAI Codex accounts codex", () => {
  expect(providerNameOf("openai-codex")).toBe("codex");
});

test("keeps the id of a provider it has no shorter name for", () => {
  expect(providerNameOf("zai")).toBe("zai");
});
