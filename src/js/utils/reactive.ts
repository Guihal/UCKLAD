export function reactive<T extends object>(
  target: T,
  callback: (key: keyof T, value: any, oldValue: any) => void,
): T {
  return new Proxy(target, {
    set(obj, prop, value, receiver) {
      const key = prop as keyof T;
      const oldValue = obj[key];

      const result = Reflect.set(obj, prop, value, receiver);

      if (oldValue !== value) {
        callback(key, value, oldValue);
      }

      return result;
    },
  });
}
