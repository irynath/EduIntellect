import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lightbulb } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'

export default function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    const result = await register(formData.username, formData.email, formData.password)
    if (result.success) { navigate('/login') }
    else { setError(result.error) }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Lightbulb className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Реєстрація</CardTitle>
          <p className="text-slate-600">Створіть аккаунт в EduIntellect</p>
        </CardHeader>
        <CardContent>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">❌ {error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Логин</label>
              <Input name="username" type="text" required minLength="3" value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <Input name="email" type="email" required value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
              <Input name="password" type="password" required minLength="6" value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '⏳ Реєстрація...' : 'Створити аккаунт'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            Вже є аккаунт?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Увійти</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}