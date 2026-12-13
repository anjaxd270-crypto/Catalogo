#!/usr/bin/env node
/* Revisa los datos y que existan los archivos locales:  node tools/validate.js */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
global.window = global;
require(path.join(root, 'js/data/validator.js'));
require(path.join(root, 'data/catalog.js'));

const { issues, resources } = global.Catalogo.validate(global.CATALOGO_DATA);
for (const r of resources.values()) {
  for (const file of new Set([r.src, r.thumb, r.poster, r.preview, ...(r.sources || [])].filter(Boolean))) {
    if (/^[a-z]+:/i.test(file)) continue;
    if (!fs.existsSync(path.join(root, decodeURIComponent(file.split(/[?#]/)[0])))) {
      issues.push({ level: 'error', where: `resources.${r.id}`, message: `Archivo no encontrado: ${file}` });
    }
  }
}
issues.forEach((i) => console.log(`${i.level.toUpperCase()}  ${i.where}: ${i.message}`));
console.log(`${issues.length} problema(s).`);
process.exitCode = issues.some((i) => i.level === 'error') ? 1 : 0;
