import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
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

  (
    [
      { name: 'azAZ', labels: { 1: '1 Ulduz', 2: '2 Ulduz', 5: '5 Ulduz' } },
      {
        name: 'beBY',
        labels: { 0.5: '0.5 Зоркі', 1: '1 Зорка', 2: '2 Зоркі', 5: '5 Зорак', 112: '112 Зорак' },
      },
      {
        name: 'csCZ',
        labels: {
          0.5: '0.5 hvězdičky',
          1: '1 hvězdička',
          2: '2 hvězdičky',
          4.5: '4.5 hvězdičky',
          5: '5 hvězdiček',
        },
      },
      {
        name: 'frFR',
        labels: { 0.5: '0.5 Etoile', 1: '1 Etoile', 1.5: '1.5 Etoile', 2: '2 Etoiles' },
      },
      { name: 'mkMK', labels: { 1: '1 Ѕвезда', 2: '2 Ѕвезди', 11: '11 Ѕвезди', 21: '21 Ѕвезда' } },
      { name: 'msMS', labels: { 1: '1 Bintang', 2: '2 Bintang' } },
      { name: 'myMY', labels: { 1: '1 ကြယ်ပွင့်', 2: '2 ကြယ်ပွင့်' } },
      { name: 'neNP', labels: { 1: '1 तारा', 2: '2 तारा' } },
      {
        name: 'plPL',
        labels: {
          0.5: '0.5 gwiazdki',
          1: '1 gwiazdka',
          2: '2 gwiazdki',
          5: '5 gwiazdek',
          112: '112 gwiazdek',
        },
      },
      {
        name: 'ptBR',
        labels: { 0.5: '0.5 Estrela', 1: '1 Estrela', 1.5: '1.5 Estrela', 2: '2 Estrelas' },
      },
      {
        name: 'skSK',
        labels: {
          0.5: '0.5 hviezdičky',
          1: '1 hviezdička',
          2: '2 hviezdičky',
          4.5: '4.5 hviezdičky',
          5: '5 hviezdičiek',
        },
      },
      { name: 'tlTL', labels: { 1: '1 Bituin', 2: '2 Bituin' } },
    ] as const
  ).forEach(({ name, labels }) => {
    it(`pluralizes the ${name} Rating labels`, () => {
      const getLabelText = locales[name].components?.MuiRating?.defaultProps.getLabelText;

      Object.entries(labels).forEach(([value, label]) => {
        expect(getLabelText?.(Number(value))).to.equal(label);
      });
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
