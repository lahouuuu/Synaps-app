import React, { useEffect, useState } from 'react';
import { Trophy, Crown, AlertOctagon } from 'lucide-react';

const Leaderboard: React.FC = () => {
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        // Récupération du badge JWT en mémoire
        const token = localStorage.getItem('synaps_token');

        const res = await fetch('http://127.0.0.1:8000/api/leaderboard', {
          headers: {
            'Authorization': `Bearer ${token}` // Présentation du badge au pare-feu
          }
        });

        if (!res.ok) {
          throw new Error("Accès refusé par le pare-feu. Badge invalide.");
        }

        const data = await res.json();

        // Bouclier anti-crash : on vérifie que c'est bien une liste avant d'autoriser l'affichage
        if (Array.isArray(data)) {
          setPlayers(data);
        } else {
          throw new Error("Données corrompues reçues du serveur.");
        }
      } catch (err: any) {
        setError(err.message || "Impossible de joindre le serveur Synaps.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) return <div className="text-center p-10 text-neon-cyan animate-pulse font-bold tracking-widest uppercase">Chargement du Ladder...</div>;

  return (
    <div className="w-full max-w-4xl mx-auto mt-10 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="text-neon-cyan" size={32} />
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Classement Mondial</h2>
      </div>

      {error ? (
        <div className="p-4 mb-6 bg-red-900/20 border border-red-500/50 rounded-xl text-red-400 flex items-center gap-3 animate-shake">
          <AlertOctagon size={20} />
          <span className="font-bold text-sm tracking-wider">{error}</span>
        </div>
      ) : (
        <div className="bg-neuro-card border border-neuro-border rounded-3xl overflow-hidden shadow-glass">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neuro-dark/50 border-b border-neuro-border">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Rang</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Opérateur</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Grade</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Points ELO</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player, index) => (
                <tr key={index} className="border-b border-neuro-border/30 hover:bg-white/5 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-neuro-dark border border-neuro-border font-black text-white group-hover:border-neon-cyan transition-colors">
                      {index === 0 ? <Crown size={16} className="text-yellow-400" /> : index + 1}
                    </div>
                  </td>
                  <td className="p-5 font-bold text-white">{player.name}</td>
                  <td className="p-5">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full border ${
                      player.rank === 'Singularity' ? 'border-neon-purple text-neon-purple bg-neon-purple/10' : 
                      'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                    }`}>
                      {player.rank}
                    </span>
                  </td>
                  <td className="p-5 text-right font-mono font-bold text-neon-cyan">{player.elo} LP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;