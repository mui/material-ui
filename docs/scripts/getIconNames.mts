/**
 * Returns the names exported by the source of the `@mui/icons-material` index module.
 */
export default function getIconNames(indexSource: string): string[] {
  const names = [...indexSource.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(([, specifiers]) =>
    specifiers
      .split(',')
      .map((specifier) =>
        specifier
          .trim()
          .split(/\s+as\s+/)
          .at(-1)!,
      )
      .filter(Boolean),
  );

  if (names.length === 0) {
    throw new Error('No icon exports found in the @mui/icons-material index module.');
  }

  return names;
}
