import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import App from "./App";
import AdminPanel from "./AdminPanel";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

if (window.location.pathname.startsWith('/admin')) {
  root.render(
    <StrictMode>
      <AdminPanel />
    </StrictMode>
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
