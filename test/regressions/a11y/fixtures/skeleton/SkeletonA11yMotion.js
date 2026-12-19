import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const policies = ['never', 'system', 'always'];

export default function SkeletonA11yMotion() {
  return (
    <Stack spacing={2} sx={{ maxWidth: 280 }}>
      {/* One region per `motion.reducedMotion` policy, each with the three animation settings. */}
      {policies.map((policy) => (
        <ThemeProvider key={policy} theme={createTheme({ motion: { reducedMotion: policy } })}>
          <section aria-label={`Reduced motion ${policy}`}>
            <p>{policy}</p>
            <Skeleton data-testid={`${policy}-pulse`} animation="pulse" />
            <Skeleton data-testid={`${policy}-wave`} animation="wave" height={40} />
            <Skeleton data-testid={`${policy}-static`} animation={false} />
          </section>
        </ThemeProvider>
      ))}
    </Stack>
  );
}
