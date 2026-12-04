import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { seedRecords as serverSeed } from '../server/seed.mjs';

const root = new URL('..', import.meta.url);
const compiled = new Map();
function load(name) {
  if (!compiled.has(name)) {
    const source = readFileSync(new URL(`../src/${name}.ts`, import.meta.url), 'utf8');
    compiled.set(name, ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText);
  }
  const module = { exports: {} };
  vm.runInNewContext(compiled.get(name), {
    module,
    exports: module.exports,
    Intl,
    Math,
    Number,
    String,
    require: (path) => load(path.replace(/^\.\//, '').replace(/\.js$/, '')),
  }, { filename: `${name}.transpiled.cjs` });
  return module.exports;
}

const pricing = load('pricing');
const team = load('team');
const clientSeed = load('demoSeed').seedRecords;
const {
  BASIC_PROGRAM_NAME,
  BRACKET_NOTE,
  NEEDS_CONFIRMATION,
  addOns,
  brackets,
  quoteLength,
  monthlyBaseCents,
  addOnCents,
  buildAddOnRequest,
  bracketForFeet,
} = pricing;

const dollars = (cents) => cents / 100;

test('bracket edges price 20, 39.9, 40, 60, 80, and 81 the way the brackets are drawn', () => {
  const cases = [
    ['20', 'quoted', '20-40', 50, 6, true, 1000],
    ['39.9', 'quoted', '20-40', 50, 6, true, 1995],
    ['40', 'quoted', '40-60', 60, 8, true, 2400],
    ['40.0', 'quoted', '40-60', 60, 8, true, 2400],
    ['59.9', 'quoted', '40-60', 60, 8, true, 3594],
    ['60', 'quoted', '60-80', 70, 10, false, 4200],
    ['60.', 'quoted', '60-80', 70, 10, false, 4200],
    ['80', 'quoted', '60-80', 70, 10, false, 5600],
    ['80.0', 'quoted', '60-80', 70, 10, false, 5600],
    ['72 ft', 'quoted', '60-80', 70, 10, false, 5040],
    ['43 ft', 'quoted', '40-60', 60, 8, true, 2580],
    ['64', 'quoted', '60-80', 70, 10, false, 4480],
    ['20.5', 'quoted', '20-40', 50, 6, true, 1025],
  ];
  for (const [input, status, id, rate, hours, confirmed, amount] of cases) {
    const quote = quoteLength(input);
    assert.equal(quote.status, status, input);
    assert.equal(quote.bracket.id, id, input);
    assert.equal(quote.bracket.ratePerFoot, rate, input);
    assert.equal(quote.bracket.hoursPerMonth, hours, input);
    assert.equal(quote.bracket.hoursConfirmed, confirmed, input);
    assert.equal(dollars(quote.baseCents), amount, input);
    assert.equal(quote.baseCents, Math.round(amount * 100), input);
  }
  assert.equal(bracketForFeet(40).id, '40-60');
  assert.equal(bracketForFeet(60).id, '60-80');
  assert.equal(bracketForFeet(39.9).ratePerFoot, 50);
  assert.equal(monthlyBaseCents(39.9, 50), 199500);
  assert.equal(monthlyBaseCents(20.25, 50), 101250);
});

test('out-of-range lengths are a custom quote and blank or junk lengths are not priced', () => {
  for (const input of ['81', '80.1', '19.9', '0', '100', '15 ft']) {
    const quote = quoteLength(input);
    assert.equal(quote.status, 'custom', input);
    assert.match(quote.message, /custom quote/i);
    assert.equal(quote.baseCents, undefined);
  }
  assert.equal(quoteLength('').status, 'empty');
  assert.equal(quoteLength('   ').status, 'empty');
  assert.equal(quoteLength('abc').status, 'invalid');
  assert.equal(quoteLength('-5').status, 'invalid');
  assert.equal(quoteLength('20ft extra').status, 'invalid');
  assert.equal(quoteLength('1e2').status, 'invalid');
  const emptyRequest = buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Serenity',
    lengthInput: '',
    quantities: { wash: 1 },
  });
  assert.equal(emptyRequest, null);
});

