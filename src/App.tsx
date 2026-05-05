/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import PusatData from './pages/PusatData';
import ArticleDetail from './pages/ArticleDetail';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Router basename={import.meta.env.PROD ? '/uji-kebijakan' : ''}>
      <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <Navbar />
        <main className="pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pusat-data" element={<PusatData />} />
            <Route path="/pusat-data/:slug" element={<ArticleDetail />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
