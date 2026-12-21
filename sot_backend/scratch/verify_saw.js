/**
 * Manual SAW calculation verification.
 * 
 * Data from seed:
 * C1=cost(25%), C2=benefit(30%), C3=benefit(25%), C4=benefit(20%)
 * 
 * SUP-01: C1=80, C2=90, C3=85, C4=85
 * SUP-02: C1=70, C2=85, C3=90, C4=80
 * SUP-03: C1=85, C2=75, C3=80, C4=75
 * SUP-04: C1=75, C2=80, C3=70, C4=80
 * SUP-05: C1=90, C2=70, C3=75, C4=70
 */

const data = {
  'SUP-01': { C1: 80, C2: 90, C3: 85, C4: 85 },
  'SUP-02': { C1: 70, C2: 85, C3: 90, C4: 80 },
  'SUP-03': { C1: 85, C2: 75, C3: 80, C4: 75 },
  'SUP-04': { C1: 75, C2: 80, C3: 70, C4: 80 },
  'SUP-05': { C1: 90, C2: 70, C3: 75, C4: 70 },
};

const criteria = {
  C1: { type: 'cost',    weight: 0.25 },
  C2: { type: 'benefit', weight: 0.30 },
  C3: { type: 'benefit', weight: 0.25 },
  C4: { type: 'benefit', weight: 0.20 },
};

// Step 1: Find extremes per criterion
const extremes = {};
for (const c of Object.keys(criteria)) {
  const vals = Object.values(data).map(r => r[c]);
  extremes[c] = { min: Math.min(...vals), max: Math.max(...vals) };
}
console.log('Extremes:', extremes);

// Step 2: Normalize
const R = {};
for (const [sup, scores] of Object.entries(data)) {
  R[sup] = {};
  for (const [c, val] of Object.entries(scores)) {
    if (criteria[c].type === 'benefit') {
      R[sup][c] = val / extremes[c].max;
    } else {
      R[sup][c] = extremes[c].min / val;
    }
  }
}
console.log('\nNormalized Matrix R:');
for (const [sup, r] of Object.entries(R)) {
  console.log(sup, Object.fromEntries(Object.entries(r).map(([k,v]) => [k, v.toFixed(4)])));
}

// Step 3: Calculate Vi
console.log('\nPreference Scores:');
const scores = [];
for (const [sup, r] of Object.entries(R)) {
  let Vi = 0;
  for (const [c, rij] of Object.entries(r)) {
    Vi += criteria[c].weight * rij;
  }
  scores.push({ supplier: sup, Vi: Vi.toFixed(4) });
  console.log(`  ${sup}: Vi = ${Vi.toFixed(4)}`);
}

scores.sort((a, b) => b.Vi - a.Vi);
console.log('\nRanking:');
scores.forEach((s, i) => console.log(`  #${i+1} ${s.supplier} = ${s.Vi}`));
