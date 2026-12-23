import { Route, Routes } from 'react-router-dom'
import {ComingSoonPage, MaintenancePage, NotFoundPage, ServerErrorPage, UnauthorizedPage,
} from '@/modules/auth'

const App = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <main className="min-h-screen flex items-center justify-center bg-light-500">
            <p className="text-large text-grey-900">
              MD Genuine POS for Pages
            </p>
          </main>
        }
      />
      <Route path="/500" element={<ServerErrorPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/coming-soon" element={<ComingSoonPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
