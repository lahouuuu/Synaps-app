import React, { useState, useEffect } from 'react';
import { Swords, Zap, ShieldAlert, X, UserPlus, Check, Star, Globe, Bell, Flag } from 'lucide-react';

interface Player { name: string; email: string; rank: string; }
interface PendingFriend { id: number; sender_name: string; sender_rank: string; }
interface PendingDuel { id: number; challenger_name: string; challenger_rank: string; wager: number; quiz_content: string; }
interface Question { question: string; options: string[]; correct_answer: string; }

interface SocialArenaProps { 
  userEmail: string; 
  authToken: string; // <-- NOUVEAU : On exige le badge de sécurité
}

const SocialArena: React.FC<SocialArenaProps> = ({ userEmail, authToken }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [allies, setAllies] = useState<Player[]>([]);
  const [pendingDuels, setPendingDuels] = useState<PendingDuel[]>([]);
  const [pendingFriends, setPendingFriends] = useState<PendingFriend[]>([]);
  const [loading, setLoading] = useState(true);

  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('');
  const [pendingTargetEmail, setPendingTargetEmail] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<Question[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [duelTargetEmail, setDuelTargetEmail] = useState<string | null>(null);
  const [duelResolveId, setDuelResolveId] = useState<number | null>(null);

  const showNotif = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  useEffect(() => { 
    if (authToken) fetchData(); 
  }, [userEmail, authToken]);

  const fetchData = async () => {
    try {
      let currentAllies: Player[] = [];
      const resAllies = await fetch(`http://127.0.0.1:8000/api/friends/accepted/${userEmail}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (resAllies.ok) {
          currentAllies = await resAllies.json();
          setAllies(currentAllies);
      }

      const resPlayers = await fetch('http://127.0.0.1:8000/api/users/all', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (resPlayers.ok) {
          const dataPlayers = await resPlayers.json();
          const allyEmails = currentAllies.map(a => a.email);
          setPlayers(dataPlayers.filter((p: Player) => p.email !== userEmail && !allyEmails.includes(p.email)));
      }

      const resDuels = await fetch(`http://127.0.0.1:8000/api/duels/pending/${userEmail}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (resDuels.ok) {
          setPendingDuels(await resDuels.json());
      }

      const resFriends = await fetch(`http://127.0.0.1:8000/api/friends/pending/${userEmail}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (resFriends.ok) {
          setPendingFriends(await resFriends.json());
      }

    } catch (err) { 
      console.error(err); 
    }
    setLoading(false);
  };

  const addFriend = async (friendEmail: string) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/friends/add', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}` 
        },
        body: JSON.stringify({ user_email: userEmail, friend_email: friendEmail })
      });
      if (res.ok) {
          showNotif("Demande d'alliance envoyée à l'opérateur !", "success");
      }
    } catch (err) {
      showNotif("Erreur lors de l'envoi de la demande.", "error");
    }
  };

  const handleAcceptFriend = async (requestId: number) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/friends/accept/${requestId}`, { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        setPendingFriends(prev => prev.filter(req => req.id !== requestId));
        showNotif("Alliance scellée avec succès !", "success");
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleRejectFriend = async (requestId: number) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/friends/reject/${requestId}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        setPendingFriends(prev => prev.filter(req => req.id !== requestId));
        showNotif("Demande d'alliance rejetée.", "success");
      }
    } catch (err) { console.error(err); }
  };

  const openThemeModal = (defenderEmail: string) => {
    setPendingTargetEmail(defenderEmail);
    setSelectedTheme('');
    setThemeModalVisible(true);
  };

  const confirmAndInitiate = async () => {
    if (!selectedTheme.trim() || !pendingTargetEmail) return;
    setThemeModalVisible(false);
    setLoading(true);
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/generate_fast_quiz?theme=${encodeURIComponent(selectedTheme)}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const quiz = await res.json();
      
      if (!res.ok || !Array.isArray(quiz)) {
        showNotif("L'IA a eu un problème : " + (quiz.detail || "Erreur inconnue"), "error");
        setLoading(false);
        return;
      }

      setActiveQuiz(quiz); 
      setDuelTargetEmail(pendingTargetEmail); 
      setCurrentIndex(0); 
      setScore(0);
    } catch (err) { 
      showNotif("Erreur de connexion au serveur IA !", "error"); 
    }
    setLoading(false);
  };

  const handleSurrender = async () => {
    if (!window.confirm("Alerte critique : Si tu fuis, ton score sera de 0 et tu perdras ce duel. Confirmer ?")) return;
    
    setLoading(true);
    const currentScore = 0; 

    if (duelTargetEmail) {
      await fetch('http://127.0.0.1:8000/api/duels/challenge', {
        method: 'POST', 
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}` 
        },
        body: JSON.stringify({ challenger_email: userEmail, defender_email: duelTargetEmail, score: currentScore, quiz_content: JSON.stringify(activeQuiz) })
      });
      showNotif("Fuite enregistrée. L'attaque a échoué avec un score de 0.", "error");
    } else if (duelResolveId) {
      await fetch('http://127.0.0.1:8000/api/duels/resolve', {
        method: 'POST', 
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}` 
        },
        body: JSON.stringify({ duel_id: duelResolveId, defender_score: currentScore })
      });
      showNotif("Tu as capitulé. Tes LP vont être siphonnés.", "error");
    }
    
    setActiveQuiz(null); 
    setDuelTargetEmail(null); 
    setDuelResolveId(null); 
    fetchData();
  };

  const handleAnswer = async (selectedOption: string) => {
    if (!activeQuiz) return;
    
    const isCorrect = selectedOption === activeQuiz[currentIndex].correct_answer;
    const currentScore = isCorrect ? score + 10 : score;
    setScore(currentScore);

    if (currentIndex + 1 < activeQuiz.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setLoading(true);
      if (duelTargetEmail) {
        const res = await fetch('http://127.0.0.1:8000/api/duels/challenge', {
          method: 'POST', 
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}` 
          },
          body: JSON.stringify({ challenger_email: userEmail, defender_email: duelTargetEmail, score: currentScore, quiz_content: JSON.stringify(activeQuiz) })
        });
        
        if (!res.ok) {
          showNotif("L'attaque n'a pas pu être envoyée. Problème réseau.", "error");
        } else {
          showNotif(`⚔️ Ton score : ${currentScore}%. Le défi a été envoyé !`, "success");
        }
      } else if (duelResolveId) {
        const res = await fetch('http://127.0.0.1:8000/api/duels/resolve', {
          method: 'POST', 
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}` 
          },
          body: JSON.stringify({ duel_id: duelResolveId, defender_score: currentScore })
        });
        if (res.ok) {
            const result = await res.json();
            showNotif(`🛡️ Fin du combat ! Ton score : ${currentScore}%. Gagnant : ${result.winner} !`, "success");
        } else {
            showNotif("Erreur lors de la résolution du duel.", "error");
        }
      }
      
      setActiveQuiz(null); setDuelTargetEmail(null); setDuelResolveId(null); fetchData();
    }
  };

  const acceptChallenge = (duel: PendingDuel) => {
    setActiveQuiz(JSON.parse(duel.quiz_content));
    setDuelResolveId(duel.id); setCurrentIndex(0); setScore(0);
  };

  const rejectChallenge = async (duelId: number) => {
    await fetch(`http://127.0.0.1:8000/api/duels/reject/${duelId}`, { 
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    showNotif("Duel esquivé avec succès.", "success");
    fetchData();
  };

  if (loading) return <div className="text-center p-20 text-neon-purple animate-pulse font-bold tracking-widest uppercase text-xl">Initialisation de l'Arène...</div>;

  // ===== VUE IMMERSIVE : LE QCM DUEL =====
  if (activeQuiz) {
    const q = activeQuiz[currentIndex];
    return (
      <div className="w-full max-w-3xl mx-auto mt-10 animate-fade-in relative">
        
        {notification && (
          <div className={`fixed top-24 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-glass animate-slide-left border-l-4 ${notification.type === 'success' ? 'bg-neuro-dark border-neon-cyan text-white' : 'bg-red-500/10 border-red-500 text-red-400'}`}>
            <Bell size={20} /> <span className="font-bold text-sm tracking-wide">{notification.message}</span>
          </div>
        )}

        <div className="bg-neuro-card border-2 border-red-500/50 rounded-3xl p-10 shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-neuro-dark">
            <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${((currentIndex) / 10) * 100}%` }}></div>
          </div>
          
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <div className="bg-red-500/10 text-red-400 px-4 py-2 rounded-xl font-bold uppercase tracking-widest text-xs border border-red-500/30">
                {duelTargetEmail ? 'Phase Attaque' : 'Phase Défense'}
              </div>
              <button 
                onClick={handleSurrender} 
                className="text-[10px] font-black text-gray-500 hover:text-red-500 transition-colors uppercase tracking-widest flex items-center gap-1 bg-neuro-dark border border-neuro-border hover:border-red-500 px-3 py-2 rounded-lg"
              >
                <Flag size={12} /> Abandonner
              </button>
            </div>
            
            <div className="text-neon-cyan font-black text-xl bg-neuro-dark px-4 py-2 rounded-xl border border-neuro-border shadow-glass">
              {score} <span className="text-xs text-gray-500">PTS</span>
            </div>
          </div>

          <h3 className="text-2xl font-black text-white mb-10 leading-relaxed text-center">{q.question}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {q.options.map((opt, i) => (
              <button key={i} onClick={() => handleAnswer(opt)} className="p-6 text-center bg-neuro-dark border border-neuro-border rounded-2xl text-gray-300 hover:border-red-500 hover:bg-red-500/10 hover:text-white transition-all font-bold shadow-glass transform hover:-translate-y-1">
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ===== VUE STANDARD : L'ARÈNE =====
  return (
    <div className="w-full max-w-5xl mx-auto mt-10 animate-fade-in relative">
      
      {notification && (
        <div className={`fixed top-24 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-glass animate-slide-left border-l-4 ${notification.type === 'success' ? 'bg-neuro-dark border-neon-cyan text-white' : 'bg-red-500/10 border-red-500 text-red-400'}`}>
          <Bell size={20} /> <span className="font-bold text-sm tracking-wide">{notification.message}</span>
        </div>
      )}

      {themeModalVisible && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
          <div className="bg-neuro-dark border border-neon-purple rounded-3xl p-8 max-w-md w-full shadow-[0_0_40px_rgba(110,86,207,0.3)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white uppercase tracking-tighter">Choix de l'arme</h3>
              <button onClick={() => setThemeModalVisible(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
            </div>
            <p className="text-sm text-gray-400 mb-6">Sur quel thème précis veux-tu attaquer cette cible ? L'IA va générer un QCM technique.</p>
            <input type="text" placeholder="Ex: Programmation Go, Unity, ou Cybersécurité..." value={selectedTheme} onChange={(e) => setSelectedTheme(e.target.value)} className="w-full bg-neuro-card border border-neuro-border rounded-xl p-4 text-white mb-6 focus:border-neon-purple outline-none" autoFocus />
            <button onClick={confirmAndInitiate} className="w-full py-4 rounded-xl bg-neon-purple/20 border border-neon-purple text-neon-purple hover:bg-neon-purple hover:text-white transition-all font-black uppercase tracking-widest flex justify-center items-center gap-2"><Zap size={18} /> Lancer la génération</button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-8">
        <Swords className="text-neon-purple" size={32} />
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Arène de Duel</h2>
      </div>

      {pendingFriends.length > 0 && (
        <div className="mb-10 bg-neuro-dark/50 border border-neon-cyan/30 rounded-3xl p-6 animate-slide-up">
          <h3 className="text-sm font-black text-neon-cyan uppercase tracking-widest mb-4 flex items-center gap-2">
            <UserPlus size={18} /> Demandes d'Alliances
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingFriends.map(req => (
              <div key={req.id} className="flex items-center justify-between bg-neuro-card p-4 rounded-2xl border border-neuro-border shadow-glass">
                <div>
                  <p className="text-white font-bold">{req.sender_name}</p>
                  <p className="text-[10px] text-gray-500 uppercase font-bold">{req.sender_rank}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAcceptFriend(req.id)} className="p-2 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg hover:bg-green-500 hover:text-white transition-colors"><Check size={18} /></button>
                  <button onClick={() => handleRejectFriend(req.id)} className="p-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500 hover:text-white transition-colors"><X size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingDuels.length > 0 && (
        <div className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingDuels.map(duel => (
              <div key={duel.id} className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex justify-between items-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                <div>
                  <div className="flex items-center gap-2 text-red-400 mb-1">
                    <ShieldAlert size={16} />
                    <p className="text-[10px] font-black uppercase tracking-widest">Ennemi en approche</p>
                  </div>
                  <p className="font-bold text-white text-xl">{duel.challenger_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-red-400 font-bold bg-red-500/10 px-3 py-1 rounded-lg border border-red-500/20">{duel.wager} LP</span>
                  <button onClick={() => acceptChallenge(duel)} className="bg-red-500 hover:bg-red-400 text-white font-black text-xs uppercase px-5 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)]">Défendre</button>
                  <button onClick={() => rejectChallenge(duel.id)} className="p-3 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"><X size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {allies.length > 0 && (
        <div className="mb-12">
          <h3 className="text-lg font-black text-neon-cyan uppercase tracking-tighter mb-6 flex items-center gap-2">
            <Star size={24} className="text-neon-cyan" /> Mes Alliés
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allies.map((ally, index) => (
              <div key={index} className="bg-neuro-card border border-neon-cyan/30 rounded-3xl p-6 shadow-[0_0_20px_rgba(0,240,255,0.05)] relative group transition-all hover:border-neon-cyan">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-cyan to-transparent opacity-50"></div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">{ally.name}</h3>
                    <span className="text-[10px] font-black text-neon-cyan uppercase tracking-widest bg-neon-cyan/10 px-2 py-1 rounded-md inline-block mt-2">{ally.rank}</span>
                  </div>
                </div>
                <button onClick={() => openThemeModal(ally.email)} className="w-full py-3 rounded-xl bg-neon-purple/10 border border-neon-purple text-neon-purple hover:bg-neon-purple hover:text-white transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <Zap size={16} /> Défier
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-12">
        <h3 className="text-lg font-black text-gray-400 uppercase tracking-tighter mb-6 flex items-center gap-2">
          <Globe size={24} /> Réseau Global
        </h3>
        {players.length === 0 ? (
          <p className="text-gray-500 text-sm font-bold">Aucun autre opérateur détecté sur le réseau pour le moment.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {players.map((player, index) => (
              <div key={index} className="bg-neuro-card border border-neuro-border rounded-3xl p-6 shadow-glass relative group transition-all hover:border-gray-500">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gray-500 to-transparent opacity-50"></div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">{player.name}</h3>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-800 px-2 py-1 rounded-md inline-block mt-2">{player.rank}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => addFriend(player.email)} className="flex-1 py-3 rounded-xl bg-neuro-dark border border-neuro-border text-gray-400 hover:text-neon-cyan hover:border-neon-cyan transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase">
                    <UserPlus size={14} /> Allié
                  </button>
                  <button onClick={() => openThemeModal(player.email)} className="flex-[2] py-3 rounded-xl bg-neuro-dark border border-neuro-border text-gray-400 hover:text-neon-purple hover:border-neon-purple transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest">
                    <Zap size={16} /> Défier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialArena;