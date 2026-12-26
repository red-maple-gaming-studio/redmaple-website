import { existsSync } from 'node:fs';
/** True when a file is in public/ at build time. Pages use it to leave out art that has not been added yet. */
export const hasFile = (path: string) => existsSync(`public${path}`);
