import { expect, test } from "bun:test";
import { OmpSettings } from "../../../src/settings/omp-settings.ts";
import { PluginSettingsStoreSpy } from "../../helpers/plugin-settings-store-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("resolves what omp has stored for this plugin in the project it is given", async () => {
  const { sut, store } = makeSUT();
  store.holds({ warnAt: 70 });

  const settings = await sut.resolve("/a/project");

  expect([store.messages, settings.warnAt]).toEqual([[["@webdavis/omp-quota", "/a/project"]], 70]);
});

test("resolves the defaults when omp's settings cannot be read", async () => {
  const { sut, store } = makeSUT();
  store.cannotBeRead();

  expect((await sut.resolve("/a/project")).warnAt).toBe(70);
});

function makeSUT() {
  const store = new PluginSettingsStoreSpy();
  const sut = new OmpSettings(store);
  trackForMemoryLeaks(sut, "OmpSettings");
  trackForMemoryLeaks(store, "PluginSettingsStoreSpy");
  return { sut, store };
}
