import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath as nodeFileURLToPath } from 'node:url';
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
    require: (request) => {
      if (request.endsWith('.json')) {
        const file = nodeFileURLToPath(new URL(request, new URL('../src/pricing.ts', import.meta.url)));
        return JSON.parse(readFileSync(file, 'utf8'));
      }
      return load(request.replace(/^\.\//, '').replace(/\.js$/, ''));
    },
  }, { filename: `${name}.transpiled.cjs` });
  return module.exports;
}

const pricing = load('pricing');
const team = load('team');
const inquiries = load('inquiries');
const clientSeed = load('demoSeed').seedRecords;
const {
  BASIC_PROGRAM_NAME,
  BRACKET_NOTE,
  addOns,
  quoteLength,
  addOnCents,
  buildAddOnRequest,
  ADD_ON_MAX,
  packageInclusions,
  BUDGETARY_ESTIMATE,
  managementPackages,
  pricing: priceFile,
} = pricing;

const dollars = (cents) => cents / 100;

test('bracket edges price 20, 39.9, 40, 60, 80, and 81 the way the brackets are drawn', () => {
  const cases = [
    ['20', 'quoted', 'b-20-40', 50, 6, true, 1000],
    ['39.9', 'quoted', 'b-20-40', 50, 6, true, 1995],
    ['40', 'quoted', 'b-40-60', 60, 8, true, 2400],
    ['40.0', 'quoted', 'b-40-60', 60, 8, true, 2400],
    ['59.9', 'quoted', 'b-40-60', 60, 8, true, 3594],
    ['60', 'quoted', 'b-60-80', 70, 10, false, 4200],
    ['60.', 'quoted', 'b-60-80', 70, 10, false, 4200],
    ['80', 'quoted', 'b-60-80', 70, 10, false, 5600],
    ['80.0', 'quoted', 'b-60-80', 70, 10, false, 5600],
    ['72 ft', 'quoted', 'b-60-80', 70, 10, false, 5040],
    ['43 ft', 'quoted', 'b-40-60', 60, 8, true, 2580],
    ['64', 'quoted', 'b-60-80', 70, 10, false, 4480],
    ['20.5', 'quoted', 'b-20-40', 50, 6, true, 1025],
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
  assert.equal(quoteLength('39.99').bracket.id, 'b-20-40');
  assert.equal(quoteLength('20.25').baseCents, 101250);
  assert.equal(quoteLength('20.255').status, 'invalid');
});

test('out-of-range lengths are a custom quote and blank or junk lengths are not priced', () => {
  for (const input of ['81', '80.1', '19.9', '100', '15 ft']) {
    const quote = quoteLength(input);
    assert.equal(quote.status, 'custom', input);
    assert.match(quote.message, /Our packages cover 20–80 ft/);
    assert.doesNotMatch(quote.message, /Published brackets/);
    assert.equal(quote.baseCents, undefined);
  }
  assert.equal(quoteLength('0').status, 'invalid');
  assert.equal(quoteLength('-5').status, 'invalid');
  assert.equal(quoteLength('').status, 'empty');
  assert.equal(quoteLength('   ').status, 'empty');
  assert.equal(quoteLength('abc').status, 'invalid');
  assert.equal(quoteLength('20ft extra').status, 'invalid');
  assert.equal(quoteLength('1e2').status, 'invalid');
  const emptyRequest = buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Serenity',
    lengthInput: '',
    quantities: { 'extra-wash': 1 },
  });
  assert.equal(emptyRequest, null);
});

