const fs = require('fs');
const path = require('path');

const packageJsonPath = 'apps/api/src/generated/prisma/package.json';
const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// Fix the package name to match the import path
pkg.name = '@escrow-pigeon/api/generated/prisma';

fs.writeFileSync(packageJsonPath, JSON.stringify(pkg, null, 2));
console.log('Fixed Prisma client package name');
