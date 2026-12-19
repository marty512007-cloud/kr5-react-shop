import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import "@fontsource-variable/golos-text";
import "@fontsource-variable/unbounded";
import "./style.css";
import App from "./App";
const Router = import.meta.env.BASE_URL === "/" ? BrowserRouter : HashRouter;
createRoot(document.getElementById("root")).render(
  <Router useTransitions={false}>
    <App />
  </Router>,
);
