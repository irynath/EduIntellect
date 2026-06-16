import { useEffect, useState, useMemo } from "react"
import { Link } from "react-router-dom"
import { TrendingUp, Clock, Award, Flame, AlertCircle, ArrowRight, Target } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Progress } from "../components/ui/Progress"
import { UserService, RecommendationService } from "../services/api"
import { useAuth } from "../context/AuthContext"

export default function Dashboard() {
  const { user } = useAuth()
  const [progress, setProgress] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    loadData()
  }, [user])

  const loadData = async () => {
    try {
      setLoading(true)
      const [progressRes, recsRes] = await Promise.all([
        UserService.getProgress(user.id).catch(() => ({ data: null })),
        RecommendationService.getForUser(user.id).catch(() => ({ data: [] })),
      ])
      if (progressRes?.data) setProgress(progressRes.data)
      if (recsRes?.data) setRecommendations(recsRes.data.slice(0, 3))
    } catch (err) { 
      console.error("Dashboard load error:", err) 
    } finally { 
      setLoading(false) 
    }
  }

  const weeklyData = useMemo(() => {
    if (!progress?.recentActivity || progress.recentActivity.length === 0) {
      return [
        { day: "Пн", minutes: 0, score: 0 },
        { day: "Вт", minutes: 0, score: 0 },
        { day: "Ср", minutes: 0, score: 0 },
        { day: "Чт", minutes: 0, score: 0 },
        { day: "Пт", minutes: 0, score: 0 },
        { day: "Сб", minutes: 0, score: 0 },
        { day: "Нд", minutes: 0, score: 0 },
      ]
    }
    
    const days = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"]
    const grouped = {}
    
    progress.recentActivity.forEach(activity => {
      if (!activity.completedAt) return
      const date = new Date(activity.completedAt)
      const dayKey = days[date.getDay()]
      
      if (!grouped[dayKey]) {
        grouped[dayKey] = { day: dayKey, minutes: 0, score: 0, count: 0 }
      }
      grouped[dayKey].minutes += 30
      grouped[dayKey].score += activity.score || 0
      grouped[dayKey].count += 1
    })
    
    return days.map(day => {
      const item = grouped[day] || { day, minutes: 0, score: 0, count: 0 }
      return {
        day: item.day,
        minutes: item.minutes,
        score: item.count > 0 ? Math.round(item.score / item.count) : 0
      }
    })
  }, [progress?.recentActivity])

 
  const radarData = useMemo(() => {
    if (!progress?.subjects || progress.subjects.length === 0) {
      return [
        { subject: "Java", performance: 0 },
        { subject: "Spring", performance: 0 },
        { subject: "SQL", performance: 0 },
        { subject: "HTML", performance: 0 },
        { subject: "CSS", performance: 0 },
        { subject: "JS", performance: 0 },
      ]
    }
    return progress.subjects.slice(0, 6).map(s => ({
      subject: s.name || 'Предмет',
      performance: s.performance || 0
    }))
  }, [progress?.subjects])

  const weakSubjects = useMemo(() => {
    if (!progress?.subjects) return []
    return radarData.filter(s => s.performance > 0 && s.performance < 70)
  }, [radarData, progress?.subjects])

  if (loading) return <div className="flex items-center justify-center min-h-[400px]">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
    <span className="ml-3 text-slate-600">Завантаження...</span>
  </div>

  const stats = {
    totalStudyTime: progress?.totalStudyTime || 0,
    averageScore: progress?.averageScore || 0,
    completedMaterials: progress?.completedMaterials || 0,
    currentStreak: progress?.currentStreak || 0,
  }

  const hasAnyData = stats.totalStudyTime > 0 || stats.completedMaterials > 0 || stats.averageScore > 0


  const formatAverageScore = (score) => {
    if (!score || score === 0) return '0'
    return Number.isInteger(score) ? score.toString() : score.toFixed(1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Привіт, {user?.username || 'Студент'}! 👋</h2>
        <p className="text-slate-600 mt-1">Ось ваш прогрес та рекомендації на сьогодні</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Час навчання</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {stats.totalStudyTime > 0 ? `${Math.floor(stats.totalStudyTime / 60)}г ${stats.totalStudyTime % 60}хв` : '0г 0хв'}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Середній бал</p>
                {/* ✅ ВИПРАВЛЕНО: показуємо числом, як у профілі */}
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {formatAverageScore(stats.averageScore)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Завершено</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">{stats.completedMaterials}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Серія днів</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">{stats.currentStreak > 0 ? `${stats.currentStreak} днів` : '0 днів'}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Активність за тиждень</CardTitle>
          </CardHeader>
          <CardContent>
            {hasAnyData ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e2e8f0", borderRadius: "8px" }} />
                  <Bar dataKey="minutes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-slate-400">
                <p>Немає активності цього тижня</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Успішність по предметах</CardTitle>
          </CardHeader>
          <CardContent>
            {hasAnyData && radarData.some(r => r.performance > 0) ? (
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={12} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#64748b" fontSize={12} />
                  <Radar name="Успішність" dataKey="performance" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-slate-400">
                <p>Немає даних по предметах</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weak Subjects Alert */}
      {weakSubjects.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900">Потрібна увага</h3>
                <p className="text-sm text-orange-700 mt-1">Деякі предмети потребують додаткового часу для покращення результатів</p>
                <div className="mt-3 space-y-2">
                  {weakSubjects.map((subject) => (
                    <div key={subject.subject} className="flex items-center gap-3">
                      <span className="text-sm font-medium text-orange-900 w-32">{subject.subject}</span>
                      <Progress value={subject.performance} className="flex-1 h-2" />
                      <span className="text-sm text-orange-700 w-12 text-right">{subject.performance}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" /> Рекомендації для вас
            </CardTitle>
            <Link to="/recommendations" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Всі рекомендації <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recommendations.length > 0 ? (
              recommendations.map((rec) => (
                <div key={rec.id} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h4 className="font-medium text-slate-900">{rec.material?.title || 'Матеріал'}</h4>
                      <Badge variant={rec.priority === "high" ? "destructive" : rec.priority === "medium" ? "default" : "secondary"}>
                        {rec.priority === "high" ? "Високий пріоритет" : rec.priority === "medium" ? "Середній" : "Низький"}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{rec.reason || ''}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="capitalize">{rec.material?.type || ''}</span>
                      <span>•</span>
                      <span>{rec.material?.duration || 0} хв</span>
                      <span>•</span>
                      <span className="capitalize">{rec.material?.difficulty || ''}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-blue-600">{rec.matchScore != null ? Math.round(rec.matchScore) : 0}%</div>
                    <div className="text-xs text-slate-500">відповідність</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-4">
                {hasAnyData ? "Немає рекомендацій поки що" : "Почніть навчання, щоб отримати персональні рекомендації"}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Progress */}
      {weeklyData.some(d => d.minutes > 0 || d.score > 0) ? (
        <Card>
          <CardHeader>
            <CardTitle>Динаміка за місяцями</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e2e8f0", borderRadius: "8px" }} />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <p className="text-slate-500">Пройдіть тести, щоб побачити динаміку</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}