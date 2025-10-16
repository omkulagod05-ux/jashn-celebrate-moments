import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { PopupProvider } from "./hooks/useUniversalPopup.tsx";
import UniversalPopup from "./components/wrapper.tsx";

createRoot(document.getElementById("root")!).render(<PopupProvider>
    <UniversalPopup />
    <App />
</PopupProvider>);
