import { useState, useEffect } from "react"
import { Calculator, Code, Atom, Languages, BookOpen, TrendingUp, Clock, Award, PlusCircle, CheckCircle } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Progress } from "../components/ui/Progress"
import { Button } from "../components/ui/Button"
import { SubjectService } from "../services/api"
import { useAuth } from "../context/AuthContext"

const iconMap = {
  Calculator, Code, Atom, Languages, BookOpen
}

export default function Subjects() {
  const { user } = useAuth()
  const [allSubjects, setAllSubjects] = useState([])
  const [mySubjects, setMySubjects] = useState([])
  const [activeTab, setActiveTab] = useState('my') 
  const [loading, setLoading] = useState(true)

  useEffect(() => { 
    if (!user?.id) return
    loadSubjects() 
  }, [user])

  const loadSubjects = async () => {
    try {
      setLoading(true)
     
      const allRes = await SubjectService.getAll()
      setAllSubjects(allRes.data || [])
      

      const myRes = await SubjectService.getUserSubjects(user.id)
      const myData = myRes.data || []
      const normalized = myData.map(item => {
        const subject = item.subject || {}
        return {
          id: item.id,
          subjectId: subject.id || item.id,
          name: item.subjectName || subject.name || 'Невідомий предмет',
          category: item.subjectCategory || subject.category || 'Інше',
          icon: item.subjectIcon || subject.icon || 'BookOpen',
          performance: item.subjectPerformance || subject.performance || item.performance || 0,
          completedLessons: item.subjectCompletedLessons || subject.completedLessons || 0,
          totalLessons: item.subjectTotalLessons || subject.totalLessons || 0,
          averageScore: item.subjectAverageScore || subject.averageScore || item.averageScore || 0,
          timeSpent: item.subjectTimeSpent || subject.timeSpent || item.timeSpent || 0,
          difficulty: item.subjectDifficulty || subject.difficulty || 'beginner',
          lastStudied: item.enrolledAt,
          enrolled: true
        }
      })
      setMySubjects(normalized)
    } catch (err) { 
      console.error("Load subjects error:", err) 
    } finally { 
      setLoading(false) 
    }
  }

  const handleEnroll = async (subjectId) => {
    try {
      await SubjectService.enroll(user.id, subjectId)
    
      await loadSubjects()
      alert('✅ Предмет додано до "Мої предмети"!')
    } catch (err) {
      console.error("Enroll error:", err)
      alert('❌ Помилка: ' + (err.response?.data || 'Не вдалося додати предмет'))
    }
  }

  const getPerformanceColor = (performance) => {
    if (!performance) return "text-slate-400"
    if (performance >= 80) return "text-green-600"
    if (performance >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getPerformanceLabel = (performance) => {
    if (!performance) return "Немає даних"
    if (performance >= 80) return "Відмінно"
    if (performance >= 60) return "Добре"
    return "Потребує уваги"
  }

  const getDifficultyLabel = (difficulty) => {
    const labels = {
      beginner: "Поч.",
      intermediate: "Серед.",
      advanced: "Проф."
    }
    return labels[difficulty] || "Серед."
  }

  if (loading) return <div className="text-center py-20">🔄 Завантаження...</div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Предмети</h2>
        <p className="text-slate-600 mt-1">Обирайте предмети та відстежуйте прогрес</p>
      </div>

      {/* ✅ Вкладки: Мої предмети / Всі предмети */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'my' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          📚 Мої предмети ({mySubjects.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'all' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          🌐 Всі предмети ({allSubjects.length})
        </button>
      </div>

      {/* ✅ ВСІ ПРЕДМЕТИ (КАТАЛОГ) */}
      {activeTab === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allSubjects.map((subject) => {
            const Icon = iconMap[subject.icon] || BookOpen
            const isEnrolled = mySubjects.some(ms => ms.subjectId === subject.id || ms.name === subject.name)
            
            return (
              <Card key={subject.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3 mb-6">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 text-lg">{subject.name}</h3>
                      <p className="text-sm text-slate-500">{subject.category}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                      {getDifficultyLabel(subject.difficulty)}
                    </span>
                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                      {subject.totalLessons || 10} уроків
                    </span>
                  </div>

                  {isEnrolled ? (
                    <Button disabled className="w-full bg-green-600 hover:bg-green-700">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Додано
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => handleEnroll(subject.id)} 
                      className="w-full"
                    >
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Додати до моїх предметів
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
          
          {allSubjects.length === 0 && (
            <div className="col-span-full text-center py-20">
              <p className="text-slate-500 text-lg">Каталог предметів порожній</p>
              <p className="text-slate-400 text-sm mt-2">Додайте предмети через адмін-панель</p>
            </div>
          )}
        </div>
      )}

      {/* ✅ МОЇ ПРЕДМЕТИ (ЕНРОЛМЕНТ) */}
      {activeTab === 'my' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mySubjects.map((subject) => {
            const Icon = iconMap[subject.icon] || BookOpen
            const completionRate = subject.totalLessons > 0 ? Math.round((subject.completedLessons / subject.totalLessons) * 100) : 0
            
            return (
              <Card key={subject.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3 mb-6">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 text-lg">{subject.name}</h3>
                      <p className="text-sm text-slate-500">{subject.category}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">Успішність</span>
                      <span className={`text-sm font-semibold ${getPerformanceColor(subject.performance)}`}>
                        {subject.performance || 0}%
                      </span>
                    </div>
                    <Progress value={subject.performance || 0} className="h-2" />
                    <p className="text-xs text-slate-500 mt-1">{getPerformanceLabel(subject.performance)}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">Прогрес уроків</span>
                      <span className="text-sm font-semibold text-slate-900">
                        {subject.completedLessons || 0}/{subject.totalLessons || 0}
                      </span>
                    </div>
                    <Progress value={completionRate} className="h-2" />
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="text-center">
                      <Award className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                      <p className="text-sm font-semibold text-slate-900">{subject.averageScore || 0}%</p>
                      <p className="text-xs text-slate-500">Середній бал</p>
                    </div>
                    <div className="text-center">
                      <Clock className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                      <p className="text-sm font-semibold text-slate-900">
                        {subject.timeSpent ? Math.floor(subject.timeSpent / 60) : 0}г
                      </p>
                      <p className="text-xs text-slate-500">Час</p>
                    </div>
                    <div className="text-center">
                      <TrendingUp className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                      <p className="text-sm font-semibold text-slate-900">{getDifficultyLabel(subject.difficulty)}</p>
                      <p className="text-xs text-slate-500">Рівень</p>
                    </div>
                  </div>

                  {subject.lastStudied && (
                    <p className="text-xs text-slate-500 mb-4">
                      Останнє навчання: {new Date(subject.lastStudied).toLocaleDateString("uk-UA", { day: "numeric", month: "long" })}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
          
          {mySubjects.length === 0 && (
            <div className="col-span-full text-center py-20">
              <p className="text-slate-500 text-lg">Ви ще не обрали жодного предмета</p>
              <p className="text-slate-400 text-sm mt-2">
                Перейдіть у вкладку "Всі предмети" та додайте предмети
              </p>
              <Button 
                onClick={() => setActiveTab('all')} 
                className="mt-4"
              >
                Перейти до каталогу
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}