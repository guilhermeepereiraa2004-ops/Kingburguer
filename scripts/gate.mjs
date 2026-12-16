import { spawnSync } from "node:child_process";
const steps = [
  ["node_modules/typescript/bin/tsc", "--noEmit"],
  ["scripts/check-layers.mjs"],
  ["--test", "tests/king-pwa.test.mjs", "tests/king-session.test.mjs"],
  ["--test", "tests/king-cart.test.mjs", "tests/king-checkout.test.mjs", "tests/king-local-orders.test.mjs", "tests/king-admin.test.mjs", "tests/king-submission.test.mjs", "tests/king-request-policy.test.mjs", "tests/king-parity.test.mjs", "tests/king-real-menu.test.mjs", "tests/king-delivery.test.mjs", "tests/king-tracking.test.mjs", "tests/king-cloud.test.mjs", "tests/king-tables.test.mjs", "tests/king-waiter-recovery.test.mjs", "tests/king-payments.test.mjs", "tests/king-entrance.test.mjs", "tests/king-dependencies.test.mjs"],
  ["node_modules/next/dist/bin/next", "build", "--webpack"],
];
for (const args of steps) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  if (result.error || result.status !== 0) process.exit(result.status || 1);
}
