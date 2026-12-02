import { compareVersions, isExactVersion } from "@red-cup-engineering/npm-package-version-admission-service/semver-range";

export { isExactVersion };

/** SemVer precedence; lexical identity breaks build-metadata ties deterministically. */
export function versionOrder(left, right) {
  return compareVersions(left, right) || (left < right ? -1 : left > right ? 1 : 0);
}
