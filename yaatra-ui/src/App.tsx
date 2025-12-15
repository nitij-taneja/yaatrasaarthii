import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider, useAuth } from "./components/auth-provider";
import { useCrowdAppPing } from "./hooks/useCrowdAppPing";

import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";
import AuthPage from "@/pages/auth";
import ProfilePage from "@/pages/profile";
import ChatPage from "@/pages/chat";
import SitesPage from "@/pages/sites";
import ItineraryPage from "@/pages/itinerary";
import CrowdPage from "@/pages/crowd";
import HomestaysPage from "@/pages/homestays";
import YogaPage from "@/pages/yoga";
import HeritagePage from "@/pages/heritage";
import ArtisansPage from "@/pages/artisans";
import EcoPage from "@/pages/eco";
import AlbumPage from "@/pages/album";
import ExplorePage from "@/pages/explore";
import FoodPage from "@/pages/food";
import FestivalsPage from "@/pages/festivals";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return (
      <div className="flex items-center justify-center h-screen text-xl text-gray-700">
        Redirecting...
      </div>
    );
  }

  return children;
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  // Ping app location when user enters dashboard
  useCrowdAppPing();

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 p-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/dashboard" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <ChatPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/chat" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <ChatPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/sites" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <SitesPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/itinerary" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <ItineraryPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/crowd" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <CrowdPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/homestays" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <HomestaysPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/yoga" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <YogaPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/heritage" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <HeritagePage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/artisans" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <ArtisansPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/eco" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <EcoPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/album" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <AlbumPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/explore" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <ExplorePage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/food" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <FoodPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route path="/festivals" component={() => (
        <ProtectedRoute>
          <DashboardLayout>
            <FestivalsPage />
          </DashboardLayout>
        </ProtectedRoute>
      )} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="yaatrasaathi-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <Router />
            <Toaster />
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
