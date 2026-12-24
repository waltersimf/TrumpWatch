import { createRoot } from "react-dom/client";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";
import Home from "./pages/Home";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <Home />
  </ErrorBoundary>
);
