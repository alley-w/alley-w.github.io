const test = require('node:test');
const assert = require('node:assert/strict');
const { headFrame } = require('../lib/guide.js');

// dx, dy: pointer minus face centre in px (screen y grows downward)
test('up looks up (r9c0)', () => assert.deepEqual(headFrame(0, -100, 20), [9, 0]));
test('right looks right (r9c4)', () => assert.deepEqual(headFrame(100, 0, 20), [9, 4]));
test('down looks down (r10c0)', () => assert.deepEqual(headFrame(0, 100, 20), [10, 0]));
test('left looks left (r10c4)', () => assert.deepEqual(headFrame(-100, 0, 20), [10, 4]));
test('up-left (r10c6)', () => assert.deepEqual(headFrame(-100, -100, 20), [10, 6]));
test('just left of straight up wraps to r9c0', () => assert.deepEqual(headFrame(-1, -100, 20), [9, 0]));
test('inside face radius looks at you', () => assert.equal(headFrame(5, 5, 20), null));

const { whereUsed, traySkills } = require('../lib/guide.js');
const { PROJECTS, GROUPS } = require('../lib/projects.js');
const slugsFor = (s) => whereUsed(s, PROJECTS, GROUPS).flatMap((g) => g.slugs);

test('Java matches YouCode and Cost Splitter only', () => assert.deepEqual(slugsFor('Java').sort(), ['cost-splitter', 'youcode-2026']));
test('Java does not match JavaScript', () => {
  const fake = [{ slug: 'js-only', group: 'github', title: 'X', card: 'Built with JavaScript.', body: [], tags: ['JavaScript'] }];
  assert.deepEqual(whereUsed('Java', fake, GROUPS), []);
});
test('SQL does not match inside a longer word', () => {
  const fake = [{ slug: 'pg', group: 'github', title: 'X', card: 'Uses PostgreSQL.', body: [], tags: ['MySQL'] }];
  assert.deepEqual(whereUsed('SQL', fake, GROUPS), []);
});
test('SQL does not match Configuration Automation', () => assert.ok(!slugsFor('SQL').includes('config-generator')));
test('Machine learning includes both earlier projects', () => {
  const s = slugsFor('Machine learning');
  assert.ok(s.includes('breast-cancer-classification') && s.includes('distracted-drivers'));
});
test('groups come back in GROUPS order without empties', () =>
  assert.deepEqual(whereUsed('Python', PROJECTS, GROUPS).map((g) => g.group), ['coop', 'hackathon', 'github', 'earlier']));
test('group entries carry their label', () => assert.equal(whereUsed('Java', PROJECTS, GROUPS)[0].label, 'Hackathons'));
test('tray shows exactly the chosen skills, in order', () =>
  assert.deepEqual(traySkills(PROJECTS, GROUPS), ['Python', 'Java', 'SQL', 'Django', 'REST APIs', 'Machine learning', 'Data analysis']));
test('every tray skill has a match', () => traySkills(PROJECTS, GROUPS).forEach((s) => assert.ok(slugsFor(s).length > 0, s)));
test('Data analysis matches DataFest through pandas and NumPy', () => assert.deepEqual(slugsFor('Data analysis'), ['datafest-2026']));
test('WellBeeing is a hackathon project', () => assert.equal(PROJECTS.find((p) => p.slug === 'wellbeeing').group, 'hackathon'));
test('unknown skill returns []', () => assert.deepEqual(whereUsed('Haskell', PROJECTS, GROUPS), []));

const { usedSummary } = require('../lib/guide.js');
test('summary counts each group with singular and plural nouns', () =>
  assert.equal(usedSummary('Python', whereUsed('Python', PROJECTS, GROUPS)),
    'Python: 3 co-op projects, 1 hackathon, 1 GitHub project, 2 earlier projects'));
test('summary for Java', () => assert.equal(usedSummary('Java', whereUsed('Java', PROJECTS, GROUPS)), 'Java: 1 hackathon, 1 GitHub project'));
test('Machine learning includes DataFest (regression and random forest models)', () => assert.ok(slugsFor('Machine learning').includes('datafest-2026')));
