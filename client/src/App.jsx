import { Route, Routes, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import TeamPage from './pages/TeamPage.jsx'
import CareersPage from './pages/CareersPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import ClientsPage from './pages/ClientsPage.jsx'
import CaseStudiesPage from './pages/CaseStudiesPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import ProductsPage from './pages/ProductsPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import BlogPage from './pages/BlogPage.jsx'
import BlogPostPage from './pages/BlogPostPage.jsx'
import ResourcesPage from './pages/ResourcesPage.jsx'
import ClientSupportPage from './pages/ClientSupportPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import RequireAuth, { GuestOnly } from './components/auth/RequireAuth.jsx'
import ServicePage from './pages/ServicePage.jsx'
import ComingSoonPage from './pages/ComingSoonPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import { navPaths } from './data/navData.js'
import { caseStudies } from './data/pagesData.js'
import { products } from './data/productsData.js'
import { serviceCatalog } from './data/serviceCatalog.js'

// Pages that are fully built. Every other nav / case-study path falls back to a placeholder.
const builtPages = {
  '/about-us/': AboutPage,
  '/team/': TeamPage,
  '/careers/': CareersPage,
  '/our-history/': HistoryPage,
  '/our-clients/': ClientsPage,
  '/case-studies/': CaseStudiesPage,
  '/services/': ServicesPage,
  '/products/': ProductsPage,
  '/blog/': BlogPage,
  '/resources/': ResourcesPage,
  '/client-support/': ClientSupportPage,
}

const servicePaths = new Set([...serviceCatalog.map((s) => s.href), ...products.map((p) => p.path)])

const placeholders = [
  ...navPaths.filter(({ path }) => !builtPages[path] && !servicePaths.has(path)),
  ...caseStudies.map(({ href, title }) => ({ path: href, title })),
]

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        {Object.entries(builtPages).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
        {serviceCatalog.map((s) => <Route key={s.href} path={s.href} element={<ServicePage slug={s.slug} />} />)}
        {products.map((p) => <Route key={p.path} path={p.path} element={<ProductPage slug={p.slug} />} />)}
        <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<GuestOnly><VerifyEmailPage /></GuestOnly>} />
        <Route path="/reset-password" element={<Navigate to="/forgot-password" replace />} />
        <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
        <Route path="/tech-news/:slug/" element={<BlogPostPage />} />
        {placeholders.map(({ path, title }) => <Route key={path} path={path} element={<ComingSoonPage title={title} />} />)}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
