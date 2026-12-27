export default function memoize<ArgType extends keyof any = any, ReturnType = any>(
  fn: (arg: ArgType) => ReturnType,
): (arg: ArgType) => ReturnType {
  const cache = new Map<ArgType, ReturnType>();

  return (arg: ArgType) => {
    if (!cache.has(arg)) {
      cache.set(arg, fn(arg));
    }

    return cache.get(arg)!;
  };
}
