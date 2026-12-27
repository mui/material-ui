import { describe, expect, it } from 'vitest';
import { resolveReports } from './rollup.mjs';
import { validateReport } from './validate.mjs';
import { WCAG_CRITERIA } from './wcag.mjs';

// 1.2.1 and 1.2.2 are not applicable by default; every other criterion is rated.
const DEFAULT_NOT_APPLICABLE = ['1.2.1', '1.2.2'];

const defaults = {
  data: {
    criteria: Object.fromEntries(
      WCAG_CRITERIA.map(({ number }) => [
        number,
        {
          conformance: 'Supports',
          responsibility: 'Shared',
          group: 'Hybrid',
          flagged: false,
          ...(DEFAULT_NOT_APPLICABLE.includes(number) ? { notApplicable: true } : {}),
        },
      ]),
    ),
  },
  regions: new Map(),
};

function source(component, data) {
  return { component, data, regions: new Map(), axe: null, ownTests: null, extraTests: [] };
}

// Base rates the default not-applicable 1.2.1 and has a gap on 1.4.3.
const base = source('Base', {
  criteria: { '1.2.1': {}, '1.4.3': { conformance: 'Partially Supports' } },
});
// Group inherits from Base and rates 2.4.6 itself.
const group = source('Group', { inherits: 'Base', criteria: { '2.4.6': { group: 'Manual' } } });

function resolve(...sources) {
  return new Map(resolveReports(sources, defaults).map((report) => [report.component, report]));
}

const numbers = (criteria) => criteria.map(({ number }) => number);

describe('a11yScorecard', () => {
  describe('resolveReports', () => {
    it('rates a default not-applicable criterion that the component keys', () => {
      const report = resolve(base).get('Base');

      expect(numbers(report.criteria)).to.include('1.2.1');
      expect(numbers(report.notApplicable)).to.deep.equal(['1.2.2']);
      expect(report.unaccounted).to.deep.equal([]);
    });

    it('inherits what the parent rates, including a default not-applicable criterion', () => {
      const report = resolve(base, group).get('Group');

      expect(numbers(report.criteria)).to.deep.equal(['2.4.6']);
      expect(numbers(report.inherited.criteria)).to.include.members(['1.2.1', '1.4.3']);
      expect(numbers(report.inherited.gaps)).to.deep.equal(['1.4.3']);
      expect(report.unaccounted).to.deep.equal([]);
    });

    it('lets a child opt out of a criterion that the parent rates', () => {
      const child = source('Child', { inherits: 'Base', criteria: {}, notApplicable: ['1.4.3'] });
      const report = resolve(base, child).get('Child');

      expect(numbers(report.inherited.criteria)).not.to.include('1.4.3');
      expect(numbers(report.notApplicable)).to.include('1.4.3');
      expect(report.inherited.gaps).to.deep.equal([]);
      expect(report.unaccounted).to.deep.equal([]);
    });

    it('passes the grandparent ratings down a multi-level inherits', () => {
      const item = source('Item', { inherits: 'Group', criteria: {} });
      const report = resolve(base, group, item).get('Item');

      expect(report.unaccounted).to.deep.equal([]);
      expect(numbers(report.inherited.criteria)).to.include.members(['1.2.1', '1.4.3', '2.4.6']);
      expect(
        report.inherited.gaps.map(({ number, conformance }) => [number, conformance]),
      ).to.deep.equal([['1.4.3', 'Partially Supports']]);
      expect(numbers(report.notApplicable)).to.deep.equal(['1.2.2']);
    });

    it('resolves the parent first, whatever the order of the sources', () => {
      const item = source('Item', { inherits: 'Group', criteria: {} });
      const report = resolve(item, group, base).get('Item');

      expect(report.unaccounted).to.deep.equal([]);
    });

    it('throws on an unknown or circular inherits', () => {
      expect(() => resolve(source('Orphan', { inherits: 'Missing', criteria: {} }))).to.throw(
        '"inherits": Missing has no accessibility.json',
      );
      expect(() =>
        resolve(
          source('A', { inherits: 'B', criteria: {} }),
          source('B', { inherits: 'A', criteria: {} }),
        ),
      ).to.throw('"inherits" is circular');
    });
  });

  describe('validateReport', () => {
    it('accepts an opt-out of a default not-applicable criterion that the parent rates', () => {
      const child = source('Child', { inherits: 'Base', criteria: {}, notApplicable: ['1.2.1'] });
      const report = resolve(base, child).get('Child');

      expect(validateReport(report, false, defaults)).to.deep.equal([]);
    });

    it('rejects an opt-out of a default not-applicable criterion that the parent does not rate', () => {
      const child = source('Child', { inherits: 'Base', criteria: {}, notApplicable: ['1.2.2'] });
      const report = resolve(base, child).get('Child');

      expect(validateReport(report, false, defaults)).to.deep.equal([
        'Child: notApplicable: 1.2.2 is already not applicable by default',
      ]);
    });

    it('accepts an opt-out of a criterion that a grandparent rates', () => {
      const item = source('Item', { inherits: 'Group', criteria: {}, notApplicable: ['1.2.1'] });
      const report = resolve(base, group, item).get('Item');

      expect(validateReport(report, false, defaults)).to.deep.equal([]);
    });
  });
});
