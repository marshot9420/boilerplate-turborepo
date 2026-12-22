import nodeConfig from "@repo/eslint-config/node";
import testConfig from "@repo/eslint-config/test";

/** @type {import("eslint").Linter.Config[]} */
export default [...nodeConfig, ...testConfig];
