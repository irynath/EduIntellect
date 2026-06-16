import { useMemo, useState, useEffect } from "react"
import { Sparkles, TrendingUp, AlertTriangle, Clock, Target, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/Select"
import { RecommendationService } from "../services/api"
import { useAuth } from "../context/AuthContext"

export default function Recommendations() {
  const { user } = useAuth()
  const [allRecommendations, setAllRecommendations] = useState([])
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => { if (!user?.id) return; loadRecommendations() }, [user])

  const loadRecommendations = async () => {
    try {
      setLoading(true)
      const res = await RecommendationService.getForUser(user.id)
      setAllRecommendations(res.data || [])
    } catch (err) { console.error("Load recommendations error:", err) }
    finally { setLoading(false) }
  }

  const filteredRecommendations = allRecommendations.filter((rec) => {
    if (priorityFilter !== "all" && rec.priority !== priorityFilter) return false
    if (typeFilter !== "all" && rec.material?.type !== typeFilter) return false
    return true
  })

  const highPriority = allRecommendations.filter(r => r.priority === "high")
  const mediumPriority = allRecommendations.filter(r => r.priority === "medium")
  const lowPriority = allRecommendations.filter(r => r.priority === "low")

  const getMaterialTypeIcon = (type) => {
  
    const icons = { video: "🎥", article: "📄", exercise: "💪", book: "📚" }
    return icons[type] || "📄"
  }
  
  const getPriorityBadge = (priority) => {
    const config = {
      high: { variant: "destructive", label: "Високий", icon: AlertTriangle },
      medium: { variant: "default", label: "Середній", icon: TrendingUp },
      low: { variant: "secondary", label: "Низький", icon: Target },
    }
    return config[priority] || config.low
  }

  const RecommendationCard = ({ rec }) => {
    const priorityConfig = getPriorityBadge(rec.priority)
    const PriorityIcon = priorityConfig.icon
    

    const material = rec.material || {}
    const title = material.title || 'Матеріал'
    const description = material.description || ''
    const duration = material.duration || 30
    const difficulty = material.difficulty || 'beginner'
    const type = material.type || 'article'
    const tags = material.tags || []
    
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl">{getMaterialTypeIcon(type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-semibold text-slate-900 text-lg">{title}</h3>
                <Badge variant={priorityConfig.variant} className="flex-shrink-0">
                  <PriorityIcon className="w-3 h-3 mr-1" />{priorityConfig.label}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 mb-3">{description}</p>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-3">
                <p className="text-sm text-blue-900">
                  <span className="font-medium">Чому рекомендовано:</span> {rec.reason || 'На основі вашої успішності'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />{duration} хв
                </span>
                <span>•</span>
                <span className="capitalize">{getDifficultyLabel(difficulty)}</span>
                <span>•</span>
                <Badge variant="outline" className="text-xs">{getTypeLabel(type)}</Badge>
                <span>•</span>
                <span className="font-medium text-primary-600">
                  {rec.matchScore != null ? Math.round(rec.matchScore) : 0}% відповідність
                </span>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {tags.slice(0, 3).map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  const getDifficultyLabel = (difficulty) => {
    const labels = { 
      beginner: "Початковий", 
      intermediate: "Середній", 
      advanced: "Просунутий" 
    }
    return labels[difficulty] || difficulty
  }
  
  const getTypeLabel = (type) => {
    const labels = {
      video: 'Відео',
      article: 'Стаття',
      book: 'Книга',
      exercise: 'Вправи'
    }
    return labels[type] || type
  }

  if (loading) return <div className="text-center py-20">🔄 Завантаження рекомендацій...</div>

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-6 h-6 text-primary-600" />
          <h2 className="text-2xl font-semibold text-slate-900">Персональні рекомендації</h2>
        </div>
        <p className="text-slate-600">
          {allRecommendations.length > 0 
            ? "Інтелектуальна система підібрала для вас найкращі матеріали на основі вашої успішності"
            : "Почніть навчання, щоб отримати персональні рекомендації"}
        </p>
      </div>

      {allRecommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Високий пріоритет</p>
                  <p className="text-2xl font-semibold text-red-600 mt-1">{highPriority.length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Середній пріоритет</p>
                  <p className="text-2xl font-semibold text-primary-600 mt-1">{mediumPriority.length}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-primary-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Низький пріоритет</p>
                  <p className="text-2xl font-semibold text-slate-600 mt-1">{lowPriority.length}</p>
                </div>
                <Target className="w-8 h-8 text-slate-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {allRecommendations.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-medium text-slate-700">Фільтри:</span>
              </div>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Пріоритет" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Всі пріоритети</SelectItem>
                  <SelectItem value="high">Високий</SelectItem>
                  <SelectItem value="medium">Середній</SelectItem>
                  <SelectItem value="low">Низький</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Тип матеріалу" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Всі типи</SelectItem>
                  <SelectItem value="video">Відео</SelectItem>
                  <SelectItem value="article">Стаття</SelectItem>
                  {/* ✅ Прибрали: <SelectItem value="quiz">Тест</SelectItem> */}
                  <SelectItem value="book">Книга</SelectItem>
                  <SelectItem value="exercise">Вправи</SelectItem>
                </SelectContent>
              </Select>
              {(priorityFilter !== "all" || typeFilter !== "all") && (
                <button 
                  onClick={() => { setPriorityFilter("all"); setTypeFilter("all") }} 
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Скинути фільтри
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {allRecommendations.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <p className="text-slate-500 text-lg">Немає рекомендацій поки що</p>
              <p className="text-slate-400 text-sm mt-2">
                Оберіть предмети та пройдіть тести, щоб система могла підібрати матеріали для вас
              </p>
            </CardContent>
          </Card>
        ) : filteredRecommendations.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <p className="text-slate-500">Немає рекомендацій за обраними фільтрами</p>
            </CardContent>
          </Card>
        ) : (
          filteredRecommendations.map((rec) => (
            <RecommendationCard key={rec.id} rec={rec} />
          ))
        )}
      </div>

      {allRecommendations.length > 0 && (
        <Card className="bg-gradient-to-br from-primary-50 to-purple-50 border-primary-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Як працює система рекомендацій?</h3>
                <ul className="text-sm text-slate-700 space-y-1">
                  <li>• Аналізує вашу успішність по кожному предмету та виявляє слабкі місця</li>
                  <li>• Враховує результати останніх тестів та вправ</li>
                  <li>• Підбирає матеріали відповідного рівня складності для максимальної ефективності</li>
                  <li>• Рекомендує матеріали для предметів, які давно не вивчалися</li>
                  <li>• Пропонує складніші матеріали для предметів з високою успішністю</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}