type ElementType<T extends keyof HTMLElementTagNameMap> =
  HTMLElementTagNameMap[T];

export function createElement<T extends keyof HTMLElementTagNameMap>(
  tagName: T,
  attributes?: Partial<ElementType<T>>,
): ElementType<T> {
  const el = document.createElement(tagName) as ElementType<T>;

  if (attributes) {
    Object.assign(el, attributes);
  }

  return el;
}
