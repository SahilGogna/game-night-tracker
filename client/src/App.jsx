import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SheetDataProvider } from './context/SheetDataContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Players from './pages/Players';
import Games from './pages/Games';
import Sessions from './pages/Sessions';
import LogSession from './pages/LogSession';

export default function App() {
  return (
    <ThemeProvider>
    <SheetDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="players" element={<Players />} />
            <Route path="games" element={<Games />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="log" element={<LogSession />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SheetDataProvider>
    </ThemeProvider>
  );
}
