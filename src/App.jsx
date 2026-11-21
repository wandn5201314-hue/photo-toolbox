import { HashRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Home from '@/pages/Home';
import Legal from '@/pages/Legal';

// 獨立版：不需要登入、不連任何伺服器，照片全部在裝置上處理。
// 使用 HashRouter，打包成 iPhone/iPad App 或放在任何靜態主機上都能正常切換頁面。
export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="/terms" element={<Legal kind="terms" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