test('add-on quantities change the live total and can file one demo request', () => {
  assert.equal(addOnCents('72', {}), 0);
  const twoWashes = quoteLength('72', { 'extra-wash': 2 });
  assert.equal(twoWashes.baseCents, 504000);
  assert.equal(twoWashes.addonCents, 115200);
  assert.equal(twoWashes.totalCents, 619200);
  assert.equal(addOnCents('72', { 'extra-wash': 99 }), 8 * 72 * 800);
  assert.equal(ADD_ON_MAX, 8);
  assert.equal(addOnCents('72', { 'extra-interior': -3 }), 0);
  assert.equal(addOnCents('81', { 'extra-wash': 2 }), 0);
  const draft = buildAddOnRequest({
    portalVesselName: 'Serenity',
    estimateName: 'Serenity',
    lengthInput: '72',
    quantities: { 'extra-wash': 2 },
  });
  assert.equal(draft.category, 'Project management');
  assert.equal(draft.priority, 'routine');
  assert.match(draft.title, /Add-on care · Serenity/);
  assert.match(draft.description, /\$5,040\.00/);
  assert.match(draft.description, /\$1,152\.00/);
  assert.match(draft.description, /\$6,192\.00/);
  assert.match(draft.description, /Combined total/);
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
    quantities: { 'extra-bottom': 1 },
  });
  assert.match(custom.description, /Custom quote/);
  assert.match(custom.description, /not added into a dollar total/);
  assert.match(custom.description, /Longshot/);
  assert.match(custom.title, /Longshot/);
});

test('pricing.json matches the shared website file byte for byte', () => {
  const bytes = readFileSync(new URL('../pricing.json', import.meta.url));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(
    sha256,
    'c4f2e819ca6b81b64455b31164735dcd3b270f48571f68c4605b6f8da68e3b6f',
  );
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
  assert.equal(priceFile.brackets.map((bracket) => bracket.rateCentsPerFoot).join(','), '5000,6000,7000');
  assert.equal(team.demoOwners.map((owner) => `${owner.name}:${owner.role}`).join('|'), 'Jake Marcusky:Captain|Nelson Pastor:Multi-System Marine Specialist');
  assert.match(team.demoOwners[0].bio, /USCG 100 Ton/);
  assert.match(team.demoOwners[1].bio, /factory-certified technical proficiency/);
  assert.equal(team.demoOwners[1].certifications.length, 4);
  assert.doesNotMatch(JSON.stringify(team.demoOwners), /unlike management firms/i);
  assert.doesNotMatch(JSON.stringify(team.demoOwners), /\bmechanic\b/i);
  assert.equal(priceFile.included.find((item) => item.id === 'washes').name, 'Two washdowns a month');
  assert.equal(priceFile.program.name, 'Basic management');
  assert.match(priceFile.program.summary, /three packages/i);
  assert.doesNotMatch(priceFile.program.summary, /ladder of packages/);
  assert.doesNotMatch(priceFile.addons.find((addon) => addon.id === 'extra-wash').blurb, /three included/i);
  assert.equal(priceFile.addons.some((addon) => addon.id === 'metal'), false);
  assert.equal(priceFile.brackets.map((bracket) => bracket.label).join(' | '), '20–under 40 ft | 40–under 60 ft | 60–80 ft');
  assert.equal(managementPackages.length, 3);
  assert.equal(Array.from(packageInclusions(6)).join(' | '), [
    '6 system-check hours a month',
    'Two washdowns a month',
    'A visit report sent to the owner after each visit, in the app',
    'Questions? Reach out',
  ].join(' | '));
  assert.match(BUDGETARY_ESTIMATE, /Budgetary estimate, not a final quote/);
  const fiftyTwo = quoteLength('52');
  assert.equal(fiftyTwo.bracket.id, 'b-40-60');
  assert.equal(dollars(fiftyTwo.baseCents), 3120);
  assert.equal(fiftyTwo.formula.includes('×'), true);
});

