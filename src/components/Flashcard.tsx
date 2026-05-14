import React, { useState } from 'react';
import { Brain, ChevronRight, ChevronLeft, Loader2, CheckCircle2, XCircle, Trophy, Save, TrendingUp, TrendingDown } from 'lucide-react';

interface FlashcardProps {
  cards: any[];
  userEmail: string;
  authToken: string;
  onRankUpdate: (newRank: string, newElo: number) => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ cards, userEmail, authToken, onRankUpdate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  
  const [cardHistory, setCardHistory] = useState<{[key: number]: {answer: string, feedback: any}}>({});
  const [sessionScores, setSessionScores] = useState<{score: number}[]>([]);
  
  const [isFinished, setIsFinished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [eloResult, setEloResult] = useState<any>(null);

  if (!cards || cards.length === 0) return null;

  const currentCard = cards[currentIndex];
  const cardType = currentCard.type || 'classique';

  const loadCardState = (index: number) => {
    if (cardHistory[index]) {
      setUserAnswer(cardHistory[index].answer);
      setFeedback(cardHistory[index].feedback);
    } else {
      setUserAnswer('');
      setFeedback(null);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < cards.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      loadCardState(nextIndex);
    } else {
      setIsFinished(true);
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      loadCardState(prevIndex);
    }
  };

  const handleSubmit = async () => {
    if (!userAnswer.trim()) return;
    setIsEvaluating(true);
    
    // CORRECTION : On utilise la bonne clé (reponse_attendue) que renvoie l'IA
    const officialAnswer = currentCard.reponse_attendue || currentCard.reponse || "Réponse non disponible";
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/evaluate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          question: currentCard.question,
          reponse_attendue: officialAnswer, // <--- CORRECTION ICI
          reponse_user: userAnswer,
          user_email: userEmail
        })
      });

      const data = await response.json();
      setFeedback(data);
      
      setCardHistory(prev => ({
        ...prev,
        [currentIndex]: { answer: userAnswer, feedback: data }
      }));
      
      if (data.score !== undefined) {
        setSessionScores(prev => {
          const newScores = [...prev];
          newScores[currentIndex] = { score: data.score };
          return newScores;
        });
      }
    } catch (error) {
      alert("Le professeur IA est injoignable.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSaveSession = async () => {
    setIsSaving(true);
    const totalScore = sessionScores.reduce((acc, curr) => acc + (curr?.score || 0), 0);
    const average = sessionScores.length > 0 ? Math.round(totalScore / sessionScores.length) : 0;

    try {
      const res = await fetch('http://127.0.0.1:8000/api/sessions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          user_email: userEmail,
          filename: "Session d'entraînement IA", 
          score: average,
          max_score: 100
        })
      });
      
      const data = await res.json();
      setEloResult(data);
      
      if (data.new_rank && data.new_elo !== undefined) {
        onRankUpdate(data.new_rank, data.new_elo);
      }
      
    } catch (error) {
      alert("Erreur lors de la sauvegarde.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderQuestion = () => {
    if (cardType === 'code') {
      return (
        <div className="w-full text-left bg-[#0d1117] border border-gray-800 rounded-xl p-5 mb-8 shadow-inner overflow-x-auto">
          <pre className="font-mono text-sm text-green-400 leading-relaxed">
            <code>{currentCard.question.replace(/```[a-z]*\n?/g, '').replace(/```/g, '')}</code>
          </pre>
        </div>
      );
    }
    if (cardType === 'trou') {
      const parts = currentCard.question.split(/____+/);
      return (
        <h3 className="text-2xl font-bold text-white leading-relaxed mb-8">
          {parts.map((part: string, i: number) => (
            <React.Fragment key={i}>
              {part}
              {i !== parts.length - 1 && <span className="inline-block w-16 border-b-2 border-neon-cyan mx-2 animate-pulse shadow-neon-cyan-sm"></span>}
            </React.Fragment>
          ))}
        </h3>
      );
    }
    return <h3 className="text-2xl font-bold text-white leading-relaxed mb-8">{currentCard.question}</h3>;
  };

  if (isFinished) {
    const totalScore = sessionScores.reduce((acc, curr) => acc + (curr?.score || 0), 0);
    const average = sessionScores.length > 0 ? Math.round(totalScore / sessionScores.length) : 0;

    return (
      <div className="max-w-2xl mx-auto mt-12 p-12 bg-neuro-card backdrop-blur-xl border border-neon-cyan/50 rounded-3xl text-center shadow-glass animate-fade-in relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-cyan via-neon-indigo to-neon-purple"></div>
        
        {!eloResult ? (
          <>
            <div className="w-24 h-24 bg-neon-cyan/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-neon-cyan shadow-neon-cyan-sm">
              <Trophy size={40} className="text-neon-cyan" />
            </div>
            <h2 className="text-4xl font-black text-white mb-2">Analyse Terminée</h2>
            <p className="text-gray-400 mb-8 font-medium">Tes synapses ont été stimulées avec succès.</p>
            
            <div className="text-6xl font-black text-white mb-12">
              {average}<span className="text-2xl text-gray-500">/100</span>
            </div>
            
            <button 
              onClick={handleSaveSession}
              disabled={isSaving}
              className="group w-full py-4 bg-white text-neuro-bg font-black rounded-2xl hover:bg-neon-cyan transition-all flex items-center justify-center gap-3 shadow-glass"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {isSaving ? 'Calcul du MMR...' : 'Enregistrer & Voir mon MMR'}
            </button>
          </>
        ) : (
          <div className="animate-bounce-in">
            <h2 className="text-2xl font-bold text-gray-400 mb-2">Résultat du Match</h2>
            
            <div className={`text-6xl font-black mb-6 flex items-center justify-center gap-4 ${
              eloResult.elo_change >= 0 ? 'text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]' : 'text-red-400 drop-shadow-[0_0_15px_rgba(248,113,113,0.5)]'
            }`}>
              {eloResult.elo_change >= 0 ? <TrendingUp size={48} /> : <TrendingDown size={48} />}
              {eloResult.elo_change >= 0 ? `+${eloResult.elo_change}` : eloResult.elo_change} LP
            </div>
            
            <div className="p-6 bg-neuro-dark/50 rounded-2xl border border-neuro-border inline-block min-w-[250px]">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Nouveau Grade</span>
              <div className="text-2xl font-bold text-neon-purple uppercase tracking-tighter">
                {eloResult.new_rank}
              </div>
            </div>

            <button 
              onClick={() => window.location.reload()} 
              className="mt-10 flex items-center justify-center gap-2 mx-auto text-sm font-bold text-neon-cyan hover:text-white transition-colors"
            >
              <ChevronLeft size={16} />
              Retour au Quartier Général
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mb-12 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-neon-purple/10 border border-neon-purple/20 text-neon-purple shadow-neon-purple-sm">
            <Brain size={24} />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Mode Entraînement</h2>
        </div>
        <div className="px-5 py-2 rounded-full bg-neuro-dark border border-neuro-border text-sm font-bold text-neon-cyan shadow-glass">
          Carte {currentIndex + 1} / {cards.length}
        </div>
      </div>

      <div className="max-w-3xl mx-auto relative">
        <div className="p-10 bg-neuro-card backdrop-blur-xl border border-neuro-border rounded-3xl min-h-[420px] flex flex-col shadow-glass">
          <div className="flex flex-col items-center text-center w-full mb-6">
            <span className="text-[10px] font-black tracking-widest text-neon-cyan uppercase px-4 py-1.5 bg-neon-cyan/10 rounded-full mb-6 border border-neon-cyan/20">
              {cardType === 'code' ? 'Algorithmique' : cardType === 'trou' ? 'Mémorisation' : 'Concept'}
            </span>
            {renderQuestion()}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            {!feedback && !isEvaluating && (
              <div className="w-full space-y-4 animate-fade-in">
                <textarea 
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Écris ta réponse ici pour l'IA..."
                  className="w-full p-4 rounded-xl bg-neuro-dark/50 border border-neuro-border text-white focus:border-neon-cyan transition-all resize-none shadow-inner"
                  rows={4}
                />
                <button 
                  onClick={handleSubmit} 
                  disabled={!userAnswer.trim()} 
                  className="w-full py-3.5 bg-neon-indigo/20 border border-neon-indigo/50 text-neon-indigo font-bold rounded-xl hover:bg-neon-indigo/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Faire analyser par l'IA
                </button>
              </div>
            )}

            {isEvaluating && (
              <div className="flex flex-col items-center justify-center gap-4 py-8">
                <Loader2 className="animate-spin text-neon-indigo" size={40} />
                <span className="text-neon-indigo font-bold text-sm tracking-widest uppercase animate-pulse">
                  Analyse des Synapses...
                </span>
              </div>
            )}

            {feedback && (
              <div className={`w-full p-6 rounded-2xl border ${feedback.is_correct ? 'bg-green-500/5 border-green-500/30' : 'bg-red-500/5 border-red-500/30'} animate-fade-in`}>
                <div className="flex justify-between items-center mb-4">
                   <div className="flex items-center gap-2 font-bold text-white">
                     {feedback.is_correct ? <CheckCircle2 className="text-green-400" /> : <XCircle className="text-red-400" />}
                     {feedback.is_correct ? 'Correct' : 'Incomplet'}
                   </div>
                   <div className="text-3xl font-black text-white">{feedback.score}<span className="text-lg text-gray-500">/100</span></div>
                </div>
                
                <div className="mb-4 text-left">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Ta réponse :</span>
                  <p className="text-white bg-neuro-dark/50 p-3 rounded-lg border border-neuro-border">{userAnswer}</p>
                </div>

                <p className="text-gray-300 text-sm mb-5 leading-relaxed">{feedback.feedback}</p>
                
                <div className="p-4 bg-black/40 rounded-lg text-xs text-gray-400 border border-white/5">
                  <span className="font-bold text-gray-500 block mb-1">RÉPONSE OFFICIELLE DU COURS :</span>
                  {/* CORRECTION : Affichage de la bonne clé */}
                  {currentCard.reponse_attendue || currentCard.reponse || "Erreur de chargement."}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center gap-6 mt-12">
          <button 
            onClick={handlePrev} 
            disabled={currentIndex === 0} 
            className="p-4 rounded-full bg-neuro-dark border border-neuro-border text-white hover:text-neon-cyan transition-all disabled:opacity-20 shadow-glass"
          >
            <ChevronLeft size={28} />
          </button>
          
          <button 
            onClick={handleNext} 
            className="px-8 py-4 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/20 transition-all shadow-glass font-bold flex items-center gap-2"
          >
            {currentIndex === cards.length - 1 ? 'Terminer la session' : 'Question Suivante'}
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;