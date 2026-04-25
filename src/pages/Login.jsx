import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const AUTH_KEY = 'style-tracker:isLoggedIn'

export default function Login({ onLoggedIn }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')


  useEffect(() => {
    const isLoggedIn = localStorage.getItem(AUTH_KEY) === 'true'
    if (isLoggedIn) navigate('/styles', { replace: true })
  }, [navigate])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (username === 'Admin' && password === '1234') {
      localStorage.setItem(AUTH_KEY, 'true')
      onLoggedIn?.()
      if (!onLoggedIn) {
        const to = location.state?.from?.pathname || '/styles'
        navigate(to, { replace: true })
      }
      return
    }

    setError('Invalid username or password.')
  }

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Style Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">Login to continue.</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                placeholder="Admin"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                placeholder="1234"
                autoComplete="current-password"
              />
            </div>

            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Login
            </button>

            <p className="text-xs text-slate-500">
              Demo credentials: <span className="font-medium">Admin</span> /{' '}
              <span className="font-medium">1234</span>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

