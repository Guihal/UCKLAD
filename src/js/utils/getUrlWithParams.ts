export function getUrlWithParams(paramsObject: Record<string, any>, urlString = window.location.href) {
    const url = new URL(urlString);

    url.search = '';

    Object.entries(paramsObject).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            url.searchParams.set(key, String(value));
        }
    });

    return url.toString();
}
