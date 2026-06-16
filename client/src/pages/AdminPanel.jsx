import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { MaterialService, SubjectService, TestService } from '../services/api'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'

export default function AdminPanel() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('materials')
  const [subjects, setSubjects] = useState([])
  const [materials, setMaterials] = useState([])
  const [materialsLoaded, setMaterialsLoaded] = useState(false)
  
  const [materialForm, setMaterialForm] = useState({
    title: '', description: '', contentUrl: '', type: 'video',
    subject: '', lessonNumber: 1, difficulty: 'beginner', duration: 30, tags: ''
  })
  
  const [subjectForm, setSubjectForm] = useState({
    name: '', category: 'STEM', icon: 'Code', totalLessons: 10, difficulty: 'beginner'
  })
  
  const [testForm, setTestForm] = useState({
    title: '',
    subject: '',
    materialId: '',
    questionCount: 0,
    questions: []
  })
  
  const [questionCount, setQuestionCount] = useState(0)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  useEffect(() => {
    loadSubjects()
  }, [])
  
  useEffect(() => {
    if (activeTab === 'tests' && !materialsLoaded) {
      loadMaterials()
    }
  }, [activeTab, materialsLoaded])
  
  const loadSubjects = async () => {
    try {
      const res = await SubjectService.getAll()
      setSubjects(res.data || [])
    } catch (error) {
      console.error('Error loading subjects:', error)
    }
  }
  
  const loadMaterials = async () => {
    try {
      const res = await MaterialService.getAll()
      setMaterials(res.data || [])
      setMaterialsLoaded(true)
    } catch (error) {
      console.error('Error loading materials:', error)
    }
  }
  
  const refreshMaterials = async () => {
    try {
      const res = await MaterialService.getAll()
      setMaterials(res.data || [])
    } catch (error) {
      console.error('Error refreshing materials:', error)
    }
  }
  
  if (user?.role !== 'ADMIN') {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-danger">🔐 Доступ заборонено</h2>
        <p className="text-slate-600 mt-2">Тільки адміністратор може керувати контентом</p>
      </div>
    )
  }
  
  const handleAddMaterial = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        title: materialForm.title,
        description: materialForm.description,
        contentUrl: materialForm.contentUrl,
        type: materialForm.type,
        subject: materialForm.subject,
        lessonNumber: parseInt(materialForm.lessonNumber),
        difficulty: materialForm.difficulty,
        duration: parseInt(materialForm.duration) || 30,
        tags: materialForm.tags.split(',').map(t => t.trim()).filter(t => t)
      }
      
      await MaterialService.create(payload)
      setMessage({ type: 'success', text: '✅ Матеріал додано!' })
      
      setMaterialForm({ 
        title: '', description: '', contentUrl: '', type: 'video',
        subject: '', lessonNumber: 1, difficulty: 'beginner', duration: 30, tags: '' 
      })
      
      await refreshMaterials()
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Add material error:', error)
      setMessage({ type: 'error', text: '❌ Помилка: ' + (error.response?.data?.message || error.message) })
    }
  }
  
  const handleAddSubject = async (e) => {
    e.preventDefault()
    try {
      await SubjectService.create({
        name: subjectForm.name,
        category: subjectForm.category,
        icon: subjectForm.icon,
        totalLessons: parseInt(subjectForm.totalLessons),
        difficulty: subjectForm.difficulty
      })
      setMessage({ type: 'success', text: '✅ Предмет додано!' })
      setSubjectForm({ name: '', category: 'STEM', icon: 'Code', totalLessons: 10, difficulty: 'beginner' })
      loadSubjects()
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: '❌ Помилка: ' + (error.response?.data?.message || error.message) })
    }
  }
  
  const handleAddQuestions = () => {
    const questions = []
    for (let i = 0; i < questionCount; i++) {
      questions.push({
        questionText: '',
        questionOrder: i + 1,
        answers: [
          { answerText: '', isCorrect: false, answerOrder: 1 },
          { answerText: '', isCorrect: false, answerOrder: 2 }
        ]
      })
    }
    setTestForm(prev => ({ ...prev, questions }))
  }
  
  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...testForm.questions]
    newQuestions[index][field] = value
    setTestForm(prev => ({ ...prev, questions: newQuestions }))
  }
  
  const handleAnswerChange = (qIndex, aIndex, field, value) => {
    const newQuestions = [...testForm.questions]
    if (field === 'isCorrect') {
      newQuestions[qIndex].answers.forEach(a => a.isCorrect = false)
      newQuestions[qIndex].answers[aIndex][field] = value
    } else {
      newQuestions[qIndex].answers[aIndex][field] = value
    }
    setTestForm(prev => ({ ...prev, questions: newQuestions }))
  }
  
  const handleAddAnswer = (questionIndex) => {
    const newQuestions = [...testForm.questions]
    const currentAnswers = newQuestions[questionIndex].answers
    newQuestions[questionIndex].answers.push({
      answerText: '',
      isCorrect: false,
      answerOrder: currentAnswers.length + 1
    })
    setTestForm(prev => ({ ...prev, questions: newQuestions }))
  }
  
  const handleRemoveAnswer = (qIndex, aIndex) => {
    const newQuestions = [...testForm.questions]
    if (newQuestions[qIndex].answers.length > 2) {
      newQuestions[qIndex].answers.splice(aIndex, 1)
      setTestForm(prev => ({ ...prev, questions: newQuestions }))
    }
  }
  
  const handleCreateTest = async (e) => {
    e.preventDefault()
    try {
      await TestService.create({
        title: testForm.title,
        subject: testForm.subject,
        materialId: parseInt(testForm.materialId),
        questions: testForm.questions
      })
      setMessage({ type: 'success', text: '✅ Тест створено!' })
      setTestForm({ title: '', subject: '', materialId: '', questionCount: 0, questions: [] })
      setQuestionCount(0)
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: '❌ Помилка: ' + (error.response?.data?.message || error.message) })
    }
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">🛠️ Панель адміністратора</h2>
        <p className="text-slate-600 mt-1">Керування контентом платформи</p>
      </div>
      
      {message.text && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="materials">📦 Матеріали</TabsTrigger>
          <TabsTrigger value="subjects">📚 Предмети</TabsTrigger>
          <TabsTrigger value="tests">✍️ Тести</TabsTrigger>
        </TabsList>
        
        <TabsContent value="materials">
          <Card>
            <CardHeader><CardTitle>➕ Додати новий матеріал</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddMaterial} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Назва *</label>
                    <Input 
                      required 
                      value={materialForm.title} 
                      onChange={(e) => setMaterialForm(prev => ({ ...prev, title: e.target.value }))} 
                      placeholder="Основи Java" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Предмет *</label>
                    <Select 
                      value={materialForm.subject}
                      onValueChange={(value) => setMaterialForm(prev => ({ ...prev, subject: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть предмет зі списку" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map(subject => (
                          <SelectItem key={subject.id} value={subject.name}>
                            {subject.name} ({subject.category})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Опис</label>
                  <textarea 
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none min-h-[80px]"
                    value={materialForm.description} 
                    onChange={(e) => setMaterialForm(prev => ({ ...prev, description: e.target.value }))} 
                    placeholder="Короткий опис матеріалу..." 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Посилання *</label>
                  <Input 
                    required 
                    type="url" 
                    value={materialForm.contentUrl} 
                    onChange={(e) => setMaterialForm(prev => ({ ...prev, contentUrl: e.target.value }))} 
                    placeholder="https://youtube.com/watch?v=..." 
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Тип *</label>
                    <Select value={materialForm.type} onValueChange={(value) => setMaterialForm(prev => ({ ...prev, type: value }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть тип" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="video">🎥 Відео</SelectItem>
                        <SelectItem value="article">📄 Стаття</SelectItem>
                        <SelectItem value="book">📖 Книга</SelectItem>
                        <SelectItem value="exercise">💪 Вправи</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Урок *</label>
                    <Select value={String(materialForm.lessonNumber)} onValueChange={(value) => setMaterialForm(prev => ({ ...prev, lessonNumber: parseInt(value) }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть урок" /></SelectTrigger>
                      <SelectContent>
                        {[...Array(10)].map((_, i) => (
                          <SelectItem key={i+1} value={String(i+1)}>Урок {i+1}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Складність</label>
                    <Select value={materialForm.difficulty} onValueChange={(value) => setMaterialForm(prev => ({ ...prev, difficulty: value }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть рівень" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">🟢 Початковий</SelectItem>
                        <SelectItem value="intermediate">🟡 Середній</SelectItem>
                        <SelectItem value="advanced">🔴 Просунутий</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Тривалість (хв)</label>
                    <Input 
                      type="number" 
                      min="1" 
                      value={materialForm.duration} 
                      onChange={(e) => setMaterialForm(prev => ({ ...prev, duration: parseInt(e.target.value) || 30 }))} 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Теги (через кому)</label>
                  <Input 
                    value={materialForm.tags} 
                    onChange={(e) => setMaterialForm(prev => ({ ...prev, tags: e.target.value }))} 
                    placeholder="java, basics, tutorial" 
                  />
                </div>
                
                <Button type="submit" className="w-full">💾 Зберегти матеріал</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="subjects">
          <Card>
            <CardHeader><CardTitle>📚 Додати новий предмет</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddSubject} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Назва предмета *</label>
                  <Input 
                    required 
                    value={subjectForm.name} 
                    onChange={(e) => setSubjectForm(prev => ({ ...prev, name: e.target.value }))} 
                    placeholder="Java Programming" 
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Категорія</label>
                    <Select value={subjectForm.category} onValueChange={(value) => setSubjectForm(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть категорію" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="STEM">🔬 STEM</SelectItem>
                        <SelectItem value="Мови">🌐 Мови</SelectItem>
                        <SelectItem value="Гуманітарні">📚 Гуманітарні</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Іконка</label>
                    <Select value={subjectForm.icon} onValueChange={(value) => setSubjectForm(prev => ({ ...prev, icon: value }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть іконку" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Code">💻 Code</SelectItem>
                        <SelectItem value="Calculator">🧮 Calculator</SelectItem>
                        <SelectItem value="Languages">🌐 Languages</SelectItem>
                        <SelectItem value="FlaskConical">⚗️ Science</SelectItem>
                        <SelectItem value="Atom">⚛️ Physics</SelectItem>
                        <SelectItem value="BookOpen">📖 Book</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Всього уроків</label>
                    <Input 
                      type="number" 
                      min="1" 
                      max="20"
                      value={subjectForm.totalLessons} 
                      onChange={(e) => setSubjectForm(prev => ({ ...prev, totalLessons: parseInt(e.target.value) || 10 }))} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Складність</label>
                    <Select value={subjectForm.difficulty} onValueChange={(value) => setSubjectForm(prev => ({ ...prev, difficulty: value }))}>
                      <SelectTrigger><SelectValue placeholder="Оберіть рівень" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">🟢 Початковий</SelectItem>
                        <SelectItem value="intermediate">🟡 Середній</SelectItem>
                        <SelectItem value="advanced">🔴 Просунутий</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button type="submit" className="w-full">💾 Зберегти предмет</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tests">
          <Card>
            <CardHeader><CardTitle>✍️ Створити новий тест</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateTest} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Назва тесту *</label>
                  <Input 
                    required 
                    value={testForm.title} 
                    onChange={(e) => setTestForm(prev => ({ ...prev, title: e.target.value }))} 
                    placeholder="Test: Основи Java" 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Предмет *</label>
                  <Select 
                    value={testForm.subject}
                    onValueChange={(value) => setTestForm(prev => ({ ...prev, subject: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Оберіть предмет зі списку" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map(subject => (
                        <SelectItem key={subject.id} value={subject.name}>
                          {subject.name} ({subject.category})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Матеріал *</label>
                  <Select 
                    value={testForm.materialId}
                    onValueChange={(value) => {
                      setTestForm(prev => ({ ...prev, materialId: value }))
                      const selectedMaterial = materials.find(m => String(m.id) === value)
                      if (selectedMaterial) {
                        setTestForm(prev => ({ ...prev, subject: selectedMaterial.subject }))
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={materialsLoaded ? "Оберіть матеріал зі списку" : "Завантаження..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {materialsLoaded && materials.length > 0 ? (
                        materials.map(material => (
                          <SelectItem key={material.id} value={String(material.id)}>
                            {material.title} ({material.subject})
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem disabled value="">
                          {materialsLoaded ? "Немає матеріалів" : "Завантаження..."}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {!materialsLoaded && (
                    <p className="text-xs text-slate-500 mt-1">🔄 Завантаження списку матеріалів...</p>
                  )}
                </div>
                
                {testForm.questions.length === 0 ? (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Кількість запитань</label>
                    <Input 
                      type="number" 
                      min="1" 
                      max="20"
                      value={questionCount} 
                      onChange={(e) => setQuestionCount(parseInt(e.target.value) || 0)} 
                    />
                    <Button 
                      type="button" 
                      onClick={handleAddQuestions}
                      className="mt-2"
                    >
                      Додати питання
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {testForm.questions.map((question, qIndex) => (
                      <Card key={qIndex}>
                        <CardHeader>
                          <CardTitle>Питання {qIndex + 1}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Текст питання</label>
                            <textarea
                              className="w-full px-4 py-2 border border-slate-300 rounded-lg"
                              value={question.questionText}
                              onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                              placeholder="Введіть текст питання..."
                              rows={3}
                            />
                          </div>
                          
                          <div className="space-y-3">
                            <label className="block text-sm font-medium text-slate-700">Варіанти відповідей</label>
                            {question.answers.map((answer, aIndex) => (
                              <div key={aIndex} className="flex gap-2 items-start">
                                <input
                                  type="radio"
                                  name={`correct-${qIndex}`}
                                  checked={answer.isCorrect}
                                  onChange={() => handleAnswerChange(qIndex, aIndex, 'isCorrect', true)}
                                  className="mt-2"
                                />
                                <Input
                                  value={answer.answerText}
                                  onChange={(e) => handleAnswerChange(qIndex, aIndex, 'answerText', e.target.value)}
                                  placeholder={`Варіант ${aIndex + 1}`}
                                  className="flex-1"
                                />
                                {question.answers.length > 2 && (
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleRemoveAnswer(qIndex, aIndex)}
                                  >
                                    ✕
                                  </Button>
                                )}
                              </div>
                            ))}
                            {question.answers.length < 6 && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => handleAddAnswer(qIndex)}
                              >
                                + Додати варіант
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {testForm.questions.length > 0 && (
                  <Button type="submit" className="w-full">💾 Створити тест</Button>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}