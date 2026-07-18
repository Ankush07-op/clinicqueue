import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { QueueProvider } from "./context/QueueContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx"; // <-- Make sure this is imported
import { AuthProvider } from "./context/AuthContext.jsx"; // <-- Import AuthProvider
import "./assets/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider>  {/* <-- THIS MUST WRAP EVERYTHING */}
      <AuthProvider>
        <QueueProvider>
          <App />
        </QueueProvider>
      </AuthProvider>
    </LanguageProvider>
  </React.StrictMode>
);