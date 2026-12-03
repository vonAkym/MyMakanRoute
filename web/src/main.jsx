import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import "./styles/tokens.css";
import "./styles/global.css";
import App from "./App";
import SplashScreen from "./components/SplashScreen";
import { AuthProvider } from "./context/AuthContext";
import { TripBasketProvider } from "./context/TripBasketContext";

// The splash plays on top while <App /> renders and loads underneath (non-blocking).
// It shows once per browser session; add ?splash=1 to the URL to replay it.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <TripBasketProvider>
          <App />
          <SplashScreen />
        </TripBasketProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
