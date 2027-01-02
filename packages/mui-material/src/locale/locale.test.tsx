import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import NumberField from '@mui/material/NumberField';
import Pagination from '@mui/material/Pagination';
import TablePagination, { tablePaginationClasses } from '@mui/material/TablePagination';
import * as locales from '@mui/material/locale';

describe('locale', () => {
  const { render } = createRenderer();

  [false, true].forEach((cssVariables) => {
    it(`localizes components through createTheme (cssVariables: ${cssVariables})`, () => {
      render(
        <ThemeProvider theme={createTheme({ cssVariables }, locales.deDE)}>
          <Alert onClose={() => {}}>message</Alert>
          <NumberField label="Anzahl" />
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
      expect(screen.getByRole('button', { name: 'Erhöhen' })).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Verringern' })).not.to.equal(null);
      expect(screen.getByRole('textbox', { name: 'Anzahl' })).to.have.attribute(
        'aria-roledescription',
        'Zahlenfeld',
      );
      expect(screen.getByText('Zeilen pro Seite:')).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Zur nächsten Seite' })).not.to.equal(null);
    });
  });

  [
    { name: 'before', order: 'theme first' },
    { name: 'after', order: 'locale first' },
  ].forEach(({ name, order }) => {
    it(`keeps NumberField slot callbacks and translations when the theme comes ${name} the locale`, () => {
      const themeOptions = {
        components: {
          MuiNumberField: {
            defaultProps: {
              slotProps: {
                incrementButton: () => ({ className: 'themed-increment' }),
              },
            },
          },
        },
      };
      const theme =
        order === 'theme first'
          ? createTheme(themeOptions, locales.frFR)
          : createTheme({}, locales.frFR, themeOptions);
      render(
        <ThemeProvider theme={theme}>
          <NumberField label="Quantité" />
        </ThemeProvider>,
      );

      expect(screen.getByRole('button', { name: 'Augmenter' })).to.have.class('themed-increment');
    });
  });

  it('translates NumberField in every locale', () => {
    // enUS is empty: the English text is the components' default.
    Object.entries(locales)
      .filter(([name]) => name !== 'enUS')
      .forEach(([name, locale]) => {
        expect(
          Object.keys(locale.components?.MuiNumberField?.defaultProps ?? {}),
          name,
        ).to.have.members(['incrementText', 'decrementText', 'roleDescriptionText']);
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
      { name: 'euES', label: '1.001–2.000 / 1.234.567' },
      { name: 'isIS', label: '1.001–2.000 af 1.234.567' },
      { name: 'kkKZ', label: '1\u00a0234\u00a0567 қатардың ішінен 1\u00a0001–2\u00a0000' },
      { name: 'khKH', label: '1,001 - 2,000 នៃ 1,234,567' },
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

  it('shows the hiIN Pagination labels without extra spaces', () => {
    render(
      <ThemeProvider theme={createTheme({}, locales.hiIN)}>
        <Pagination count={3} page={1} />
      </ThemeProvider>,
    );

    expect(screen.getByText('1').closest('button')).to.have.attribute('aria-label', 'पृष्ठ 1');
    expect(screen.getByText('2').closest('button')).to.have.attribute('aria-label', 'पृष्ठ 2 पर जाएँ');
  });

  [
    { value: 0.5, ruRU: '0.5 Звезды', ukUA: '0.5 Зірки' },
    { value: 11, ruRU: '11 Звёзд', ukUA: '11 Зірок' },
    { value: 14, ruRU: '14 Звёзд', ukUA: '14 Зірок' },
    { value: 21, ruRU: '21 Звезда', ukUA: '21 Зірка' },
    { value: 22, ruRU: '22 Звезды', ukUA: '22 Зірки' },
    { value: 112, ruRU: '112 Звёзд', ukUA: '112 Зірок' },
  ].forEach(({ value, ruRU, ukUA }) => {
    it(`pluralizes Russian and Ukrainian Rating labels for ${value}`, () => {
      expect(locales.ruRU.components?.MuiRating?.defaultProps.getLabelText?.(value)).to.equal(ruRU);
      expect(locales.ukUA.components?.MuiRating?.defaultProps.getLabelText?.(value)).to.equal(ukUA);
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
});
