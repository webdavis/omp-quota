import { expect, test } from "bun:test";
import { OmpReportSurface } from "../../../src/report/omp-report-surface.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("prints a report as one notice, a line for each row and each piece in its color", () => {
  const { sut, ui } = makeSUT();

  sut.print([[{ text: "a:   " }, { text: "1", tone: "warning" }], [], [{ text: "b:   2" }]]);

  expect(ui.messages).toEqual([{ notify: ["a:   <warning>1</warning>\n\nb:   2", "info"] }]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpReportSurface(() => ui);
  trackForMemoryLeaks(sut, "OmpReportSurface");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
