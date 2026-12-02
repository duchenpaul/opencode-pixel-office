import fs from "node:fs";

const clockPath = process.env.IDLE_TEST_CLOCK_FILE;
Date.now = () => Number(fs.readFileSync(clockPath, "utf8"));

const originalSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (callback, _delay, ...args) =>
  originalSetTimeout(callback, 30, ...args);
