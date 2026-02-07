export function waitFilters(catalog: HTMLDivElement) {
    return new Promise<HTMLElement>((res) => {
      const callback = () => {
        const filters = catalog.getElementsByClassName(
          "t-store__filter__controls-wrapper",
        );

        if (filters.length === 0) {
          setTimeout(callback);
          return;
        }

        res(filters[0] as HTMLElement);
      };

      callback();
    });
  }
