import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { QueueProvider } from "./context/QueueContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx"; // <-- Make sure this is imported
import "./assets/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider>  {/* <-- THIS MUST WRAP EVERYTHING */}
      <QueueProvider>
        <App />
      </QueueProvider>
    </LanguageProvider>
  </React.StrictMode>
);