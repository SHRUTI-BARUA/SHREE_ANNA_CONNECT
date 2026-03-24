import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";

import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { useAuthStore } from "./stores/authStore";
import { AuthLoader } from "./components/AuthLoader"; 

// PAGES
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyProducts from "./pages/MyProducts";
import ProductDetails from "./pages/ProductDetails";
import ProfileList from "./components/ProfileList";
import GovernmentSchemes from "./pages/GovernmentSchemes";
import BrandingPage from "./pages/Branding";
import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import NotFound from "./pages/NotFound";
import MyOrders from "./pages/MyOrders";
import Certificates from "./pages/Certificates";
import Traceability from "./pages/Traceability";
import MilletInfo from "./pages/MilletInfo";
import MarketInsights from "./pages/MarketInsights";
import ProfileManagement from "./pages/ProfileManagement";
import Landing from "./pages/Landing";
import WasteIndustries from "./pages/wastematerial";

function App() {
  const { initialize, user } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const { loading } = useAuthStore();

  return (
    <TooltipProvider>
      <Toaster />

      <BrowserRouter>
        {loading ? (
          <AuthLoader />
        ) : (
          <Routes>

            {/* Home: Landing when logged OUT, Dashboard when logged IN */}
            <Route
              path="/"
              element={
                user ? (
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                ) : (
                  <Landing />
                )
              }
            />

            {/* Public routes - no sidebar */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} /> 

            {/* Protected + layout routes */}
            <Route
              path="/branding"
              element={
                <AppLayout>
                  <BrandingPage />
                </AppLayout>
              }
            />

            <Route
              path="/marketplace"
              element={
                <AppLayout>
                  <Marketplace />
                </AppLayout>
              }
            />
            <Route
              path="/myorders"
              element={
                <AppLayout>
                  <MyOrders />
                </AppLayout>
              }
            />
            <Route
              path="/myproducts"
              element={
                <AppLayout>
                  <MyProducts />
                </AppLayout>
              }
            />
            <Route
              path="/product/:id"
              element={
                <AppLayout>
                  <ProductDetails />
                </AppLayout>
              }
            />
            <Route
              path="/government-schemes"
              element={
                <AppLayout>
                  <GovernmentSchemes />
                </AppLayout>
              }
            />
            <Route
              path="/quality-certificates"
              element={
                <AppLayout>
                  <Certificates />
                </AppLayout>
              }
            />
            <Route
              path="/traceability"
              element={
                <AppLayout>
                  <Traceability />
                </AppLayout>
              }
            />
            <Route
              path="/millet-info"
              element={
                <AppLayout>
                  <MilletInfo />
                </AppLayout>
              }
            />
            <Route
              path="/market-insights"
              element={
                <AppLayout>
                  <MarketInsights />
                </AppLayout>
              }
            />
            <Route
              path="/profile"
              element={
                <AppLayout>
                  <ProfileManagement />
                </AppLayout>
              }
            />
            <Route
              path="/profiles"
              element={
                <AppLayout>
                  <ProfileList />
                </AppLayout>
              }
            />

            {/* 404 */}
            <Route
              path="*"
              element={
                <AppLayout>
                  <NotFound />
                </AppLayout>
              }
            />
            <Route
                path="/wasteindustries"
                element={
                  <AppLayout>
                    <WasteIndustries />
                  </AppLayout>
                }
              />
          </Routes>
        )}
      </BrowserRouter>
    </TooltipProvider>
  );
}

export default App;

