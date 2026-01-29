'use client';

import { useState, useEffect } from 'react';
import { saveStoryToLocalStorage, getStoriesFromLocalStorage, clearLocalStorageHistory, deleteStoryFromLocalStorage, SavedStory } from '@/lib/localStorage';

type Language = 'ar' | 'en';

const content = {
    en: {
        title: 'StoryShift',
        subtitle: 'Transform your story, reclaim your power',
        placeholder: "What's weighing on your heart today? Share your story...",
        button: 'Find the Light',
        buttonLoading: 'Reshaping',
        quote: '"We cannot control what happens to us, but we can control how we respond."',
        quoteAuthor: '— Allen Klein',
        errorMessage: 'Something went wrong. Please try again.',
    },
    ar: {
        title: 'أعد صياغة قصتك',
        subtitle: 'حوّل قصتك، واستعد قوتك',
        placeholder: 'ما الذي يثقل قلبك اليوم؟ شاركنا قصتك...',
        button: 'اكتشف النور',
        buttonLoading: 'جارٍ إعادة الصياغة',
        quote: '"لا نستطيع التحكم فيما يحدث لنا، لكننا نستطيع التحكم في كيفية استجابتنا."',
        quoteAuthor: '— ألين كلاين',
        errorMessage: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
    },
};

