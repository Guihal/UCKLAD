declare module 'ejs' {
    /**
     * EJS render options (partial, permissive)
     */
    export interface Options {
        filename?: string;
        root?: string | string[];
        views?: string[];
        cache?: boolean;
        rmWhitespace?: boolean;
        delimiter?: string;
        context?: any;
        [key: string]: any;
    }

    export type Data = Record<string, any> | undefined;
    export type TemplateFunction = (data?: Data) => string;

    export function render(template: string, data?: Data, options?: Options): string;

    export function renderFile(path: string, data?: Data, options?: Options, callback?: (err: Error | null, str?: string) => void): void;

    export function compile(template: string, options?: Options): TemplateFunction;

    export function fileLoader(filePath: string): string;

    export function clearCache(): void;

    const ejs: {
        render: typeof render;
        renderFile: typeof renderFile;
        compile: typeof compile;
        fileLoader: typeof fileLoader;
        clearCache: typeof clearCache;
        // allow other members if needed
        [key: string]: any;
    };

    export = ejs;
}
