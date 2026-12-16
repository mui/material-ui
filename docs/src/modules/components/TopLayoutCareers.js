import PropTypes from 'prop-types';
import { styled, alpha } from '@mui/material/styles';
import Divider from '@mui/material/Divider';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';

import { AppContainer, AppLayoutHead as Head } from '@mui/internal-core-docs/AppLayout';
import AppFooter from 'docs/src/layouts/AppFooter';
import AppHeader from 'docs/src/layouts/AppHeader';
import { BrandingCssVarsProvider } from '@mui/internal-core-docs/branding';
import { MarkdownElement } from '@mui/internal-core-docs/MarkdownDocs';
import { Link } from '@mui/internal-core-docs/Link';
import { useTranslate } from '@mui/internal-core-docs/i18n';

const StyledDiv = styled('div')(({ theme }) => ({
  flex: '1 0 100%',
  background: `linear-gradient(180deg, ${(theme.vars || theme).palette.grey[50]} 0%, #FFFFFF 100%)`,
  backgroundSize: '100% 500px',
  backgroundRepeat: 'no-repeat',
  ...theme.applyDarkStyles({
    background: `linear-gradient(180deg, ${alpha(theme.palette.primary[900], 0.15)} 0%, ${(theme.vars || theme).palette.primaryDark[900]} 100%)`,
    backgroundSize: '100% 500px',
    backgroundRepeat: 'no-repeat',
  }),
}));

const StyledAppContainer = styled(AppContainer)(({ theme }) => ({
  '& .markdownElement': {
    [theme.breakpoints.up('md')]: {
      paddingRight: theme.spacing(4),
    },
  },
}));

// Written by docs/scripts/syncCareers.mts.
const ASHBY_ID_COMMENT = /<!--\s*ashby-id:\s*(\S+?)\s*-->/;

// From docs/data/careers/ROLE_TEMPLATE.md.
const PLACEHOLDER_ASHBY_ID = '__ID__';

function getAshbyId({ rendered, location }) {
  for (const chunk of rendered) {
    const match = typeof chunk === 'string' ? chunk.match(ASHBY_ID_COMMENT) : null;
    if (match && match[1] !== PLACEHOLDER_ASHBY_ID) {
      return match[1];
    }
  }
  throw new Error(
    `docs-infra: Missing Ashby job ID in the role page: ${location}\n` +
      'The page would have no way to apply. Add an `<!-- ashby-id: <job ID> -->` comment with the real job ID below the title.',
  );
}

function HowToApply({ ashbyId }) {
  return (
    <MarkdownElement>
      <h2 id="how-to-apply">
        <a href="#how-to-apply" className="title-link-to-anchor">
          How to apply
          <span className="anchor-icon">
            <svg>
              <use xlinkHref="#anchor-link-icon" />
            </svg>
          </span>
        </a>
      </h2>
      <p>
        <a href={`https://jobs.ashbyhq.com/MUI/${ashbyId}/application?utm_source=ZNRrPGBkqO`}>
          Apply now for this position 📮
        </a>
      </p>
      <p>
        Don&apos;t meet every requirement? Apply anyway! Research shows that certain folks are less
        likely to apply for a role than others{' '}
        <a href="https://hbr.org/2014/08/why-women-dont-apply-for-jobs-unless-theyre-100-qualified">
          unless they meet 100%
        </a>{' '}
        of the outlined qualifications. If this role excites you, we want to hear from you.
        We&apos;d love for you to share the unique skills, passion, and experience you could bring
        to MUI.
      </p>
    </MarkdownElement>
  );
}

HowToApply.propTypes = {
  ashbyId: PropTypes.string.isRequired,
};

export default function TopLayoutCareers(props) {
  const { docs, showHowToApply = true } = props;
  const { description, rendered, title } = docs.en;
  const t = useTranslate();

  return (
    <BrandingCssVarsProvider>
      <AppHeader />
      <Head
        title={`${title} - MUI`}
        description={description}
        card="/static/social-previews/careers-preview.jpg"
      >
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <StyledDiv>
        <StyledAppContainer component="main" sx={{ py: { xs: 3, sm: 4, md: 8 } }}>
          <Link
            href="/careers/#open-roles"
            rel="nofollow"
            variant="body2"
            sx={{ display: 'flex', gap: 0.5, alignItems: 'center', mb: 4 }}
          >
            <KeyboardArrowLeftIcon fontSize="small" />
            {t('backToOpenRoles')}
          </Link>
          {rendered.map((chunk, index) => {
            return <MarkdownElement key={index} renderedMarkdown={chunk} />;
          })}
          {showHowToApply ? <HowToApply ashbyId={getAshbyId(docs.en)} /> : null}
        </StyledAppContainer>
        <Divider />
        <AppFooter />
      </StyledDiv>
    </BrandingCssVarsProvider>
  );
}

TopLayoutCareers.propTypes = {
  docs: PropTypes.object.isRequired,
  /**
   * Set to `false` on pages that aren't a role.
   */
  showHowToApply: PropTypes.bool,
};
