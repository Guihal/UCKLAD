export function debounce(f: () => void, time = 1000) {
  let timeout = null;

  const callback = () => {
    clearTimeout(timeout);
    timeout = setTimeout(f, time);
  };

  return callback;
}
