import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import TablePagination, { tablePaginationClasses } from '@mui/material/TablePagination';
import * as locales from '@mui/material/locale';

describe('locale', () => {
  const { render } = createRenderer();

  [false, true].forEach((cssVariables) => {
    it(`localizes components through createTheme (cssVariables: ${cssVariables})`, () => {
      render(
        <ThemeProvider theme={createTheme({ cssVariables }, locales.deDE)}>
          <Alert onClose={() => {}}>message</Alert>
          <TablePagination
            component="div"
            count={100}
            page={0}
            rowsPerPage={10}
            onPageChange={() => {}}
          />
        </ThemeProvider>,
      );

      expect(screen.getByRole('button', { name: 'Schließen' })).not.to.equal(null);
      expect(screen.getByText('Zeilen pro Seite:')).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Zur nächsten Seite' })).not.to.equal(null);
    });
  });

  [
    { count: 100, label: '1-10 कुल 100 में' },
    { count: -1, label: '1-10 कुल 10 से अधिक में' },
  ].forEach(({ count, label }) => {
    it(`shows the hiIN TablePagination label when count is ${count}`, () => {
      render(
        <ThemeProvider theme={createTheme({}, locales.hiIN)}>
          <TablePagination
            component="div"
            count={count}
            page={0}
            rowsPerPage={10}
            onPageChange={() => {}}
          />
        </ThemeProvider>,
      );

      expect(screen.getByText(label)).not.to.equal(null);
    });
  });

  // The browser must show the Node (server) output, or React fails to hydrate.
  (
    [
      { name: 'beBY', label: '1001–2000 з 1\u00a0234\u00a0567' },
      { name: 'bnBD', label: '১,০০১–২,০০০ / ১২,৩৪,৫৬৭' },
      { name: 'isIS', label: '1.001–2.000 af 1.234.567' },
      { name: 'khKH', label: '1,001 - 2,000 នៃ 1,234,567' },
      { name: 'kkKZ', label: '1\u00a0234\u00a0567 қатардың ішінен 1\u00a0001–2\u00a0000' },
      { name: 'kuCKB', label: '١٬٠٠١–٢٬٠٠٠ لە ١٬٢٣٤٬٥٦٧' },
      { name: 'kuLatn', label: '1.001–2.000 of 1.234.567' },
      { name: 'mkMK', label: '1.001–2.000 од 1.234.567' },
      { name: 'myMY', label: '၁,၀၀၁–၂,၀၀၀ ၏ ၁,၂၃၄,၅၆၇' },
      { name: 'neNP', label: '१,००१–२,००० को १२,३४,५६७' },
      { name: 'nnNO', label: '1\u00a0001–2\u00a0000 av 1\u00a0234\u00a0567' },
      { name: 'psAF', label: '۱٬۲۳۴٬۵۶۷ ۲٬۰۰۰- ۱٬۰۰۱ د' },
      { name: 'siLK', label: '1,001–2,000 දක්වා 1,234,567' },
      { name: 'tgTJ', label: '1 001–2 000 аз 1 234 567' },
      { name: 'tlTL', label: '1,001–2,000 ng 1,234,567' },
      { name: 'urPK', label: '1,234,567 میں سے 1,001 سے 2,000 قطاریں' },
    ] as const
  ).forEach(({ name, label }) => {
    it(`formats the ${name} TablePagination numbers the same way in every runtime`, () => {
      render(
        <ThemeProvider theme={createTheme({}, locales[name])}>
          <TablePagination
            component="div"
            count={1234567}
            page={1}
            rowsPerPage={1000}
            rowsPerPageOptions={[1000]}
            onPageChange={() => {}}
          />
        </ThemeProvider>,
      );

      expect(document.querySelector(`.${tablePaginationClasses.displayedRows}`)).to.have.text(
        label,
      );
    });
  });

  it('has no empty translations', () => {
    Object.entries(locales).forEach(([name, locale]) => {
      Object.values(locale.components ?? {}).forEach((component) => {
        Object.entries(component?.defaultProps ?? {}).forEach(([prop, value]) => {
          expect(value, `${name} ${prop}`).not.to.equal('');
        });
      });
    });
  });

  it('uses the Arabic count forms in the ar Rating label', () => {
    const getLabelText = locales.ar.components?.MuiRating?.defaultProps.getLabelText;

    expect([1, 2, 3, 1.5, 11].map((value) => getLabelText?.(value))).to.deep.equal([
      'نجمة',
      'نجمتان',
      '3 نجوم',
      '1.5 نجمة',
      '11 نجمة',
    ]);
  });

  it('isolates the ar TablePagination label as right-to-left text', () => {
    const labelDisplayedRows =
      locales.ar.components?.MuiTablePagination?.defaultProps.labelDisplayedRows;

    expect(labelDisplayedRows?.({ from: 11, to: 20, count: 2000, page: 1 })).to.equal(
      '⁧11–20 من 2,000⁩',
    );
  });
});
