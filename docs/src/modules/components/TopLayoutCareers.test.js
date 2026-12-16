import { createRenderer, screen } from '@mui/internal-test-utils';
import { UserLanguageProvider } from '@mui/internal-core-docs/i18n';
import { describe, expect, it, vi } from 'vitest';
import ContactPage from 'docs/pages/company/contact';
import TopLayoutCareers from './TopLayoutCareers';

// Vitest doesn't run the docs Markdown loader.
vi.mock('docs/src/pages/company/contact/contact.md?muiMarkdown', () => ({
  docs: {
    en: {
      title: 'Contact us',
      description: 'Contact.',
      rendered: ['<h1>Contact us</h1>'],
    },
  },
}));

vi.mock('docs/src/layouts/AppHeader', () => ({ default: () => null }));
vi.mock('docs/src/layouts/AppFooter', () => ({ default: () => null }));
vi.mock('@mui/internal-core-docs/AppLayout', async (importOriginal) => ({
  ...(await importOriginal()),
  AppLayoutHead: () => null,
}));
vi.mock('next/router', () => ({
  useRouter: () => ({
    pathname: '/careers/role/',
    asPath: '/careers/role/',
    query: {},
    events: { on: () => {}, off: () => {} },
  }),
}));

describe('TopLayoutCareers', () => {
  const { render } = createRenderer();
  const docs = {
    en: { title: 'Role', description: 'A role.', rendered: ['<h2>How to apply</h2>'] },
  };

  function renderPage(page) {
    render(
      <UserLanguageProvider
        defaultUserLanguage="en"
        translations={{ en: { backToOpenRoles: 'Back to open roles' } }}
      >
        {page}
      </UserLanguageProvider>,
    );
  }

  it('ends role pages with the note encouraging everyone to apply', () => {
    renderPage(<TopLayoutCareers docs={docs} />);

    const main = screen.getByRole('main');
    expect(main.textContent).to.match(
      /How to applyDon't meet every requirement\? Apply anyway!.*could bring to MUI\.$/,
    );
    expect(screen.getByRole('link', { name: 'unless they meet 100%' })).to.have.attribute(
      'href',
      'https://hbr.org/2014/08/why-women-dont-apply-for-jobs-unless-theyre-100-qualified',
    );
  });

  it('leaves the note out of the contact page', () => {
    renderPage(<ContactPage />);

    expect(screen.getByRole('heading', { name: 'Contact us' })).not.to.equal(null);
    expect(screen.queryByText(/Apply anyway!/)).to.equal(null);
  });
});
