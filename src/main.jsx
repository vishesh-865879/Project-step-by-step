import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import { AuthProvider } from './auth/AuthContext.jsx'
import Protected from './auth/Protected.jsx'
import { initAnalytics } from './lib/analytics.js'
import './index.css'

// Everything except the landing page is lazy-loaded to keep the first visit fast.
const Resources = lazy(() => import('./pages/Resources.jsx'))
const Post = lazy(() => import('./pages/Post.jsx'))
const Events = lazy(() => import('./pages/Events.jsx'))
const Event = lazy(() => import('./pages/Event.jsx'))
const Login = lazy(() => import('./admin/Login.jsx'))
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'))
const Overview = lazy(() => import('./admin/Overview.jsx'))
const Submissions = lazy(() => import('./admin/Submissions.jsx'))
const FormsAdmin = lazy(() => import('./admin/FormsAdmin.jsx'))
const Posts = lazy(() => import('./admin/Posts.jsx'))
const AdminEvents = lazy(() => import('./admin/Events.jsx'))
const Media = lazy(() => import('./admin/Media.jsx'))
const ADMIN = ['admin']

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="min-h-screen grid place-items-center text-muted">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:slug" element={<Post />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:slug" element={<Event />} />
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<Protected><AdminLayout /></Protected>}>
              <Route index element={<Overview />} />
              <Route path="volunteers" element={<Protected roles={ADMIN}><Submissions key="v" kind="volunteer" /></Protected>} />
              <Route path="donations" element={<Protected roles={ADMIN}><Submissions key="d" kind="donation" /></Protected>} />
              <Route path="forms" element={<Protected roles={ADMIN}><FormsAdmin /></Protected>} />
              <Route path="posts" element={<Posts />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="media" element={<Media />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)

initAnalytics()
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'))
}
