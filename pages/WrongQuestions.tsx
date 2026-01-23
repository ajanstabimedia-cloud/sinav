import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const WrongQuestions: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const navigate = useNavigate();

    const handleDelete = (text: string) => {
        const filtered = userData.wrongQuestions.filter(q => q.text !== text);
        updateUserData({ wrongQuestions: filtered });
    };

    const startErrorQuiz = () => {
        if (userData.wrongQuestions.length === 0) return;
        
        // Map wrong questions to standard Question format for Quiz component
        // Note: We need options for the quiz. 
        // Logic assumption: The stored wrong question needs to be matched with original question database to retrieve options
        // OR we simply display the text and the correct answer in a 'Flashcard mode', BUT user asked for a Test.
        // Assuming we stored full question data or can retrieve it.
        // CURRENT LIMITATION: `WrongQuestion` type in types.ts only has text, correctAnswer, solution.
        // FIX: We will scan the `questions` array in context to find the full object.
        
        // Since we can't access `questions` directly here easily without prop drilling or context expansion if not already there,
        // let's grab questions from context.
    };

    return <WrongQuestionsContent />;
};

const WrongQuestionsContent: React.FC = () => {
    const { userData, updateUserData, questions } = useApp();
    const navigate = useNavigate();

    const handleDelete = (text: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const filtered = userData.wrongQuestions.filter(q => q.text !== text);
        updateUserData({ wrongQuestions: filtered });
    };

    const startTest = () => {
         // Find full question objects based on the stored text
         const fullQuestions = userData.wrongQuestions.map(wq => {
             const found = questions.find(q => q.text === wq.text);
             return found;
         }).filter(q => q !== undefined);

         if (fullQuestions.length === 0) {
             alert("Soruların detayları yüklenemedi.");
             return;
         }

         navigate('/quiz', { 
             state: { 
                 questions: fullQuestions, 
                 title: "Hata Defteri Testi", 
                 isWrongQuestionsTest: true 
             } 
         });
    };

    return (
        <div className="min-h-screen p-5 pb-24 animate-fadeIn">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">←</button>
                <h1 className="text-xl font-bold text-white">Hata Defteri</h1>
            </div>

            {userData.wrongQuestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="text-6xl mb-4">🎉</div>
                    <h2 className="text-xl font-bold text-white mb-2">Tertemiz!</h2>
                    <p className="text-slate-400 text-sm">Hiç yanlış yapılmış sorunuz bulunmuyor.<br/>Harika gidiyorsun.</p>
                </div>
            ) : (
                <>
                    <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-6 flex justify-between items-center">
                        <div>
                            <div className="text-2xl font-bold text-red-400">{userData.wrongQuestions.length}</div>
                            <div className="text-xs text-red-300">Yanlış Soru</div>
                        </div>
                        <button 
                            onClick={startTest}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg shadow-red-500/20 active:scale-95 transition-transform"
                        >
                            Test Oluştur ►
                        </button>
                    </div>

                    <div className="space-y-3">
                        {userData.wrongQuestions.map((q, i) => (
                            <div key={i} className="glass-card p-4 rounded-xl border border-white/5 relative group">
                                <p className="text-sm text-slate-200 pr-8 font-medium line-clamp-3">{q.text}</p>
                                <div className="mt-3 flex justify-between items-center">
                                    <div className="text-xs text-slate-500">{q.date}</div>
                                    <button 
                                        onClick={(e) => handleDelete(q.text, e)}
                                        className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                                    >
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default WrongQuestions;