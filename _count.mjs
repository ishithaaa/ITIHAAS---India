import { readFileSync } from 'fs';
const content = readFileSync('./lib/heritageSites.ts', 'utf8');
const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Jammu and Kashmir','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const counts = {};
states.forEach(s => counts[s] = 0);
const blocks = content.split('\n  {');
blocks.forEach(block => {
  let state = null;
  const sn = block.match(/stateName:\s*"([^"]+)"/);
  if (sn) state = sn[1];
  else {
    const loc = block.match(/location:\s*"([^"]+)"/);
    if (loc) states.forEach(s => { if (loc[1].includes(s) && !state) state = s; });
  }
  const href = block.match(/href:\s*"(\/sites\/[^"]+)"/);
  if (href && state && counts[state] !== undefined) counts[state]++;
});
const sorted = Object.entries(counts).sort((a,b) => b[1]-a[1]);
let total = 0;
sorted.forEach(([s,c]) => { total += c; const flag = c < 20 ? '  << UNDER 20' : '  OK'; console.log(s.padEnd(28) + String(c).padStart(4) + flag); });
console.log('\nTotal: ' + total);
const under = sorted.filter(([,c]) => c < 20);
console.log('States under 20: ' + under.length);