test('confirmation list names every placeholder the screen can show', () => {
  const md = readFileSync(new URL('../NEEDS-LAS-OLAS-CONFIRMATION.md', import.meta.url), 'utf8');
  assert.match(md, /Name and photograph to come/);
  assert.match(md, /20–under 40/);
  assert.match(md, /40–under 60/);
  assert.doesNotMatch(md, /Stainless and metal detail/);
  assert.match(md, /40–70/);
  assert.match(md, /70–98/);
  assert.match(md, /10 per month/);
  assert.match(md, /per foot, per month/);
  assert.match(md, /\$6,192/);
  for (const addOn of addOns) {
    assert.match(md, new RegExp(addOn.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(md, new RegExp(`\\$${addOn.rateCentsPerFoot / 100}`));
  }
  assert.match(md, /\$50/);
  assert.match(md, /\$60/);
  assert.match(md, /\$70/);
  assert.match(md, new RegExp(BRACKET_NOTE));
  assert.match(md, /Two washdowns a month/);
  assert.match(md, /Jake Marcusky/);
  assert.match(md, /Nelson Pastor/);
  assert.match(md, /Multi-System Marine Specialist/);
  assert.match(md, /Avery Sample/);
});

test('sample inquiries use the auto-selected package and stay on this device', () => {
  const source = readFileSync(new URL('../src/inquiries.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|https?:\/\//);
  assert.match(source, /from "\.\/pricing"/);
  assert.equal(inquiries.sampleInquiries.length, 3);
  const presented = inquiries.sampleInquiries.map((item) => inquiries.presentInquiry(item));
  for (const row of presented) {
    assert.equal(row.sample, true);
    assert.match(row.ownerName, /Sample/);
    assert.match(row.packageLabel, /Your package/);
    assert.match(row.estimate, /^\$/);
  }
  const byId = Object.fromEntries(presented.map((row) => [row.id, row]));
  assert.equal(byId['sample-52'].estimate, '$3,120.00');
  assert.match(byId['sample-52'].packageLabel, /40–under 60 ft/);
  assert.equal(byId['sample-52'].rateLabel, '$60 per foot');
  assert.equal(byId['sample-72'].estimate, '$5,040.00');
  assert.match(byId['sample-72'].packageLabel, /60–80 ft/);
  assert.equal(byId['sample-32'].estimate, '$1,600.00');
  assert.match(byId['sample-32'].packageLabel, /20–under 40 ft/);
});

test('marketing links use lasolasym.com', () => {
  const marketing = load('marketing');
  assert.equal(marketing.MARKETING_SITE_ORIGIN, 'https://lasolasym.com');
  assert.equal(marketing.marketingUrl('/'), 'https://lasolasym.com/');
  assert.equal(marketing.MARKETING_ESTIMATE_URL, 'https://lasolasym.com/estimate/');
  assert.equal(marketing.marketingUrl('estimate'), 'https://lasolasym.com/estimate/');
});

test('the specialist title is Multi-System Marine Specialist', () => {
  const problems = [];
  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (['node_modules', 'preview-dist', 'qa', '.git', 'dist', 'artifacts'].includes(entry.name)) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(path);
        continue;
      }
      if (!/\.(ts|tsx|mjs|js|json|md)$/.test(entry.name)) continue;
      const rel = relative(fileURLToPath(root), path);
      if (rel === 'scripts/pricing.test.mjs') continue;
      const text = readFileSync(path, 'utf8');
      if (/multi[-\s]?marine/i.test(text)) problems.push(rel);
    }
  }
  walk(fileURLToPath(root));
  assert.deepEqual(problems, []);
  assert.match(team.demoOwners[1].role, /^Multi-System Marine Specialist$/);
});

test('mechanic is not used as a title in the app', () => {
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
      if (!/\.(ts|tsx|mjs|js|json|md)$/.test(entry.name)) continue;
      const rel = relative(fileURLToPath(root), path);
      if (skip.has(rel) || rel.startsWith('e2e/')) continue;
      const text = readFileSync(path, 'utf8');
      if (/\bmechanic\b/i.test(text)) problems.push(rel);
    }
  }
  walk(fileURLToPath(root));
  assert.deepEqual(problems, []);
});

test('retired tier names stay out of the app source', () => {
  const banned = ['Essential Care', 'Coastal Care', 'Complete Management', 'Sportfish Care', 'Sportfish', 'Ellis Ward', 'Riley Cho', 'Canvas and enclosure'];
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
