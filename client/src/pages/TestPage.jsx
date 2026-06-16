import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { TestService, MaterialService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Award, CheckCircle, XCircle } from 'lucide-react'

export default function TestPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const materialId = searchParams.get('materialId')
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [test, setTest] = useState(null)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadTest() }, [id])

  const loadTest = async () => {
    try {
      const res = await TestService.getById(id)
      setTest(res.data)
    } catch (error) {
      console.error('Error loading test:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (questionId, answerId, isCorrect) => {
    setAnswers(prev => ({ ...prev, [questionId]: { answer: answerId, correct: isCorrect } }))
  }

  const calculateScore = () => {
    if (!test?.questions) return 0
    let correct = 0
    test.questions.forEach(q => {
      const userAnswer = answers[q.id]
      if (userAnswer?.correct) correct++
    })
    return correct
  }

  const handleSubmit = async () => {
    try {
      const calculatedScore = calculateScore()
      const totalQuestions = test?.questions?.length || test?.totalQuestions || 10
      
      
      await TestService.submit({
        userId: user.id,
        testId: test.id,
        score: calculatedScore
      })
      
     
      const passingScore = Math.ceil(totalQuestions * 0.6)
      if (calculatedScore >= passingScore && materialId) {
        await MaterialService.markCompleted(materialId, user.id, calculatedScore, totalQuestions)
      }
      
      setScore(calculatedScore)
      setSubmitted(true)
      
      
      setTimeout(() => {
        navigate(`/materials?subject=${encodeURIComponent(test.subject)}`)
    
        window.location.reload()
      }, 3000)
    } catch (error) {
      console.error('Error submitting test:', error)
    }
  }

  if (loading) return <div className="text-center py-20">🔄 Завантаження тесту...</div>
  if (!test) return <div className="text-center py-20 text-red-600">❌ Тест не знайдено</div>

  return (
    <div className="max-w-3xl mx-auto py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{test.title}</CardTitle>
            <Badge variant="outline">{test.totalQuestions} запитань</Badge>
          </div>
          <p className="text-slate-600">{test.subject}</p>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="text-center py-8">
              {score >= Math.ceil((test.totalQuestions || 10) * 0.6) ? (
                <CheckCircle className="w-20 h-20 text-success mx-auto mb-4" />
              ) : (
                <XCircle className="w-20 h-20 text-danger mx-auto mb-4" />
              )}
              <h2 className="text-3xl font-bold mb-4">
                {score >= Math.ceil((test.totalQuestions || 10) * 0.6) ? '✅ Тест пройдено!' : '❌ Тест не пройдено'}
              </h2>
              <div className="bg-slate-50 rounded-lg p-6 mb-6">
                <p className="text-xl mb-2">Ваш результат: <strong className="text-primary-600">{score}/{test.totalQuestions}</strong></p>
                <p className="text-2xl font-bold text-primary-600">{test.totalQuestions > 0 ? Math.round(score / test.totalQuestions * 100) : 0}%</p>
              </div>
              <p className="text-slate-500 mt-4">Перенаправлення на матеріали...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {test.questions?.map((question) => (
                <div key={question.id} className="p-4 bg-slate-50 rounded-lg">
                  <p className="font-medium mb-3">{question.questionText}</p>
                  <div className="space-y-2">
                    {question.answers?.map((answer) => (
                      <label key={answer.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-white rounded transition-colors">
                        <input type="radio" name={`q${question.id}`} onChange={() => handleAnswer(question.id, answer.id, answer.isCorrect)} className="w-4 h-4" />
                        {answer.answerText}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <Button onClick={handleSubmit} className="w-full" size="lg">
                <Award className="w-5 h-5 mr-2" />Завершити тест
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}