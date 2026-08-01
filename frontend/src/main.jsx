import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { ThemeProvider } from "./context/ThemeContext";

import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>

    <BrowserRouter>

      <ThemeProvider>

        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={12}
          containerStyle={{
            top: 20,
            right: 20,
          }}
          toastOptions={{
            duration: 3500,

            style: {
              background: "#ffffff",
              color: "#1f2937",
              borderRadius: "14px",
              padding: "16px",
              fontSize: "15px",
              fontWeight: "500",
              boxShadow:
                "0 10px 25px rgba(0,0,0,0.15)",
            },

            success: {
              iconTheme: {
                primary: "#16a34a",
                secondary: "#ffffff",
              },
            },

            error: {
              iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
              },
            },

            loading: {
              iconTheme: {
                primary: "#2563eb",
                secondary: "#ffffff",
              },
            },
          }}
        />

        <App />

      </ThemeProvider>

    </BrowserRouter>

  </React.StrictMode>
);