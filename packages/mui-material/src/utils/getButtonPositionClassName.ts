export default function getButtonPositionClassName(
  classes: { firstButton: string; middleButton: string; lastButton: string },
  index: number,
  count: number,
) {
  if (count === 1) {
    return '';
  }
  if (index === 0) {
    return classes.firstButton;
  }
  return index === count - 1 ? classes.lastButton : classes.middleButton;
}
