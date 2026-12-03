import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('./lib/heritageSites.ts', 'utf8');

// Find the closing ]; of the array
const arrayClose = content.lastIndexOf('\n];');
if (arrayClose === -1) { console.log('Could not find ];'); process.exit(1); }

// Everything after the ]; is the top-up batch
const insideArray = content.slice(0, arrayClose);
const afterArray = content.slice(arrayClose + 3); // skip \n];

// Extract just the site entries from afterArray (strip comments that arent entries)
// The afterArray contains new entries that need to go inside the array

// Rebuild: insideArray + afterArray entries + ];
const fixed = insideArray + '\n' + afterArray.trim().replace(/^\/\/.*$/gm, (line) => line) + '\n];';

writeFileSync('./lib/heritageSites.ts', fixed, 'utf8');
console.log('Fixed. Array close moved to end.');
console.log('Array close was at char:', arrayClose);
console.log('Total length before:', content.length, '  after:', fixed.length);
