/** `tsx tools/release/src/bin/set-version.ts <plugin dir> <version>`: before a release is built. */
import { setVersion } from '../set-version.js';

const [dir, version] = process.argv.slice(2);
if (dir === undefined || version === undefined) {
  console.error('Usage: pnpm release:set-version <plugin dir> <version>');
  process.exit(2);
}
setVersion(dir, version);
console.log(`${dir}: ${version}`);
