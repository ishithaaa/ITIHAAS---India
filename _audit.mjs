import { readFileSync } from 'fs';

const content = readFileSync('./lib/heritageSites.ts', 'utf8');

// Extract all site objects as {slug, name, wikiTitle, stateName}
const slugRe = /slug:\s*"([^"]+)"/g;
const nameRe = /name:\s*"([^"]+)"/g;
const wikiRe = /wikiTitle:\s*"([^"]+)"/g;
const stateRe = /stateName:\s*"([^"]+)"/g;

const slugs = [...content.matchAll(/slug:\s*"([^"]+)"/g)].map(m => m[1]);
const names = [...content.matchAll(/name:\s*"([^"]+)"/g)].map(m => m[1]);

// Check duplicate slugs
const slugCount = {};
slugs.forEach(s => slugCount[s] = (slugCount[s] || 0) + 1);
const dupeSlugs = Object.entries(slugCount).filter(([,c]) => c > 1);

// Check duplicate names  
const nameCount = {};
names.forEach(n => nameCount[n] = (nameCount[n] || 0) + 1);
const dupeNames = Object.entries(nameCount).filter(([,c]) => c > 1);

console.log('=== DUPLICATE SLUGS ===');
if (dupeSlugs.length === 0) console.log('  None ✓');
else dupeSlugs.forEach(([s,c]) => console.log(`  ${s}  (x${c})`));

console.log('\n=== DUPLICATE NAMES ===');
if (dupeNames.length === 0) console.log('  None ✓');
else dupeNames.forEach(([n,c]) => console.log(`  ${n}  (x${c})`));

console.log(`\nTotal slugs: ${slugs.length}`);
console.log(`Total names: ${names.length}`);
