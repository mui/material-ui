const message = 'It\'s "ready"';
const isQuoted = (text: string) => /^["'`]/.test(text);

export default function FocusAfterLiterals() {
  return (
    <p data-testid="focus-after-literals">
      {/* @focus-start */}
      {isQuoted(message) ? 'Quoted' : message}
      {/* @focus-end */}
    </p>
  );
}
