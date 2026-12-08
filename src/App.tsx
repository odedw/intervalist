import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { SetList, SetEditor, SetSummary, TimerScreen } from './components';

// QR libraries are heavy; load them only when sharing or importing
const ShareScreen = lazy(() => import('./components/ShareScreen').then((m) => ({ default: m.ShareScreen })));
const ImportScreen = lazy(() => import('./components/ImportScreen').then((m) => ({ default: m.ImportScreen })));

function App() {
  return (
    <BrowserRouter basename="/intervalist">
      <Routes>
        <Route path="/" element={<SetList />} />
        <Route path="/set/new" element={<SetEditor />} />
        <Route path="/set/:id" element={<SetSummary />} />
        <Route path="/set/:id/edit" element={<SetEditor />} />
        <Route path="/run/:id" element={<TimerScreen />} />
        <Route path="/share" element={<Suspense><ShareScreen /></Suspense>} />
        <Route path="/import" element={<Suspense><ImportScreen /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
