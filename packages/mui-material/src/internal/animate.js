function easeInOutSin(time) {
  return (1 + Math.sin(Math.PI * time - Math.PI / 2)) / 2;
}

export default function animate(property, element, to, duration = 300) {
  const from = element[property];
  if (from === to) {
    return undefined;
  }

  if (duration <= 0) {
    element[property] = to;
    return undefined;
  }

  let start;
  let frame;

  const step = (timestamp) => {
    start ??= timestamp;
    const time = (timestamp - start) / duration;

    if (time < 1) {
      element[property] = easeInOutSin(time) * (to - from) + from;
      frame = requestAnimationFrame(step);
    } else {
      element[property] = to;
    }
  };

  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
