import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { StoreProvider } from "@/lib/store";
import { RequireAuth } from "@/components/AppLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Forecasting from "./pages/Forecasting";
import Scenarios from "./pages/Scenarios";
import CashFlow from "./pages/CashFlow";
import Alerts from "./pages/Alerts";
import Benchmarking from "./pages/Benchmarking";
import Reports from "./pages/Reports";
import DataImport from "./pages/DataImport";
import Mappings from "./pages/Mappings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<RequireAuth />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/forecasting" element={<Forecasting />} />
                <Route path="/scenarios" element={<Scenarios />} />
                <Route path="/cash-flow" element={<CashFlow />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/benchmarking" element={<Benchmarking />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/data-import" element={<DataImport />} />
                <Route path="/mappings" element={<Mappings />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
