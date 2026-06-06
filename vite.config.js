import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';

// --- Шлях до папки з компонентами ---
const componentsDir = path.resolve(__dirname, 'src/components');

// --- Читаємо всі компоненти у вигляді об’єкта {name: html} ---
const components = {};
fs.readdirSync(componentsDir).forEach(file => {
  if (file.endsWith('.html')) {
    const name = path.parse(file).name; 
    const filePath = path.join(componentsDir, file);
    components[name] = fs.readFileSync(filePath, 'utf-8');
  }
});

// --- Функція плагіна для вставки компонентів у HTML ---
function injectPartials() {
  return {
    name: 'inject-partials',
    enforce: 'pre',
    transformIndexHtml: {
      enforce: 'pre',
      transform(html, ctx) {
        if (!ctx || !ctx.filename) return html;

        let result = html;
        for (const [name, content] of Object.entries(components)) {
          const placeholder = `{{${name}}}`;
          result = result.replaceAll(placeholder, content);
        }
        return result;
      }
    }
  };
}

// --- Автоматично підключаємо всі HTML-файли у корені проєкту ---
const htmlFiles = {};
fs.readdirSync(__dirname).forEach(file => {
  if (file.endsWith('.html')) {
    const name = path.parse(file).name;
    htmlFiles[name] = path.resolve(__dirname, file);
  }
});

// --- Основна конфігурація Vite ---
export default defineConfig({
  base: './',
  publicDir: 'public',
  plugins: [injectPartials()],
  css: {
    devSourcemap: true,
    preprocessorOptions: {
      scss: {
        charset: false
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    minify: 'esbuild',
    rollupOptions: {
      input: htmlFiles,
      output: {
        assetFileNames: assetInfo => {
          if (/\.(png|jpe?g|gif|svg|webp)$/.test(assetInfo.name)) {
            return 'assets/img/[name]-[hash][extname]';
          }
          if (/\.(woff2?|ttf|eot|otf)$/.test(assetInfo.name)) {
            return 'assets/fonts/[name]-[hash][extname]';
          }
          if (/\.css$/.test(assetInfo.name)) {
            return 'assets/css/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true,
    hmr: {
      overlay: false
    }
  }
});
