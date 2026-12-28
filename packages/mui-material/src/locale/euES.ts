import type { Localization } from './utils/LocaleTextApi';
import buildFormatNumber from './utils/buildFormatNumber';

// Chromium has no eu-ES number data. ca-ES formats numbers the same way.
// eu-ES is the fallback for Intl polyfills.
const formatNumber = buildFormatNumber(['ca-ES', 'eu-ES']);

export const euES: Localization = {
  components: {
    MuiBreadcrumbs: {
      defaultProps: {
        expandText: 'Erakutsi bidea',
      },
    },
    MuiTablePagination: {
      defaultProps: {
        getItemAriaLabel: (type) => {
          if (type === 'first') {
            return 'Joan lehen orrira';
          }
          if (type === 'last') {
            return 'Joan azken orrira';
          }
          if (type === 'next') {
            return 'Joan hurrengo orrira';
          }
          // if (type === 'previous') {
          return 'Joan aurreko orrira';
        },
        labelRowsPerPage: 'Errenkadak orriko:',
        labelDisplayedRows: ({ from, to, count }) =>
          `${formatNumber(from)}–${formatNumber(to)} / ${count !== -1 ? formatNumber(count) : `${formatNumber(to)} baino gehiago`}`,
      },
    },
    MuiRating: {
      defaultProps: {
        getLabelText: (value) => `${value} izar`,
        emptyLabelText: 'Hutsik',
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        clearText: 'Garbitu',
        closeText: 'Itxi',
        loadingText: 'Kargatzen…',
        noOptionsText: 'Aukerarik ez',
        openText: 'Ireki',
      },
    },
    MuiOTPField: {
      defaultProps: {
        getAriaLabel: (position, length) =>
          `${formatNumber(position)}. karakterea, guztira ${formatNumber(length)}`,
      },
    },
    MuiAlert: {
      defaultProps: {
        closeText: 'Itxi',
      },
    },
    MuiPagination: {
      defaultProps: {
        'aria-label': 'Orrikatzea',
        getItemAriaLabel: (type, page, selected) => {
          if (type === 'page') {
            return selected ? `${page}. orria` : `Joan ${page}. orrira`;
          }
          if (type === 'first') {
            return 'Joan lehen orrira';
          }
          if (type === 'last') {
            return 'Joan azken orrira';
          }
          if (type === 'next') {
            return 'Joan hurrengo orrira';
          }
          // if (type === 'previous') {
          return 'Joan aurreko orrira';
        },
      },
    },
  },
};
