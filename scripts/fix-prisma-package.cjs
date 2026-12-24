const fs = require('fs');
const path = require('path');

const packageJsonPath = 'apps/api/src/generated/prisma/package.json';
const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// Fix the package name to match the import path
pkg.name = '@escrow-pigeon/api/generated/prisma';

// Fix the exports to have proper types condition
if (pkg.exports && pkg.exports['.']) {
  // Ensure types condition is at the top level of the export entry
  pkg.exports['.'] = {
    types: './index.d.ts',
    require: pkg.exports['.'].require,
    import: pkg.exports['.'].import,
    default: pkg.exports['.'].default
  };
}

// Ensure top-level types field
pkg.types = './index.d.ts';
pkg.main = './index.js';

fs.writeFileSync('apps/api/src/generated/prisma/package.json', JSON.stringify(pkg, null, 2));
console.log('Fixed Prisma client package.json');
