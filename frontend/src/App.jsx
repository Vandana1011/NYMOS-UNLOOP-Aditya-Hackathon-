import { BrowserRouter, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { InvestigationProvider } from "./context/InvestigationContext";
import { PreferencesProvider } from "./context/PreferencesContext";
import { UserDataProvider } from "./context/UserDataContext";
import "./App.css";

function AppContent() {
  const location = useLocation();
  const isNewShellRoute =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/welcome" ||
    location.pathname.startsWith("/app/") ||
    location.pathname.startsWith("/demo/");

  return (
    <>
      {!isNewShellRoute && <Navbar />}
      <AppRoutes />
    </>
  );
}

function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <InvestigationProvider>
          <UserDataProvider>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </UserDataProvider>
        </InvestigationProvider>
      </AuthProvider>
    </PreferencesProvider>
  );
}

export default App;
