import { Outlet, Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, BookOpen, Lightbulb, Library, User, LogOut, Menu, X, Settings } from "lucide-react"
import { useState } from "react"
import { useAuth } from "../../context/AuthContext"


export function RootLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { path: "/dashboard", label: "Панель", icon: LayoutDashboard },
    { path: "/subjects", label: "Предмети", icon: BookOpen },
    { path: "/recommendations", label: "Рекомендації", icon: Lightbulb },
    { path: "/materials", label: "Матеріали", icon: Library },
    { path: "/profile", label: "Профіль", icon: User },
  ]

  const handleLogout = () => { logout(); navigate("/login") }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-semibold text-slate-900">EduIntellect</h1>
                <p className="text-xs text-slate-500">Інтелектуальна система навчання</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <Link key={item.path} to={item.path}
                    className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${
                      isActive ? "bg-primary-50 text-primary-700 font-medium" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
              {user?.role === 'ADMIN' && (
                <Link to="/admin"
                  className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${
                    location.pathname === '/admin' ? "bg-primary-50 text-primary-700 font-medium" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}>
                  <Settings className="w-4 h-4" />
                  Адмін-панель
                </Link>
              )}
            </nav>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-medium text-sm">
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm text-slate-600">{user?.username}</span>
              </div>
              <button onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-red-50">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Вийти</span>
              </button>
              <button className="md:hidden p-2 text-slate-600 hover:text-slate-900"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? "bg-primary-50 text-primary-700 font-medium" : "text-slate-600 hover:bg-slate-50"
                    }`}>
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                )
              })}
              {user?.role === 'ADMIN' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50">
                  <Settings className="w-5 h-5" />
                  Адмін-панель
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}