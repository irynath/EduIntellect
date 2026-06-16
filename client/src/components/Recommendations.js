import React, { useEffect, useState } from 'react';
import { RecommendationService } from '../services/api';
import { CURRENT_USER_ID } from '../utils/constants';

const Recommendations = () => {
    const [recommendations, setRecommendations] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadRecommendations();
    }, []);

    const loadRecommendations = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await RecommendationService.getRecommendations(CURRENT_USER_ID);
            setRecommendations(response.data);
        } catch (err) {
            console.error('Ошибка загрузки рекомендаций:', err);
            setError('Не удалось загрузить рекомендации');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        loadRecommendations();
    };

    if (loading) {
        return (
            <section className="card bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mr-3"></div>
                    <span className="text-gray-600">Анализ успеваемости...</span>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="card bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="text-center py-8">
                    <p className="text-danger text-lg mb-3">❌ {error}</p>
                    <button 
                        onClick={handleRefresh}
                        className="btn-primary"
                    >
                        🔄 Повторить попытку
                    </button>
                </div>
            </section>
        );
    }

    if (!recommendations || !recommendations.recommendedMaterials) {
        return (
            <section className="card bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="text-center py-8 text-gray-500">
                    ❌ Нет данных для анализа
                </div>
            </section>
        );
    }

    return (
        <section className="card bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">🎯 Интеллектуальные рекомендации</h2>
                    <p className="text-gray-500 text-sm mt-1">Персонализированные материалы на основе вашей успеваемости</p>
                </div>
                <button 
                    onClick={handleRefresh}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                >
                    🔄 Обновить
                </button>
            </div>
            
            {/* Analysis Box */}
            <div className="bg-gradient-to-r from-primary-50 to-primary-100 border-l-4 border-primary-500 p-5 rounded-r-lg mb-8">
                <div className="flex items-start gap-3">
                    <span className="text-2xl">📊</span>
                    <div className="flex-1">
                        <h3 className="font-semibold text-primary-800 mb-2">Анализ вашей успеваемости:</h3>
                        <p className="text-gray-700">
                            <strong>Слабая тема:</strong> 
                            <span className="ml-2 px-3 py-1 bg-white text-danger font-bold rounded-full text-sm inline-flex items-center gap-1">
                                🔻 {recommendations.weakTopic}
                            </span>
                        </p>
                        <p className="mt-2 text-gray-600 text-sm italic">
                            💡 Система выявила низкие результаты по этой теме и подобрала материалы для улучшения знаний. 
                            Рекомендуем начать с материалов уровня <strong>Beginner</strong>.
                        </p>
                    </div>
                </div>
            </div>

            {/* Materials List */}
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    📚 Рекомендованные материалы 
                    <span className="text-sm font-normal text-gray-500">
                        ({recommendations.recommendedMaterials.length} шт.)
                    </span>
                </h3>
                
                {recommendations.recommendedMaterials.length > 0 ? (
                    <div className="grid gap-4">
                        {recommendations.recommendedMaterials.map((material, index) => (
                            <article 
                                key={material.id} 
                                className="group bg-gray-50 border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-primary-300 hover:bg-white transition-all duration-200"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                {material.title}
                                            </h4>
                                            <span className={`badge badge-${material.difficultyLevel ? material.difficultyLevel.toLowerCase() : 'beginner'} flex-shrink-0`}>
                                                {material.difficultyLevel || 'BEGINNER'}
                                            </span>
                                        </div>
                                        <p className="text-gray-600 text-sm mb-3">
                                            📌 <strong>Тема:</strong> {material.topic}
                                        </p>
                                        {material.contentUrl && material.contentUrl !== 'null' && material.contentUrl.trim() && (
                                            <a 
                                                href={material.contentUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
                                            >
                                                🔗 Открыть материал
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </a>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <span>#{index + 1}</span>
                                        <span>•</span>
                                        <span>ID: {material.id}</span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 bg-green-50 rounded-xl border border-green-200">
                        <p className="text-success text-lg font-semibold mb-2">🎉 Отлично!</p>
                        <p className="text-gray-600">Вы успешно освоили все доступные темы.</p>
                        <p className="text-gray-500 text-sm mt-2">Новые материалы появятся после добавления их администратором.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Recommendations;