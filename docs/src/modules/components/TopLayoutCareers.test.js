import { createRenderer, screen } from '@mui/internal-test-utils';
import { UserLanguageProvider } from '@mui/internal-core-docs/i18n';
import { describe, expect, it, vi } from 'vitest';
import TopLayoutCareers from './TopLayoutCareers';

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

  function renderLayout(props) {
    render(
      <UserLanguageProvider
        defaultUserLanguage="en"
        translations={{ en: { backToOpenRoles: 'Back to open roles' } }}
      >
        <TopLayoutCareers docs={docs} {...props} />
      </UserLanguageProvider>,
    );
  }

  it('ends role pages with the note encouraging everyone to apply', () => {
    renderLayout();

    const main = screen.getByRole('main');
    expect(main.textContent).to.match(
      /How to applyDon't meet every requirement\? Apply anyway!.*could bring to MUI\.$/,
    );
    expect(screen.getByRole('link', { name: 'unless they meet 100%' })).to.have.attribute(
      'href',
      'https://hbr.org/2014/08/why-women-dont-apply-for-jobs-unless-theyre-100-qualified',
    );
  });

  it('leaves the note out of pages that are not roles', () => {
    renderLayout({ showApplyNote: false });

    expect(screen.getByRole('heading', { name: 'How to apply' })).not.to.equal(null);
    expect(screen.queryByText(/Apply anyway!/)).to.equal(null);
  });
});
