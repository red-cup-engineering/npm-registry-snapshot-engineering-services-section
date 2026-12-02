import assert from "node:assert/strict";
import test from "node:test";
import { isExactVersion, versionOrder } from "../scripts/package-version.mjs";

test("registry releases admit canonical exact versions", () => {
  for (const version of ["1.2.3", "0.4.3-dev.0", "1.2.3+001"]) {
    assert.equal(isExactVersion(version), true, version);
  }
  for (const version of ["^1.2.3", "v1.2.3", " 1.2.3", "1.2.3\n", "1.2.3-01", "9007199254740992.0.0"]) {
    assert.equal(isExactVersion(version), false, version);
  }
});

test("snapshot latest and receipt order follow SemVer and preserve build identities", () => {
  const ascending = [
    "1.2.3-0",
    "1.2.3-999999999999999999.z",
    "1.2.3-1000000000000000000.a",
    "1.2.3-dev.2",
    "1.2.3-dev.10",
    "1.2.3",
    "1.2.3+A",
    "1.2.3+a",
    "2.0.0-dev.0",
  ];
  assert.deepEqual([...ascending].reverse().sort(versionOrder), ascending);
  assert.throws(() => versionOrder("1.2.3", "1.*"), TypeError);
});
