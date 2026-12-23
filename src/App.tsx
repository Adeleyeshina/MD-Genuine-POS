import { Route, Routes } from 'react-router-dom'
import { NotFoundPage, UnauthorizedPage } from '@/modules/auth'

const App = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <main className="min-h-screen flex items-center justify-center bg-light-500">
            <p className="text-large text-grey-900">
              MD Genuine POS Pages
            </p>
          </main>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
