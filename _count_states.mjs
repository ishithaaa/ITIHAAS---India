import { readFileSync } from 'fs';
const states = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Jammu and Kashmir', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const content = readFileSync('./lib/heritageSites.ts', 'utf8');
const counts = {};
for (const s of states) counts[s] = 0;
// Match both location: and stateName: fields
const re = /(?:location|stateName):\s*"([^"]+)"/g;
const seen = new Set();
let m;
// Better: count by href to avoid double-counting sites that have both fields
// Extract all site blocks and count unique hrefs per state
const hrefRe = /href:\s*"([^"]+)"/g;
const stateRe = /(?:location|stateName):\s*"([^"]+)"/g;

// Split on href lines and find nearest state
const lines = content.split('\n');
let currentState = null;
const counted = new Set();

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Check for stateName first (most reliable)
    const snm = line.match(/stateName:\s*"([^"]+)"/);
    if (snm) { currentState = snm[1]; continue; }
    // Then location
    const lm = line.match(/location:\s*"([^"]+)"/);
    if (lm) {
        for (const s of states) {
            if (lm[1].includes(s)) { currentState = s; break; }
        }
        continue;
    }
    // Count on href line
    const hm = line.match(/href:\s*"([^"]+)"/);
    if (hm && currentState && !counted.has(hm[1])) {
        counted.add(hm[1]);
        counts[currentState] = (counts[currentState] || 0) + 1;
    }
}

const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
console.log('\n=== CURRENT COUNTS ===\n');
for (const [state, count] of sorted) {
    const flag = count < 20 ? `  ← need ${20 - count} more` : ' ✓';
    console.log(`${state.padEnd(28)} ${String(count).padStart(3)}${flag}`);
}
const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log(`\nTotal sites: ${total}`);
