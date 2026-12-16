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
  const { render, renderToString } = createRenderer();
  const docs = {
    en: {
      title: 'Role',
      description: 'A role.',
      rendered: [
        '<svg></svg>',
        '<h1>Role</h1><!-- ashby-id: 4bfd5851-6252-489d-a7b1-06a704c285a7 --><p>Join us.</p>',
      ],
    },
  };

  function withTranslations(page) {
    return (
      <UserLanguageProvider
        defaultUserLanguage="en"
        translations={{ en: { backToOpenRoles: 'Back to open roles' } }}
      >
        {page}
      </UserLanguageProvider>
    );
  }

  it('ends role pages with the application link and the note encouraging everyone to apply', () => {
    render(withTranslations(<TopLayoutCareers docs={docs} />));

    const main = screen.getByRole('main');
    expect(main.textContent).to.match(
      /Join us\.How to applyApply now for this position 📮Don't meet every requirement\? Apply anyway!.*could bring to MUI\.$/,
    );
    expect(screen.getByRole('link', { name: /Apply now for this position/ })).to.have.attribute(
      'href',
      'https://jobs.ashbyhq.com/MUI/4bfd5851-6252-489d-a7b1-06a704c285a7/application?utm_source=ZNRrPGBkqO',
    );
    expect(screen.getByRole('link', { name: 'unless they meet 100%' })).to.have.attribute(
      'href',
      'https://hbr.org/2014/08/why-women-dont-apply-for-jobs-unless-theyre-100-qualified',
    );
  });

  it.each([
    ['no Ashby ID', ''],
    ['the Ashby ID placeholder from the template', '<!-- ashby-id: __ID__ -->'],
  ])('fails to prerender a role page with %s', (_, comment) => {
    const docsWithoutId = {
      en: {
        ...docs.en,
        location: '/docs/data/careers/role.md',
        rendered: [`<h1>Role</h1>${comment}<p>Join us.</p>`],
      },
    };

    expect(() =>
      renderToString(withTranslations(<TopLayoutCareers docs={docsWithoutId} />)),
    ).to.throw('Missing Ashby job ID in the role page: /docs/data/careers/role.md');
  });

  it('leaves the application section out of the contact page', () => {
    render(withTranslations(<ContactPage />));

    expect(screen.getByRole('heading', { name: 'Contact us' })).not.to.equal(null);
    expect(screen.queryByRole('heading', { name: 'How to apply' })).to.equal(null);
    expect(screen.queryByText(/Apply anyway!/)).to.equal(null);
  });
});
