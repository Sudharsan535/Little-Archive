import { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const JournalPage = lazy(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const ChamberSoonPage = lazy(() => import('./pages/ChamberSoonPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1020] font-mono text-xs uppercase tracking-[0.24em] text-[#8DEBFF]">
      Loading Sector...
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <HashRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/journal"
                element={
                  <ProtectedRoute>
                    <JournalPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/memories"
                element={
                  <ProtectedRoute>
                    <ChamberSoonPage
                      sector="SECTOR 03 // MEMORY FEED"
                      title="Memory Feed"
                      description="Your scrapbook-style photo archive, random thoughts, achievements, and tag filters are ready to be built in the next stage."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/timeline"
                element={
                  <ProtectedRoute>
                    <ChamberSoonPage
                      sector="SECTOR 04 // LIFE TIMELINE"
                      title="Life Timeline"
                      description="Browse memories by year, month, and date with real 'On This Day' echoes from past years—coming in the next stage."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/collections"
                element={
                  <ProtectedRoute>
                    <ChamberSoonPage
                      sector="SECTOR 05 // COLLECTIONS"
                      title="Collections"
                      description="Curated shelves for Travel, Games, Books, Projects, Friends, and Achievements—coming in the next stage."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/memory-room"
                element={
                  <ProtectedRoute>
                    <ChamberSoonPage
                      sector="SECTOR 06 // MEMORY ROOM"
                      title="Dreamer's Memory Room"
                      description="An interactive virtual room connecting bookshelf, desk, starry window, and photo wall to your archive—coming in the final stage."
                    />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </HashRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
