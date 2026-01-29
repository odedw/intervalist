import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SetList, SetEditor, SetSummary, TimerScreen } from './components';

function App() {
  return (
    <BrowserRouter basename="/intervalist">
      <Routes>
        <Route path="/" element={<SetList />} />
        <Route path="/set/new" element={<SetEditor />} />
        <Route path="/set/:id" element={<SetSummary />} />
        <Route path="/set/:id/edit" element={<SetEditor />} />
        <Route path="/run/:id" element={<TimerScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
