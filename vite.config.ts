import { defineConfig } from "vite";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { createHtmlPlugin } from "vite-plugin-html";
import { buildCounterPlugin } from "./plugins/vite-build-counter";
import creator from "postcss-preset-env";
import autoprefixer from "autoprefixer";
import ejs from "ejs";
import { globSync } from "glob";
import cssnano from "cssnano";

export default defineConfig(({ command, mode }) => {
  const isDev = false;
  return {
    root: "src",
    inlineDynamicImports: true, // Работает только для single-entry, инлайнит динамику
    build: {
      outDir: "../app",
      emptyOutDir: false, // Важно: не затирать outDir при множественных билдах
      sourcemap: false,
      minify: true, // Явно указываем или оставляем undefined
      polyfillModulePreload: false,
      watch: {
        usePolling: true,
        interval: 100,
      },

      // Добавляем настройки esbuild для лучшей изоляции
      // esbuild: {
      //     minifyIdentifiers: true,
      //     minifySyntax: true,
      //     minifyWhitespace: true,
      //     // Это поможет с изоляцией переменных
      //     treeShaking: true,
      //     target: 'es2015',
      // },
      rollupOptions: {
        preserveEntrySignatures: false,
        output: {
          assetFileNames: (assetInfo: any) => {
            const name = assetInfo.name || "";
            const ext = name.split(".").pop() || "";
            if (ext === "css") return "css/[name].css";
            if (/png|jpe?g|svg|gif|webp|avif/i.test(ext))
              return "assets/images/[name].[extname]";
            return "assets/[name].[extname]";
          },
          chunkFileNames: isDev ? "js/[name].js" : "js/[name].js",
          entryFileNames: isDev ? "js/[name].js" : "js/[name].js",
        },
      },
    },
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".json"],
      alias: {
        "@scss": resolve(__dirname, "src/scss"),
      },
    },
    plugins: [
      buildCounterPlugin({
        file: "./build-counter.json", // ВНЕ outDir
      }),
      // Твой EJS плагин с доработкой для single-page
      {
        name: "vite-plugin-ejs-preprocess",
        enforce: "pre",
        async transform(code: string, id: string) {
          if (!id.endsWith(".html")) return null;

          const srcHtmlDir = resolve(__dirname, "src/html");
          try {
            const rendered = ejs.render(
              code,
              {},
              { filename: id, views: [srcHtmlDir] },
            );
            return {
              code: rendered,
              map: null,
            };
          } catch (err) {
            console.error(
              "[vite-plugin-ejs-preprocess] Error rendering:",
              id,
              err,
            );
            throw err;
          }
        },
        config(config: any) {
          const pagesDir = resolve(__dirname, "src/html/pages");
          let files: string[] = globSync("**/*.{html,ejs}", {
            cwd: pagesDir,
            nodir: true,
          });

          // Фильтр по PAGE (например, PAGE=index билдит только index)
          const targetPage = process.env.PAGE;
          if (targetPage) {
            files = files.filter(
              (file) => file.replace(/\.(html|ejs)$/, "") === targetPage,
            );
            if (files.length === 0) {
              throw new Error(`No matching page found for PAGE=${targetPage}`);
            }
          }
          // else if (!isDev) {
          //     // В проде без PAGE кидаем ошибку, чтобы не билдить мульти по умолчанию
          //     throw new Error('PAGE env var required for production builds');
          // }

          const input: Record<string, string> = {};
          files.forEach((file: string) => {
            const name = file.replace(/\.(html|ejs)$/, "");
            input[name] = resolve(pagesDir, file);
          });
          config.build = config.build || {};
          config.build.rollupOptions = config.build.rollupOptions || {};
          config.build.rollupOptions.input = input;
        },
      },
      createHtmlPlugin({
        minify: {
          collapseWhitespace: true,
          removeComments: true,
          removeRedundantAttributes: true,
          removeScriptTypeAttributes: true,
          removeStyleLinkTypeAttributes: true,
          minifyCSS: true,
          minifyJS: true,
        },
      }),
    ],
    css: {
      postcss: {
        plugins: [
          creator({
            features: {
              "custom-properties": false,
              "custom-media-queries": false,
              "nesting-rules": true,
              "nested-calc": false,
            },
            // Укажите явно, что мы не хотим ничего оптимизировать сверх меры
            preserve: true,
          }),
          autoprefixer(),
          cssnano({
            preset: [
              "default",
              {
                calc: false, // Отключаем оптимизацию calc - это важно для вашей fluid верстки!
                colormin: true,
                discardComments: {
                  removeAll: true,
                },
                normalizeWhitespace: true,
                minifySelectors: true,
              },
            ],
          }),
        ],
      },
      preprocessorOptions: {
        scss: {
          additionalData: `
                      @use "@scss/vars" as *;
                      @use "@scss/mixins" as *;
                      @use "@scss/functions" as *;
                    `,
        },
      },
    },
    server: {
      open: "/html/pages/index.html",
      port: 3000,
      fs: { allow: [resolve(__dirname, "src")] },
    },
  };
});
