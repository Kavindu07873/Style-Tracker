import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import StyleForm from './components/StyleForm.jsx'
import StyleList from './components/StyleList.jsx'
import Login from './pages/Login.jsx'
import { downloadStylesExcel, importStylesFromExcelFile } from './utils/excel.js'
import { db, storage } from './firebase.js'
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query as fsQuery,
  serverTimestamp,
  setDoc,
  deleteDoc,
} from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage'

const AUTH_KEY = 'style-tracker:isLoggedIn'

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileInputRef = useRef(null)

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem(AUTH_KEY) === 'true'
  )

  const [styles, setStyles] = useState([])
  const [query, setQuery] = useState('')
  const [filterField, setFilterField] = useState('all') // all | styleName | styleNumber | brandName
  const [brandFilter, setBrandFilter] = useState('all')

  const [isLoadingStyles, setIsLoadingStyles] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      setStyles([])
      setIsLoadingStyles(false)
      return
    }

    setIsLoadingStyles(true)
    setErrorMessage('')

    const q = fsQuery(collection(db, 'styles'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setStyles(list)
        setIsLoadingStyles(false)
      },
      () => {
        setErrorMessage('Failed to load styles from Firestore.')
        setIsLoadingStyles(false)
      }
    )

    return () => unsub()
  }, [isLoggedIn])

  const brands = useMemo(() => {
    const set = new Set()
    for (const s of styles) {
      if (s?.brandName) set.add(s.brandName)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [styles])

  const filteredStyles = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchesQuery = (s) => {
      if (!q) return true
      const styleName = String(s.styleName ?? '').toLowerCase()
      const styleNumber = String(s.styleNumber ?? '').toLowerCase()
      const brandName = String(s.brandName ?? '').toLowerCase()

      if (filterField === 'styleName') return styleName.includes(q)
      if (filterField === 'styleNumber') return styleNumber.includes(q)
      if (filterField === 'brandName') return brandName.includes(q)
      return (
        styleName.includes(q) ||
        styleNumber.includes(q) ||
        brandName.includes(q)
      )
    }

    const matchesBrand = (s) => {
      if (brandFilter === 'all') return true
      return s.brandName === brandFilter
    }

    return styles.filter((s) => matchesBrand(s) && matchesQuery(s))
  }, [styles, query, filterField, brandFilter])

  const handleAdd = async ({ styleName, styleNumber, brandName, imageFile }) => {
    setIsWorking(true)
    setErrorMessage('')
    try {
      const docRef = doc(collection(db, 'styles'))
      const id = docRef.id

      const path = `styles/${id}/${imageFile.name || 'image'}`
      const imgRef = storageRef(storage, path)
      await uploadBytes(imgRef, imageFile)
      const imageUrl = await getDownloadURL(imgRef)

      await setDoc(docRef, {
        styleName,
        styleNumber,
        brandName,
        imageUrl,
        createdAt: serverTimestamp(),
      })
    } catch {
      setErrorMessage('Failed to add style. Please try again.')
      throw new Error('add_failed')
    } finally {
      setIsWorking(false)
    }
  }

  const handleDelete = async (style) => {
    setIsWorking(true)
    setErrorMessage('')
    try {
      await deleteDoc(doc(db, 'styles', style.id))
      if (style.imageUrl) {
        const imgRef = storageRef(storage, style.imageUrl)
        await deleteObject(imgRef)
      }
    } catch {
      setErrorMessage('Failed to delete style. Please try again.')
    } finally {
      setIsWorking(false)
    }
  }

  const logout = () => {
    localStorage.setItem(AUTH_KEY, 'false')
    setIsLoggedIn(false)
    navigate('/login', { replace: true })
  }

  const requireAuth = (element) => {
    if (isLoggedIn) return element
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const handleExport = () => {
    downloadStylesExcel(styles)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportFile = async (file) => {
    if (!file) return
    try {
      const imported = await importStylesFromExcelFile(file)
      if (!imported.length) {
        window.alert('No valid rows found in this Excel file.')
        return
      }

      setIsWorking(true)
      for (const row of imported) {
        const docRef = doc(collection(db, 'styles'))
        await setDoc(docRef, {
          styleName: row.styleName,
          styleNumber: row.styleNumber,
          brandName: row.brandName,
          imageUrl: '',
          createdAt: serverTimestamp(),
        })
      }
      window.alert(`Imported ${imported.length} styles (images are not included).`)
    } catch {
      window.alert('Could not import this Excel file.')
    } finally {
      setIsWorking(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const Shell = ({ children }) => (
    <div className="min-h-full">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Style Tracker
              </h1>
              <p className="text-sm text-slate-600">
                Add styles, search, and import/export Excel.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-600">
                Total:{' '}
                <span className="font-medium text-slate-900">{styles.length}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6 lg:self-start">
            <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Menu
            </p>
            <nav className="mt-2 space-y-1">
              <Link
                to="/add"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Add Style
              </Link>
              <Link
                to="/styles"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Show All Styles
              </Link>
            </nav>

            {/* <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Excel
              </p>

              <div className="mt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Download Excel
                </button>
                <button
                  type="button"
                  onClick={handleImportClick}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Import Excel
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={(e) => handleImportFile(e.target.files?.[0])}
                />
                <p className="px-2 text-xs text-slate-500">
                  Excel columns: Style Name, Style Number, Brand Name.
                </p>
              </div>
            </div> */}
          </aside>

          <section>{children}</section>
        </div>
      </main>
    </div>
  )

  const AddPage = () => (
    <Shell>
      <div className="max-w-xl">
        {errorMessage ? (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        ) : null}
        <StyleForm onAdd={handleAdd} />
        {isWorking ? (
          <p className="mt-3 text-sm text-slate-600">Working...</p>
        ) : null}
      </div>
    </Shell>
  )

  const StylesPage = () => (
    <Shell>
      <div className="space-y-4">
        {errorMessage ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        ) : null}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Search
              </label>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search styles..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Search in
              </label>
              <select
                value={filterField}
                onChange={(e) => setFilterField(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              >
                <option value="all">All fields</option>
                <option value="styleName">Style Name</option>
                <option value="styleNumber">Style Number</option>
                <option value="brandName">Brand Name</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Brand filter
            </label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            >
              <option value="all">All brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoadingStyles ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Loading styles...
          </div>
        ) : (
          <StyleList styles={filteredStyles} onDelete={handleDelete} />
        )}
      </div>
    </Shell>
  )

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={isLoggedIn ? '/styles' : '/login'} replace />}
      />
      <Route
        path="/login"
        element={
          <Login
            onLoggedIn={() => {
              setIsLoggedIn(true)
              navigate('/styles', { replace: true })
            }}
          />
        }
      />

      <Route path="/add" element={requireAuth(<AddPage />)} />
      <Route path="/styles" element={requireAuth(<StylesPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