export default function Home() {
    const [language, setLanguage] = useState<Language>('en');
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState<SavedStory[]>([]);

    const t = content[language];
    const isRTL = language === 'ar';

    // Load history from localStorage on mount
    useEffect(() => {
        setHistory(getStoriesFromLocalStorage());
    }, []);

    const handleTransform = async () => {
        if (!input.trim()) return;

        setLoading(true);
        setError('');
        setOutput('');

        try {
            const res = await fetch('/api/reframe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ story: input, language }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || t.errorMessage);
            }

            setOutput(data.reshapedText);

            // Save to localStorage
            saveStoryToLocalStorage(input, data.reshapedText, language);

            // Refresh history
            setHistory(getStoriesFromLocalStorage());
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : t.errorMessage;
            setError(errorMessage);
            console.error('Transform error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleClearHistory = () => {
        if (confirm(isRTL ? 'هل أنت متأكد من حذف جميع القصص المحفوظة؟' : 'Are you sure you want to clear all saved stories?')) {
            clearLocalStorageHistory();
            setHistory([]);
        }
    };

    const handleDeleteStory = (id: string) => {
        deleteStoryFromLocalStorage(id);
        setHistory(getStoriesFromLocalStorage());
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className={` ${isRTL ? 'font-arabic' : 'font-sans'}`}>
            {/* Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="bg-orb bg-orb-1" />
                <div className="bg-orb bg-orb-2" />
                <div className="bg-orb bg-orb-3" />
            </div>

            {/* Main Content */}
            <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 md:py-16 p-6 m-6">
                <div className="w-full max-w-3xl mx-auto">
                    {/* Language Toggle */}
                    <div className="flex justify-center mb-8">
                        <div className="lang-toggle">
                            <button
                                className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                                onClick={() => setLanguage('en')}
                            >
                                English
                            </button>
                            <button
                                className={`lang-btn ${language === 'ar' ? 'active' : ''}`}
                                onClick={() => setLanguage('ar')}
                            >
                                العربية
                            </button>
                        </div>
                    </div>

                    {/* Header */}
                    <header className="text-center mb-10">
                        <div className="inline-block mb-4">
                            <span className="text-5xl sparkle">✨</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-4">
                            {t.title}
                        </h1>
                        <p className="text-xl md:text-2xl text-purple-200/80 font-light">
                            {t.subtitle}
                        </p>
                    </header>

                    {/* Story Input Card */}
                    <div className="glass-strong p-6 md:p-10 mb-8">
                        <textarea
                            className="story-input"
                            placeholder={t.placeholder}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                        />

                        <div className="mt-6 flex justify-center">
                            <button
                                onClick={handleTransform}
                                disabled={loading || !input.trim()}
                                className="btn-primary min-w-[200px]"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        {t.buttonLoading}
                                        <span className="loading-dots">
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                        </span>
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <span>💫</span>
                                        {t.button}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-8 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-center animate-fade-in">
                            {error}
                        </div>
                    )}

                    {/* Output */}
                    {output && (
                        <div className="glass-strong p-6 md:p-10 mb-8 animate-slide-up">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-3xl">🌟</span>
                                <h2 className="text-2xl font-semibold text-purple-200">
                                    {isRTL ? 'قصتك بعين المرونة' : 'Your Resilient Story'}
                                </h2>
                            </div>
                            <div className="story-output whitespace-pre-wrap">
                                {output}
                            </div>
                        </div>
                    )}

                    {/* History Section */}
                    {history.length > 0 && (
                        <div className="mt-16 mb-12 w-full max-w-4xl mx-auto">
                            <div className="flex justify-center mb-10">
                                <button
                                    onClick={() => setShowHistory(!showHistory)}
                                    className="glass px-8 py-4 flex items-center gap-4 text-purple-200 hover:text-white hover:bg-white/10 transition-all duration-300 group shadow-lg shadow-purple-900/20"
                                >
                                    <span className={`transform transition-transform duration-300 ${showHistory ? 'rotate-180' : ''} text-purple-400 group-hover:text-purple-300`}>
                                        ▼
                                    </span>
                                    <span className="text-lg font-medium">
                                        {isRTL ? 'سجل قصصك السابقة' : 'Your Story History'}
                                    </span>
                                </button>
                            </div>

                            {showHistory && (
                                <div className="animate-fade-in space-y-8">
                                    <div className="flex justify-between items-center px-4 md:px-8 mb-6 pb-4 border-b border-white/5">
                                        <span className="text-base font-medium text-purple-200/60">
                                            {isRTL
                                                ? `${history.length} قصص محفوظة`
                                                : `${history.length} saved stories`
                                            }
                                        </span>
                                        <button
                                            onClick={handleClearHistory}
                                            className="px-6 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm font-medium transition-all border border-red-500/10 hover:border-red-500/30 hover:shadow-lg hover:shadow-red-900/20"
                                        >
                                            {isRTL ? 'مسح السجل' : 'Clear History'}
                                        </button>
                                    </div>

                                    <div className="space-y-8 px-2 md:px-4">
                                        {history.map((story) => (
                                            <div key={story.id} className="glass p-8 rounded-2xl relative group hover:bg-white/5 transition-all duration-300 border border-white/10 hover:border-purple-500/30 shadow-xl shadow-black/10">
                                                <button
                                                    onClick={() => handleDeleteStory(story.id)}
                                                    className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 p-2.5 rounded-full bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-300"
                                                    title={isRTL ? 'حذف' : 'Delete'}
                                                >
                                                    <span className="text-lg leading-none block h-5 w-5 flex items-center justify-center">✕</span>
                                                </button>

                                                <div className="text-sm text-purple-200/40 mb-6 flex items-center gap-3">
                                                    <span className="uppercase tracking-wider font-medium">{formatDate(story.timestamp)}</span>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400/30"></span>
                                                    <span className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                                                        {story.language === 'ar' ? 'العربية' : 'English'}
                                                    </span>
                                                </div>

                                                <div className="mb-8 pl-4 border-l-2 border-purple-500/20">
                                                    <h3 className="text-sm font-semibold text-purple-300/60 mb-3 uppercase tracking-wide">
                                                        {isRTL ? 'القصة الأصلية' : 'Original Story'}
                                                    </h3>
                                                    <p className="text-purple-100/90 text-lg leading-relaxed font-light italic">
                                                        "{story.originalText}"
                                                    </p>
                                                </div>

                                                <div className="pl-4 border-l-2 border-purple-400/50 bg-gradient-to-r from-purple-500/5 to-transparent rounded-r-xl py-2">
                                                    <h3 className="text-sm font-semibold text-purple-300/80 mb-3 uppercase tracking-wide">
                                                        {isRTL ? 'إعادة الصياغة' : 'Reframed Perspective'}
                                                    </h3>
                                                    <p className="text-white text-lg leading-loose whitespace-pre-wrap font-relaxed">
                                                        {story.reshapedText}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quote */}
                    <footer className="text-center mt-12 opacity-70">
                        <blockquote className="text-lg md:text-xl italic text-purple-200/60 mb-2">
                            {t.quote}
                        </blockquote>
                        <cite className="text-sm text-purple-300/50">
                            {t.quoteAuthor}
                        </cite>
                    </footer>
                </div>
            </main>
        </div>
    );
}
