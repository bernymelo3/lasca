import { renderToString } from "react-dom/server";
import App from "./App";
import { I18nProvider } from "./i18n";

/** Renders the Portuguese home page to HTML at build time (see scripts/prerender.mjs). */
export function render() {
  return renderToString(
    <I18nProvider>
      <App />
    </I18nProvider>
  );
}
