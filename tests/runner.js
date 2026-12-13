// Tiny async test runner. test(id, name, fn) registers a test; all tests run after the page loads.
// Writes "PASS A1 name" / "FAIL A1 name: error" lines into #results, then "DONE x/y passed".
(function () {
  const tests = [];

  window.test = function (id, name, fn) {
    tests.push({ id: id, name: name, fn: fn });
  };

  // assert(condition, message) throws if condition is false.
  window.assert = function (condition, message) {
    if (!condition) throw new Error(message || "assertion failed");
  };

  // assertEqual compares with JSON so arrays and objects work.
  window.assertEqual = function (actual, expected, label) {
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a !== e) throw new Error((label ? label + ": " : "") + "expected " + e + " but got " + a);
  };

  async function runAll() {
    const out = document.getElementById("results");
    const lines = [];
    let passed = 0;
    for (const t of tests) {
      try {
        await t.fn();
        passed++;
        lines.push("PASS " + t.id + " " + t.name);
      } catch (err) {
        lines.push("FAIL " + t.id + " " + t.name + ": " + (err && err.message ? err.message : String(err)));
      }
    }
    const summary = "DONE " + passed + "/" + tests.length + " passed";
    lines.push(summary);
    out.textContent = lines.join("\n");
    document.title = summary;
  }

  window.addEventListener("load", runAll);
})();
