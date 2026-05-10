import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import Legislation from './pages/Legislation'
import People from './pages/People'
import News from './pages/News'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-[#0A0A0B]">
        <Header />
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/legislation" element={<Legislation />} />
          <Route path="/people"      element={<People />} />
          <Route path="/news"        element={<News />} />
          <Route path="/admin"       element={<Admin />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
