import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import LoadingScreen from './components/LoadingScreen'
import Navigation from './components/Navigation'
import RequireAuth from './components/RequireAuth'
import { useAutoSignOut } from './auth/useAutoSignOut'
import AddPerson from './pages/AddPerson'
import Home from './pages/home'
import Login from './pages/Login'

function App() {
  useAutoSignOut()

  return (
    <div className='App'>
      <LoadingScreen />
      <Routes>
        <Route path='/' element={<Navigation />}>
          <Route path='/login' element={<Login mode='login' />} />
          <Route path='/register' element={<Login mode='register' />} />
          <Route index element={<Navigate to='/home' replace />} />
          <Route path='/home' element={<RequireAuth><Home /></RequireAuth>} />
          <Route
            path='/add-new-person'
            element={<RequireAuth><AddPerson /></RequireAuth>}
          />
        </Route>
      </Routes>
    </div>
  )
}

export default App
