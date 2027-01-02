// From mui-x: https://github.com/mui/mui-x/blob/bb92fb0adac6764461adea9a9d7d43f1095f49e5/packages/x-internals/src/fastObjectShallowCompare/fastObjectShallowCompare.ts

const is = Object.is;

/**
 * Fast shallow compare for plain objects.
 * Returns `true` when both objects have the same own enumerable keys and each value is equal
 * according to `Object.is()`.
 */
export default function fastObjectShallowCompare<T extends Record<string, any> | null>(a: T, b: T) {
  if (a === b) {
    return true;
  }

  if (a === null || b === null) {
    return false;
  }

  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) {
    return false;
  }
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!Object.prototype.propertyIsEnumerable.call(b, key) || !is(a[key], b[key])) {
      return false;
    }
  }
  return true;
}
