import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import vm from "node:vm"

function getOrCreateMockElement(elements, id) {
  if (!elements.has(id)) {
    elements.set(id, {
      id,
      value: id === "range" ? "100" : "",
      innerHTML: "",
      textContent: "",
      hidden: false,
      dataset: {},
      style: {},
      addEventListener() {},
      querySelectorAll: () => [],
      append() {},
    })
  }
  return elements.get(id)
}

test("buildSelectedSummary separates Markdown lines with real newlines and symmetric ms precision", async () => {
  const source = readFileSync(new URL("../index.js", import.meta.url), "utf8")
  const elements = new Map()
  const indexPayload = {
    dashboardRunLimit: 100,
    runs: [
      {
        runId: "1",
        path: "runs/1.json",
        runUrl: "https://example.com/1",
        commitSha: "aaaaaaaaaa",
        createdAt: "2026-01-01T00:00:00Z",
        runner: "ubuntu",
      },
      {
        runId: "2",
        path: "runs/2.json",
        runUrl: "https://example.com/2",
        commitSha: "bbbbbbbbbb",
        createdAt: "2026-01-02T00:00:00Z",
        runner: "ubuntu",
      },
    ],
    points: [
      {
        runId: "1",
        runUrl: "https://example.com/1",
        createdAt: "2026-01-01T00:00:00Z",
        datasetName: "srj18",
        solverName: "AutoroutingPipelineSolver9_PreloadedTraceGraph",
        effortLabel: "1x",
        completedRate: 90,
        relaxedDrcRate: 85,
        p50TimeMs: 500,
        p95TimeMs: 900,
        p50PeakRssBytes: 104857600,
        p80PeakRssBytes: 104857600,
        p90PeakRssBytes: 104857600,
        maxPeakRssBytes: 104857600,
        avgVia: 4,
        samples: [],
      },
      {
        runId: "2",
        runUrl: "https://example.com/2",
        createdAt: "2026-01-02T00:00:00Z",
        datasetName: "srj18",
        solverName: "AutoroutingPipelineSolver9_PreloadedTraceGraph",
        effortLabel: "1x",
        completedRate: 95,
        relaxedDrcRate: 90,
        p50TimeMs: 250,
        p95TimeMs: 650,
        p50PeakRssBytes: 104857600,
        p80PeakRssBytes: 104857600,
        p90PeakRssBytes: 104857600,
        maxPeakRssBytes: 104857600,
        avgVia: 3,
        samples: [],
      },
    ],
  }

  const context = vm.createContext({
    URL,
    URLSearchParams,
    Intl,
    Math,
    Number,
    String,
    Object,
    Array,
    Map,
    Set,
    Promise,
    Error,
    Date,
    console,
    setTimeout,
    location: { hash: "", href: "https://example.com/index.html" },
    history: { replaceState() {} },
    localStorage: { getItem: () => "dark", setItem() {} },
    matchMedia: () => ({ matches: false }),
    navigator: { clipboard: { writeText: async () => {} } },
    document: {
      documentElement: { dataset: {} },
      getElementById: (id) => getOrCreateMockElement(elements, id),
      createElementNS: () => getOrCreateMockElement(elements, "svg-child"),
    },
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => indexPayload,
    }),
  })

  vm.runInContext(source, context)
  await new Promise((resolve) => setTimeout(resolve, 10))
  const summary = await vm.runInContext("buildSelectedSummary()", context)

  expect(summary).not.toContain("\\n")
  expect(summary.split("\n").length).toBeGreaterThan(5)
  expect(summary).toContain("(-250 ms vs previous)")
})
