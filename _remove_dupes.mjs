import { readFileSync, writeFileSync } from 'fs';

const src = readFileSync('./lib/heritageSites.ts', 'utf8');

// Extract all slugs and their positions
const slugPositions = [];
const re = /slug:\s*"([^"]+)"/g;
let m;
while ((m = re.exec(src)) !== null) {
  slugPositions.push({ slug: m[1], pos: m.index });
}

console.log('Total slug occurrences:', slugPositions.length);

// Find duplicates
const seen = {};
const toRemove = []; // slugs that are second occurrences

for (const { slug, pos } of slugPositions) {
  if (seen[slug]) {
    toRemove.push(slug);
  } else {
    seen[slug] = pos;
  }
}

console.log('Duplicate slugs to remove:', toRemove.length);
toRemove.forEach(s => console.log('  -', s));

// For each duplicate, find and remove the EARLIER occurrence
// (the later entries have more data: stateName, stateSlug, latitude, longitude)
// We do this by finding the site block containing the first occurrence

let result = src;

for (const slug of toRemove) {
  // Find ALL occurrences of this slug in current result
  const slugRe = new RegExp(`slug:\\s*"${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
  const matches = [...result.matchAll(slugRe)];

  if (matches.length < 2) continue; // already removed

  // Remove the FIRST occurrence's entire site object
  const firstPos = matches[0].index;

  // Find the opening { of this site object (search backwards)
  let openBrace = firstPos;
  while (openBrace > 0 && result[openBrace] !== '{') openBrace--;

  // Find the closing },  or },\n of this site object (search forwards from firstPos)
  let closeBrace = firstPos;
  let depth = 0;
  for (let i = openBrace; i < result.length; i++) {
    if (result[i] === '{') depth++;
    else if (result[i] === '}') {
      depth--;
      if (depth === 0) {
        closeBrace = i;
        break;
      }
    }
  }

  // Include trailing comma and newline
  let end = closeBrace + 1;
  if (result[end] === ',') end++;
  while (end < result.length && (result[end] === '\n' || result[end] === '\r')) end++;

  // Also include any leading comment line for this entry
  let start = openBrace;
  // Go back past whitespace/newlines
  let tempStart = start - 1;
  while (tempStart >= 0 && (result[tempStart] === ' ' || result[tempStart] === '\n' || result[tempStart] === '\r')) {
    tempStart--;
  }
  // If there's no comment, just use the opening brace position (keep surrounding whitespace minimal)
  // Find start of line containing openBrace
  start = openBrace;
  while (start > 0 && result[start - 1] !== '\n') start--;

  result = result.slice(0, start) + result.slice(end);
  console.log(`Removed first occurrence of: ${slug}`);
}

writeFileSync('./lib/heritageSites.ts', result, 'utf8');
console.log('\nDone. Verifying...');

// Verify
const finalSlugs = [...result.matchAll(/slug:\s*"([^"]+)"/g)].map(m => m[1]);
const finalCount = {};
finalSlugs.forEach(s => finalCount[s] = (finalCount[s] || 0) + 1);
const remaining = Object.entries(finalCount).filter(([, c]) => c > 1);
console.log('Remaining duplicates:', remaining.length);
if (remaining.length > 0) remaining.forEach(([s, c]) => console.log('  STILL DUP:', s, c));
