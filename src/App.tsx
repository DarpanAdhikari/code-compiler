import { Navigate, Route, Routes } from 'react-router-dom'
import { AppPage } from './pages/AppPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppPage />} />
      <Route path="/app" element={<AppPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
