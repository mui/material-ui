import type { Localization } from './utils/LocaleTextApi';
import buildFormatNumber from './utils/buildFormatNumber';

// Chromium has no be-BY number data. pl-PL formats numbers the same way.
// be-BY is the fallback for Intl polyfills.
const formatNumber = buildFormatNumber(['pl-PL', 'be-BY']);

export const beBY: Localization = {
  components: {
    MuiBreadcrumbs: {
      defaultProps: {
        expandText: 'Паказаць шлях',
      },
    },
    MuiTablePagination: {
      defaultProps: {
        getItemAriaLabel: (type) => {
          if (type === 'first') {
            return 'Перайсці на першую старонку';
          }
          if (type === 'last') {
            return 'Перайсці на апошнюю старонку';
          }
          if (type === 'next') {
            return 'Перайсці на наступную старонку';
          }
          // if (type === 'previous') {
          return 'Перайсці на папярэднюю старонку';
        },
        labelRowsPerPage: 'Радкоў на старонцы:',
        labelDisplayedRows: ({ from, to, count }) =>
          `${formatNumber(from)}–${formatNumber(to)} з ${count !== -1 ? formatNumber(count) : `больш чым ${formatNumber(to)}`}`,
      },
    },
    MuiRating: {
      defaultProps: {
        getLabelText: (value) => {
          let pluralForm = 'Зорак';
          const lastDigit = value % 10;
          const lastTwoDigits = value % 100;
          const isTeen = lastTwoDigits >= 11 && lastTwoDigits <= 14;

          if (value % 1 !== 0 || (!isTeen && lastDigit >= 2 && lastDigit <= 4)) {
            pluralForm = 'Зоркі';
          } else if (!isTeen && lastDigit === 1) {
            pluralForm = 'Зорка';
          }

          return `${value} ${pluralForm}`;
        },
        emptyLabelText: 'Рэйтынг адсутнічае',
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        clearText: 'Ачысціць',
        closeText: 'Закрыць',
        loadingText: 'Загрузка…',
        noOptionsText: 'Няма варыянтаў',
        openText: 'Адкрыць',
      },
    },
    MuiAlert: {
      defaultProps: {
        closeText: 'Закрыць',
      },
    },
    MuiPagination: {
      defaultProps: {
        'aria-label': 'Навігацыя па старонкам',
        getItemAriaLabel: (type, page, selected) => {
          if (type === 'page') {
            if (selected) {
              return `${page} старонка`;
            }
            return `Перайсці на ${page} старонку`;
          }
          if (type === 'first') {
            return 'Перайсці на першую старонку';
          }
          if (type === 'last') {
            return 'Перайсці на апошнюю старонку';
          }
          if (type === 'next') {
            return 'Перайсці на наступную старонку';
          }
          // if (type === 'previous') {
          return 'Перайсці на папярэднюю старонку';
        },
      },
    },
  },
};
