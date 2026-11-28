import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { I18nProvider } from "./i18n";
import "./index.css";

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>
);

// index.html holds the prerendered Portuguese home page. The inline script in <head> marks the visits
// where the first client render differs from it (a product or the data notice in the URL, English,
// or the intro), and those render from scratch instead of hydrating.
const html = document.documentElement;
const differs = html.classList.contains("pending") || html.classList.contains("intro-pending");

if (container.firstElementChild && !differs) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
