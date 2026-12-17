import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { activateVerifiedPackageRegistrySnapshot } from "../scripts/activate-verified-package-registry-snapshot.mjs";
import { verifyPackageRegistrySnapshot } from "../scripts/verify-package-registry-snapshot.mjs";

test("archived and current snapshots produce the same registry report and activation type", async (t) => {
  const hostDirectory = await mkdtemp(join(tmpdir(), "registry-"));
  t.after(() => rm(hostDirectory, { recursive: true, force: true }));
  const registryDirectory = join(hostDirectory, "snapshots", "test");
  for (const sub of ["metadata", "tarballs"]) await mkdir(join(registryDirectory, sub), { recursive: true });
  const verify = async (type) => {
    const receipt = { type, version: 2, registry: "https://example.invalid/", packages: [], packageCount: 0, scopes: [] };
    await writeFile(join(registryDirectory, "registry-receipt.json"), JSON.stringify(receipt));
    return verifyPackageRegistrySnapshot({ registryDirectory });
  };
  const report = await verify("PackageRegistryReceipt");
  assert.equal(report.type, "PackageRegistrySnapshotVerificationReport");
  assert.deepEqual(await verify("SemioticVoxelPackageRegistryReceipt"), report);
  const activate = (type) => activateVerifiedPackageRegistrySnapshot({
    hostDirectory, candidate: { name: "test", verification: { ...report, type } },
  });
  for (const type of [report.type, "SemioticVoxelPackageRegistrySnapshotVerificationReport"]) {
    assert.equal((await activate(type)).type, "PackageRegistrySnapshotActivationResult");
  }
  await assert.rejects(activate("unknown"), { code: "CANDIDATE_NOT_VERIFIED" });
  await assert.rejects(verify("unknown"), (e) => e.defects.some(({ code }) => code === "RECEIPT_SCHEMA"));
});
