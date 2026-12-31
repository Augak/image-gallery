"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { saveImageFiles } = require("./file-import.js");

test("filters non-image files and reports successful saves", async () => {
  const saved = [];
  const result = await saveImageFiles([
    { name: "photo.jpg", type: "image/jpeg" },
    { name: "notes.txt", type: "text/plain" },
    { name: "scan.png", type: "image/png" },
  ], async file => saved.push(file.name));

  assert.deepEqual(saved, ["photo.jpg", "scan.png"]);
  assert.deepEqual(result, { added: 2, total: 2, failed: false });
});

test("retains partial-save details when storage rejects a later image", async () => {
  const attempted = [];
  const result = await saveImageFiles([
    { name: "first.jpg", type: "image/jpeg" },
    { name: "second.jpg", type: "image/jpeg" },
    { name: "third.jpg", type: "image/jpeg" },
  ], async file => {
    attempted.push(file.name);
    if (file.name === "second.jpg") throw new Error("quota exceeded");
  });

  assert.deepEqual(attempted, ["first.jpg", "second.jpg"]);
  assert.deepEqual(result, { added: 1, total: 3, failed: true });
});

test("reports a first-save failure without claiming an import", async () => {
  const result = await saveImageFiles([{ name: "photo.jpg", type: "image/jpeg" }], async () => {
    throw new Error("storage unavailable");
  });

  assert.deepEqual(result, { added: 0, total: 1, failed: true });
});

test("returns an empty success for a selection without images", async () => {
  let called = false;
  const result = await saveImageFiles([{ name: "notes.txt", type: "text/plain" }], async () => {
    called = true;
  });

  assert.equal(called, false);
  assert.deepEqual(result, { added: 0, total: 0, failed: false });
});
