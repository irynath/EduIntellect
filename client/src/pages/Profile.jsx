import { useEffect, useState, useMemo } from "react"
import { User, Calendar, Award, TrendingUp, Clock, Target, BookOpen, Flame } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Progress } from "../components/ui/Progress"
import { Badge } from "../components/ui/Badge"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { UserService } from "../services/api"
import { useAuth } from "../context/AuthContext"


const convertTo12PointScale = (percentage) => {
  if (percentage >= 90) return 12;
  if (percentage >= 85) return 11;
  if (percentage >= 80) return 10;
  if (percentage >= 75) return 9;
  if (percentage >= 70) return 8;
  if (percentage >= 65) return 7;
  if (percentage >= 60) return 6;
  if (percentage >= 50) return 5;
  if (percentage >= 40) return 4;
  if (percentage >= 30) return 3;
  if (percentage >= 20) return 2;
  if (percentage >= 10) return 1;
  return 0;
}

export default function Profile() {
  const { user } = useAuth()
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    loadProgress()
  }, [user])

  const loadProgress = async () => {
    try {
      setLoading(true)
      const res = await UserService.getProgress(user.id)
      setProgress(res.data || null)
    } catch (err) {
      console.error("Load progress error:", err)
      setProgress(null)
    } finally {
      setLoading(false)
    }
  }


  const {
    subjects = [],
    recentActivity = [],
    totalStudyTime = 0,
    averageScore = 0,  
    currentStreak = 0,
    completedMaterials = 0 
  } = progress || {}


  const totalLessonsCompleted = subjects.reduce((acc, s) => acc + (s.completedLessons || 0), 0)
  const totalLessons = subjects.reduce((acc, s) => acc + (s.totalLessons || 0), 0)
  const completionRate = totalLessons > 0 ? Math.round((totalLessonsCompleted / totalLessons) * 100) : 0
  const perfectScores = recentActivity.filter(q => q.totalQuestions > 0 && q.score === 12).length  


  const monthlyData = useMemo(() => {
    if (!recentActivity || recentActivity.length === 0) return []
    const grouped = recentActivity.reduce((acc, activity) => {
      if (!activity.completedAt) return acc
      const date = new Date(activity.completedAt)
      const monthKey = date.toLocaleString('uk-UA', { month: 'short' })
      if (!acc[monthKey]) {
        acc[monthKey] = { month: monthKey, score: 0, time: 0, count: 0 }
      }
     
      acc[monthKey].score += activity.score || 0
      acc[monthKey].time += 30
      acc[monthKey].count += 1
      return acc
    }, {})
    return Object.values(grouped).map(item => ({
      ...item,
      score: item.count > 0 ? Math.round(item.score / item.count) : 0
    }))
  }, [recentActivity])

 
  const achievements = [
    { id: 1, name: "Початок подорожі", description: "Завершено перший урок", icon: "🎯", earned: completedMaterials >= 1 },
    { id: 2, name: "Серія тижня", description: "7 днів поспіль", icon: "🔥", earned: currentStreak >= 7 },
    { id: 3, name: "Відмінник", description: "10 ідеальних результатів (12 балів)", icon: "⭐", earned: perfectScores >= 10 },
    { id: 4, name: "Марафонець", description: "100 годин навчання", icon: "🏃", earned: totalStudyTime >= 6000 },
    { id: 5, name: "Ерудит", description: "Вивчено 5+ предметів", icon: "📚", earned: subjects.length >= 5 },
    { id: 6, name: "Цілеспрямований", description: "50+ завершених матеріалів", icon: "🎓", earned: completedMaterials >= 50 },
  ]

  const earnedAchievements = achievements.filter(a => a.earned)

 
  if (loading) return <div className="text-center py-20">🔄 Завантаження...</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Мій профіль</h2>
        <p className="text-slate-600 mt-1">Відстежуйте свій прогрес та досягнення</p>
      </div>

      {/* User Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-slate-900 mb-1">{user?.username || 'Студент'}</h3>
              <p className="text-slate-600 mb-3">Активний користувач</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />Серія: {currentStreak} днів
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Award className="w-3 h-3" />{earnedAchievements.length} досягнень
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />{subjects.length} предметів
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Час навчання */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-slate-600">Загальний час</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {totalStudyTime > 0 ? `${Math.floor(totalStudyTime / 60)}г ${totalStudyTime % 60}хв` : '0г 0хв'}
            </p>
          </CardContent>
        </Card>

        {/* Середній бал (12-бальна шкала) */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-success" />
              </div>
            </div>
            <p className="text-sm text-slate-600">Середній бал</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {averageScore > 0 ? `${averageScore}/12` : '0/12'}
            </p>
          </CardContent>
        </Card>

        {/* Завершено матеріалів */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p className="text-sm text-slate-600">Завершено матеріалів</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {completedMaterials}
            </p>
          </CardContent>
        </Card>

        {/* Поточна серія */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-sm text-slate-600">Поточна серія</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {currentStreak > 0 ? `${currentStreak} днів` : '0 днів'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader><CardTitle>Загальний прогрес навчання</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600">Завершення курсів</span>
                <span className="text-sm font-semibold text-slate-900">{completionRate}%</span>
              </div>
              <Progress value={completionRate} className="h-3" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-semibold text-slate-900">{perfectScores}</p>
                <p className="text-sm text-slate-600 mt-1">Ідеальних результатів (12 балів)</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-semibold text-slate-900">{completedMaterials}</p>
                <p className="text-sm text-slate-600 mt-1">Завершених матеріалів</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-semibold text-slate-900">{recentActivity.length}</p>
                <p className="text-sm text-slate-600 mt-1">Пройдених тестів</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Progress Chart (12-point scale) */}
      {monthlyData.length > 0 ? (
        <Card>
          <CardHeader><CardTitle>Динаміка за місяцями (12-бальна шкала)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                {/* ✅ YAxis від 0 до 12 */}
                <YAxis yAxisId="left" stroke="#64748b" fontSize={12} domain={[0, 12]} ticks={[0, 4, 8, 12]} />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "white", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  formatter={(value) => [`${value}/12`, 'Бал']}
                />
                <Line 
                  yAxisId="left" 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  name="Бал" 
                  dot={{ fill: "#10b981", r: 4 }} 
                />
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

      {/* Achievements */}
      <Card>
        <CardHeader><CardTitle>Досягнення ({earnedAchievements.length}/{achievements.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <div 
                key={achievement.id} 
                className={`p-4 rounded-lg border-2 ${
                  achievement.earned 
                    ? "border-primary-200 bg-primary-50" 
                    : "border-slate-200 bg-slate-50 opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 mb-1">{achievement.name}</h4>
                    <p className="text-sm text-slate-600">{achievement.description}</p>
                    {achievement.earned && <Badge variant="secondary" className="mt-2">Отримано</Badge>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader><CardTitle>Остання активність</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.slice(0, 5).map((activity) => {
             
              const subjectName = activity.subjectName ||
                (activity.subjectId ? subjects.find(s => s.id === activity.subjectId)?.name : null) ||
                "Невідомий предмет"
              
             
              const scoreDisplay = activity.score !== undefined ? activity.score : 0
              
              return (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{subjectName}</p>
                    <p className="text-sm text-slate-600">
                      {activity.completedAt
                        ? new Date(activity.completedAt).toLocaleDateString("uk-UA", { 
                            day: "numeric", 
                            month: "long", 
                            year: "numeric" 
                          })
                        : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    {/* ✅ Показуємо бал в 12-бальній системі */}
                    <p className="font-semibold text-slate-900">{scoreDisplay}/12</p>
                    <p className={`text-sm ${
                      scoreDisplay >= 10 ? "text-success" :
                      scoreDisplay >= 8 ? "text-warning" : "text-danger"
                    }`}>
                      {scoreDisplay >= 10 ? "Відмінно" : scoreDisplay >= 8 ? "Добре" : "Задовільно"}
                    </p>
                  </div>
                </div>
              )
            })}
            {recentActivity.length === 0 && (
              <p className="text-center text-slate-500 py-4">Немає останньої активності</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}