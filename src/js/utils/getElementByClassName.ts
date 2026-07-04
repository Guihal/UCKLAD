export function getElementByClassName(
  className: string,
  parent: Document | HTMLElement = document,
) {
  const els = parent.getElementsByClassName(className);
  if (els.length === 0) {
    return null;
  }

  return els[0] as HTMLElement;
}
