import { test } from "node:test";
import assert from "node:assert/strict";
import { projectLinks, projectStack } from "../src/lib/ink/project-fields.js";

test("projectLinks reads nested links first, then top-level fields", () => {
  assert.deepEqual(projectLinks({ links: { live: "https://a.test" }, liveUrl: "https://b.test" }).live, "https://a.test");
  assert.deepEqual(projectLinks({ liveUrl: "https://b.test", github: "https://g.test", demoUrl: "https://d.test" }),
    { live: "https://b.test", github: "https://g.test", demo: "https://d.test" });
  assert.deepEqual(projectLinks({ links: { live: "" }, liveUrl: "https://b.test" }).live, "https://b.test");
  assert.deepEqual(projectLinks(undefined), { live: "", github: "", demo: "" });
});

test("projectStack prefers stack, falls back to technologies, handles objects and caps", () => {
  assert.deepEqual(projectStack({ stack: ["React"], technologies: ["Vue"] }), ["React"]);
  assert.deepEqual(projectStack({ stack: [], technologies: ["Next.js", { name: "MongoDB" }, null, "Next.js"] }), ["Next.js", "MongoDB"]);
  assert.deepEqual(projectStack({ technologies: ["a", "b", "c", "d", "e"] }, 4), ["a", "b", "c", "d"]);
  assert.deepEqual(projectStack({}), []);
});
