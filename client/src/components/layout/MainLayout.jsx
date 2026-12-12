import { Outlet } from 'react-router-dom'
import ChatWidget from '../chat/ChatWidget.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'
import ScrollManager from './ScrollManager.jsx'

export default function MainLayout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <ScrollManager />
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
    </>
  )
}
