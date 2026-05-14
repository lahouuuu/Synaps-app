import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, LogOut, Shield } from 'lucide-react'; // Ajout de l'icône Shield
import Dashboard from './components/Dashboard';
import UploadZone from './components/UploadZone';
import Flashcard from './components/Flashcard';
import Auth from './components/Auth';
import Leaderboard from './components/Leaderboard';
import Inventory from './components/Inventory';
import SocialArena from './components/SocialArena';
import Library from './components/Library';
import AdminDashboard from './components/AdminDashboard'; // Import manquant ajouté

const App: React.FC = () => {
  const [aiFlashcards, setAiFlashcards] = useState<any[]>([]);
  
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('synaps_auth') === 'true');
  const [view, setView] = useState<'home' | 'leaderboard' | 'inventory' | 'arena' | 'library' | 'admin'>(() => 
    (localStorage.getItem('synaps_view') as any) || 'home'
  );
  
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('synaps_userName') || '');
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem('synaps_userEmail') || '');
  const [userRank, setUserRank] = useState<string>(() => localStorage.getItem('synaps_userRank') || 'Simple Synapse');
  const [userElo, setUserElo] = useState<number>(() => parseInt(localStorage.getItem('synaps_userElo') || '1000'));
  
  // LE ROLE EST MAINTENANT SAUVEGARDÉ ICI
  const [userRole, setUserRole] = useState<string>(() => localStorage.getItem('synaps_userRole') || 'user');
  
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('synaps_token'));
  
  const [stats, setStats] = useState({ total_sessions: 0, avg_precision: 0, total_synapses: 0 });
  const [incomingDuels, setIncomingDuels] = useState<any[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('synaps_auth', 'true');
      localStorage.setItem('synaps_userName', userName);
      localStorage.setItem('synaps_userEmail', userEmail);
      localStorage.setItem('synaps_userRank', userRank);
      localStorage.setItem('synaps_userElo', userElo.toString());
      localStorage.setItem('synaps_userRole', userRole); // Sauvegarde du rôle
      if (authToken) localStorage.setItem('synaps_token', authToken);
    }
  }, [isAuthenticated, userName, userEmail, userRank, userElo, userRole, authToken]);

  useEffect(() => {
    localStorage.setItem('synaps_view', view);
  }, [view]);

  const handleLogout = () => {
    localStorage.clear(); 
    window.location.reload(); 
  };

  const fetchUserStats = useCallback(async (email: string, token: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/user/stats/${email}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) { 
      console.error("Erreur stats:", err); 
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && userEmail && authToken) {
      fetchUserStats(userEmail, authToken);
      const checkDuels = () => {
        fetch(`http://127.0.0.1:8000/api/duels/pending/${userEmail}`, { headers: { 'Authorization': `Bearer ${authToken}` } })
          .then(res => res.json())
          .then(data => { if (Array.isArray(data)) setIncomingDuels(data); })
          .catch(err => console.error(err));
      };
      checkDuels(); 
      const interval = setInterval(checkDuels, 10000); 
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, userEmail, authToken, fetchUserStats]);

  const dismissDuel = async (duelId: number) => {
    if (!authToken) return;
    try {
      await fetch(`http://127.0.0.1:8000/api/duels/reject/${duelId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
      setIncomingDuels(prev => prev.filter(d => d.id !== duelId));
    } catch (err) { console.error(err); }
  };

  const handleLibraryQuizStart = (flashcards: any[]) => {
    setAiFlashcards(flashcards);
    setView('home'); 
    setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 100);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neuro-bg relative">
        {/* MISE A JOUR : Auth prend maintenant le role en compte */}
        <Auth onLoginSuccess={(name, email, rank, elo, token, role) => {
          setUserName(name); 
          setUserEmail(email); 
          setUserRank(rank); 
          setUserElo(elo); 
          setAuthToken(token); 
          setUserRole(role); 
          setIsAuthenticated(true);
        }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col animate-fade-in selection:bg-neon-cyan/30 selection:text-white relative">
      
      {/* POPUP DUELS */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {incomingDuels.map(duel => (
          <div key={duel.id} className="bg-neuro-dark border border-red-500 rounded-xl p-5 shadow-[0_0_30px_rgba(239,68,68,0.3)] flex flex-col gap-2 w-80">
            <div className="flex items-center gap-2 text-red-400 mb-1">
              <ShieldAlert size={20} />
              <span className="font-black text-sm uppercase tracking-widest">ALERTE DÉFI !</span>
            </div>
            <p className="text-white text-sm font-bold">{duel.challenger_name} <span className="text-gray-400 font-normal">tente de te voler</span> <span className="text-red-400">{duel.wager} LP</span>.</p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => { setView('arena'); setIncomingDuels([]); }} className="flex-1 bg-red-500 hover:bg-red-400 text-white text-xs font-bold py-2.5 rounded-lg uppercase">Combattre</button>
              <button onClick={() => dismissDuel(duel.id)} className="px-4 border border-gray-600 text-gray-400 hover:text-white rounded-lg text-xs font-bold uppercase">Esquiver</button>
            </div>
          </div>
        ))}
      </div>

      <header className="border-b border-neuro-border bg-neuro-dark/60 backdrop-blur-xl sticky top-0 z-50 shadow-glass">
        <div className="max-w-7xl mx-auto flex justify-between items-center p-5">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan via-neon-indigo to-neon-purple tracking-tighter">synaps</h1>
          </div>
          
          <nav className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
            <button onClick={() => setView('arena')} className={`whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border ${view === 'arena' ? 'bg-red-500/20 text-red-400 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'text-gray-400 border-neuro-border hover:text-white'}`}>⚔️ Arène</button>
            <button onClick={() => setView('library')} className={`whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border ${view === 'library' ? 'bg-green-500/20 text-green-400 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'text-gray-400 border-neuro-border hover:text-white'}`}>📚 Bibliothèque</button>
            <button onClick={() => setView('inventory')} className={`whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border ${view === 'inventory' ? 'bg-neon-purple text-white border-neon-purple shadow-[0_0_15px_rgba(110,86,207,0.4)]' : 'text-gray-400 border-neuro-border hover:text-white'}`}>🎒 Sac à dos</button>
            <button onClick={() => setView('leaderboard')} className={`whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border ${view === 'leaderboard' ? 'bg-neon-cyan text-black border-neon-cyan shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'text-gray-400 border-neuro-border hover:text-white'}`}>🏆 Classement</button>
            <button onClick={() => setView('home')} className={`whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border ${view === 'home' ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]' : 'text-gray-400 border-neuro-border hover:text-white'}`}>🏠 Dashboard</button>

            {/* LE BOUTON ADMIN EST PHYSIQUEMENT PRÉSENT ICI */}
            {userRole === 'admin' && (
              <button onClick={() => setView('admin')} className={`flex items-center gap-2 whitespace-nowrap text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border transition-all duration-300 ml-2 ${view === 'admin' ? 'bg-orange-500/20 text-orange-400 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]' : 'text-orange-500/50 border-orange-500/30 hover:text-orange-400 hover:border-orange-500'}`}>
                <Shield size={14} /> Admin
              </button>
            )}

            <div className="hidden lg:flex flex-col items-end ml-2 border-l border-neuro-border pl-4">
              <span className="text-[10px] uppercase text-gray-500 font-bold">{userRole === 'admin' ? 'Superviseur' : 'Opérateur'}</span>
              <span className="text-sm font-bold text-white truncate max-w-[100px]">{userName}</span>
            </div>
            
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-2 hidden sm:block ml-2" title="Se déconnecter">
              <LogOut className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full p-6 pt-10 pb-24">
        {view === 'leaderboard' && <Leaderboard />}
        {view === 'inventory' && <Inventory userEmail={userEmail} authToken={authToken!} />}
        {view === 'arena' && <SocialArena userEmail={userEmail} authToken={authToken!} />}
        {view === 'library' && <Library userEmail={userEmail} authToken={authToken!} onQuizStart={handleLibraryQuizStart} />}
        
        {/* L'ECRAN ADMIN */}
        {view === 'admin' && userRole === 'admin' && <AdminDashboard authToken={authToken!} adminEmail={userEmail} />}
        
        {view === 'home' && (
          <>
            <Dashboard userEmail={userEmail} userRank={userRank} userElo={userElo} stats={stats} />
            <div className="h-px bg-gradient-to-r from-transparent via-neuro-border to-transparent my-16"></div>
            <UploadZone onDataReceived={setAiFlashcards} authToken={authToken!} />
            
            {aiFlashcards.length > 0 && (
              <div className="animate-slide-up">
                <div className="h-px bg-gradient-to-r from-transparent via-neuro-border to-transparent my-16"></div>
                <Flashcard 
                  cards={aiFlashcards} 
                  userEmail={userEmail} 
                  authToken={authToken!}
                  onRankUpdate={(newRank, newElo) => {
                    setUserRank(newRank);
                    setUserElo(newElo);
                    if (authToken) fetchUserStats(userEmail, authToken);
                  }}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;