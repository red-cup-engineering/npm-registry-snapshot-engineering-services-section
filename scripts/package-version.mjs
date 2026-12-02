import { compareVersionsWithLegacyNumericPrerelease, isExactVersion } from "@red-cup-engineering/npm-package-version-admission-service/semver-range";

export { isExactVersion };

/** Preserve historical snapshot precedence and lexical identity tie-breaking. */
export function versionOrder(left, right) {
  return compareVersionsWithLegacyNumericPrerelease(left, right) || (left < right ? -1 : left > right ? 1 : 0);
}
