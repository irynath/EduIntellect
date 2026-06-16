import { useState, useEffect } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { PlayCircle, FileText, CheckCircle, ExternalLink, Award, BookOpen, Dumbbell } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"
import { MaterialService, TestService } from "../services/api"
import { useAuth } from "../context/AuthContext"

export default function Materials() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const subjectFilter = searchParams.get('subject')
  
  const [materials, setMaterials] = useState([])
  const [tests, setTests] = useState({})
  const [viewedMaterials, setViewedMaterials] = useState({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [subjectFilterValue, setSubjectFilterValue] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => { 
    loadMaterials()
  }, [])

  useEffect(() => {
    if (materials.length > 0) {
      loadTests()
    }
  }, [materials])

  const loadMaterials = async () => {
    try {
      setLoading(true)
      const res = await MaterialService.getAll()
      setMaterials(res.data || [])
    } catch (err) { 
      console.error("Load materials error:", err) 
    } finally { 
      setLoading(false) 
    }
  }

  const loadTests = async () => {
    try {
      const testsMap = {}
      for (const material of materials) {
        const res = await TestService.getByMaterial(material.id)
        testsMap[material.id] = res.data || []
      }
      setTests(testsMap)
    } catch (err) {
      console.error("Load tests error:", err)
    }
  }

  const handleViewMaterial = (url) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  const handleMarkViewed = async (materialId) => {
    try {
      await MaterialService.markViewed(materialId, user.id)
      setViewedMaterials(prev => ({ ...prev, [materialId]: true }))
    } catch (error) {
      console.error('Error marking viewed:', error)
    }
  }

  const handleTakeTest = (material) => {
    const materialTests = tests[material.id] || []
    if (materialTests.length > 0) {
      navigate(`/test/${materialTests[0].id}?materialId=${material.id}`)
    }
  }

  const getMaterialIcon = (type) => {
    const icons = {
      video: '🎥',
      article: '📄',
      book: '📖',
      exercise: '💪'
    }
    return icons[type] || '📄'
  }

 const getDifficultyColor = (difficulty) => {
  const colors = {
    beginner: "badge-beginner",    
    intermediate: "badge-intermediate", 
    advanced: "badge-advanced"       
  }
  return colors[difficulty] || colors.beginner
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

  const getFilteredMaterials = () => {
    let filtered = materials
    
    if (subjectFilterValue !== 'all') {
      filtered = filtered.filter(m => m.subject === subjectFilterValue)
    }
    
    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(m => m.difficulty === difficultyFilter)
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(m => m.type === typeFilter)
    }
    
    if (activeTab === 'incomplete') {
      filtered = filtered.filter(m => !m.isCompleted)
    } else if (activeTab === 'completed') {
      filtered = filtered.filter(m => m.isCompleted)
    }
    
    return filtered
  }

  const filteredMaterials = getFilteredMaterials()
  const uniqueSubjects = [...new Set(materials.map(m => m.subject))]

  if (loading) return <div className="text-center py-20">Завантаження...</div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Бібліотека матеріалів</h2>
        <p className="text-slate-600 mt-1">
          {subjectFilter 
            ? `Матеріали з предмета "${subjectFilter}"`
            : "Знайдіть навчальні матеріали для будь-якого предмету"}
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Пошук за назвою, описом або тегами..."
                className="w-full px-4 py-2 pl-10 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <span className="flex items-center text-slate-600">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 6.293A1 1 0 013 5.586V4z" />
                </svg>
                Фільтри:
              </span>
              <select 
                value={subjectFilterValue}
                onChange={(e) => setSubjectFilterValue(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">Всі предмети</option>
                {uniqueSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
              <select 
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">Всі рівні</option>
                <option value="beginner">Початковий</option>
                <option value="intermediate">Середній</option>
                <option value="advanced">Просунутий</option>
              </select>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">Всі типи</option>
                <option value="video">Відео</option>
                <option value="article">Стаття</option>
                <option value="book">Книга</option>
                <option value="exercise">Вправи</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'all' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Всі ({materials.length})
        </button>
        <button
          onClick={() => setActiveTab('incomplete')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'incomplete' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Не завершені ({materials.filter(m => !m.isCompleted).length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'completed' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Завершені ({materials.filter(m => m.isCompleted).length})
        </button>
      </div>

      {filteredMaterials.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <p className="text-slate-500">Немає матеріалів</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMaterials.map((material) => {
            const hasTest = (tests[material.id] || []).length > 0
            const isViewed = viewedMaterials[material.id] || material.isCompleted
            
            return (
              <Card key={material.id} className="hover:shadow-lg transition-shadow relative">
                <CardContent className="pt-6">
                  {material.isCompleted && (
                    <div className="absolute top-4 right-4">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-3 mb-3">
                    <div className="text-3xl">
                      {getMaterialIcon(material.type)}
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                      <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2">
                        {material.title}
                      </h3>
                      <p className="text-sm text-slate-600">{material.subject}</p>
                      <p className="text-xs text-slate-500">Урок {material.lessonNumber || 1}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                    {material.description}
                  </p>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={getDifficultyColor(material.difficulty)}>
                      {getDifficultyLabel(material.difficulty)}
                    </Badge>
                    <Badge variant="outline" className="text-slate-600">
                      {material.duration} хв
                    </Badge>
                    <Badge variant="outline" className="text-slate-600">
                      {getTypeLabel(material.type)}
                    </Badge>
                  </div>

                  {material.tags && material.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {material.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <Button 
                    onClick={() => handleViewMaterial(material.contentUrl)}
                    variant="secondary"
                    className="w-full mb-2"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    Відкрити
                  </Button>
                  
                  {!material.isCompleted && !isViewed && (
                    <Button 
                      onClick={() => handleMarkViewed(material.id)}
                      variant="outline"
                      className="w-full mb-2"
                    >
                      {material.type === 'video' ? 'Переглянуто' : 'Прочитано'}
                    </Button>
                  )}
                  
                  {isViewed && hasTest && (
                    <Button 
                      onClick={() => handleTakeTest(material)}
                      variant={material.isCompleted ? "success" : "default"}
                      className="w-full"
                      disabled={material.isCompleted}
                    >
                      <Award className="w-4 h-4 mr-1" />
                      {material.isCompleted ? 'Пройдено' : 'Пройти тест'}
                    </Button>
                  )}
                  
                  {!hasTest && (
                    <Button disabled variant="secondary" className="w-full">
                      Немає тесту
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}