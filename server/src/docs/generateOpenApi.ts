import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OPENAPI_SPEC } from './openapi.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(currentDir, 'openapi.json');

fs.writeFileSync(outPath, JSON.stringify(OPENAPI_SPEC, null, 2) + '\n', 'utf8');
console.log(`Generated OpenAPI spec at ${outPath}`);