test('add-on quantities change the live total and can file one demo request', () => {
  assert.equal(addOnCents({}), 0);
  assert.equal(addOnCents({ wash: 2, wax: 1, missing: 4 }), (2 * 185 + 475) * 100);
  assert.equal(addOnCents({ wash: 99 }), 12 * 185 * 100);
  assert.equal(addOnCents({ interior: -3 }), 0);
  const draft = buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Serenity',
    lengthInput: '72',
    quantities: { wash: 2, wax: 1 },
  });
  assert.equal(draft.category, 'Project management');
  assert.equal(draft.priority, 'routine');
  assert.match(draft.title, /Add-on care · Serenity/);
  assert.match(draft.description, /\$5,040\.00/);
  assert.match(draft.description, /\$5,885\.00/);
  assert.match(draft.description, new RegExp(NEEDS_CONFIRMATION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(draft.description, /No payment is collected/);
  assert.equal(buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Serenity',
    lengthInput: '72',
    quantities: {},
  }), null);
  const custom = buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Longshot',
    lengthInput: '81',
    quantities: { bottom: 1 },
  });
  assert.match(custom.description, /Custom quote/);
  assert.match(custom.description, /Longshot/);
  assert.match(custom.title, /Longshot/);
});

test('sample yachts use the one basic program at the bracket rate', () => {
  const expected = {
    'vessel-serenity': 5040,
    'vessel-solstice': 2580,
    'vessel-aurora': 4480,
  };
  for (const records of [serverSeed, clientSeed]) {
    assert.equal(records.vessels.length, 3);
    for (const vessel of records.vessels) {
      assert.equal(vessel.program, BASIC_PROGRAM_NAME);
      const quote = quoteLength(vessel.length);
      assert.equal(quote.status, 'quoted');
      assert.equal(dollars(quote.baseCents), expected[vessel.id]);
    }
  }
  assert.equal(brackets.map((bracket) => bracket.ratePerFoot).join(","), "50,60,70");
  assert.equal(team.demoOwners[0].role, 'Captain');
  assert.equal(team.demoOwners[1].role, 'Mechanic');
});

test('confirmation list names every placeholder the screen can show', () => {
  const md = readFileSync(new URL('../NEEDS-LAS-OLAS-CONFIRMATION.md', import.meta.url), 'utf8');
  assert.match(md, /needs Las Olas confirmation/);
  assert.match(md, /Brackets to confirm with Las Olas/);
  assert.match(md, /40–70/);
  assert.match(md, /70–98/);
  assert.match(md, /10 hours/);
  for (const owner of team.demoOwners) {
    assert.match(md, new RegExp(owner.name));
    assert.match(md, new RegExp(owner.role));
  }
  for (const addOn of addOns) {
    assert.match(md, new RegExp(addOn.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(md, new RegExp(`\\$${addOn.unitPrice}`));
  }
  assert.match(md, /\$50/);
  assert.match(md, /\$60/);
  assert.match(md, /\$70/);
  assert.match(md, new RegExp(BRACKET_NOTE));
});

test('retired tier names stay out of the app source', () => {
  const banned = ['Essential Care', 'Coastal Care', 'Complete Management', 'Sportfish Care', 'Sportfish'];
  const skip = new Set([
    'NEEDS-LAS-OLAS-CONFIRMATION.md',
    'scripts/pricing.test.mjs',
  ]);
  const problems = [];
  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (['node_modules', 'preview-dist', 'qa', '.git', 'dist'].includes(entry.name)) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(path);
        continue;
      }
      if (!/\.(ts|tsx|mjs|js|md)$/.test(entry.name)) continue;
      const rel = relative(fileURLToPath(root), path);
      if (skip.has(rel) || rel.startsWith('e2e/')) continue;
      const text = readFileSync(path, 'utf8');
      for (const phrase of banned) {
        if (text.includes(phrase)) problems.push(`${rel}: ${phrase}`);
      }
    }
  }
  walk(fileURLToPath(root));
  assert.deepEqual(problems, []);
  assert.equal(statSync(new URL('../src/pricing.ts', import.meta.url)).isFile(), true);
});

function fileURLToPath(url) {
  return decodeURIComponent(url.pathname);
}
