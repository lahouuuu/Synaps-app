import React, { useState, useEffect } from 'react';
import { Backpack, BrainCircuit, XCircle, CheckCircle, Trash2 } from 'lucide-react';

interface Mistake {
  id: number;
  question: string;
  expected_answer: string;
  user_answer: string;
  feedback: string;
}

interface InventoryProps {
  userEmail: string;
  // --- NOUVEAU : Le badge de sécurité est requis ---
  authToken: string;
}

const Inventory: React.FC<InventoryProps> = ({ userEmail, authToken }) => {
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMistakes();
  }, [userEmail, authToken]);

  const fetchMistakes = async () => {
    try {
      // UTILISATION DU TOKEN : Vérification d'identité pour accéder au sac à dos
      const res = await fetch(`http://127.0.0.1:8000/api/inventory/${userEmail}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setMistakes(data);
      }
    } catch (err) {
      console.error("Erreur de récupération de l'inventaire :", err);
    } finally {
      setLoading(false);
    }
  };

  const resolveMistake = async (id: number) => {
    try {
      // UTILISATION DU TOKEN : Seul le propriétaire peut supprimer une erreur
      const res = await fetch(`http://127.0.0.1:8000/api/inventory/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (res.ok) {
        setMistakes(prev => prev.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error("Erreur lors de la suppression de l'erreur :", err);
    }
  };

  if (loading) {
    return (
      <div className="text-center p-20 text-neon-purple animate-pulse font-bold tracking-widest uppercase text-xl">
        Scan du sac à dos en cours...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto mt-10 animate-fade-in relative">
      
      <div className="flex items-center gap-3 mb-10">
        <Backpack className="text-neon-purple" size={32} />
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Sac à dos (Erreurs)</h2>
      </div>

      {mistakes.length === 0 ? (
        <div className="bg-neuro-card border border-neuro-border rounded-3xl p-16 text-center shadow-glass flex flex-col items-center gap-4">
          <BrainCircuit size={64} className="text-gray-600 mb-4" />
          <h3 className="text-xl font-bold text-white">Ton sac à dos est vide</h3>
          <p className="text-gray-400 max-w-md mx-auto">Toutes tes erreurs ont été assimilées. Tes synapses sont parfaitement synchronisées.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mistakes.map((mistake) => (
            <div key={mistake.id} className="bg-neuro-card border border-neuro-border rounded-3xl p-6 shadow-glass relative group transition-all hover:border-neon-purple">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-purple to-transparent opacity-50"></div>
              
              <div className="mb-6">
                <span className="text-[10px] font-black text-neon-purple uppercase tracking-widest mb-2 block">Détail de la faille</span>
                <h3 className="text-lg font-bold text-white leading-tight">{mistake.question}</h3>
              </div>

              <div className="space-y-3">
                <div className="bg-neuro-dark/50 rounded-xl p-3 border border-red-500/10">
                  <div className="flex items-center gap-2 mb-1 text-red-400">
                    <XCircle size={14} />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Ta réponse</span>
                  </div>
                  <p className="text-sm text-gray-300 italic">"{mistake.user_answer}"</p>
                </div>

                <div className="bg-neuro-dark/50 rounded-xl p-3 border border-green-500/10">
                  <div className="flex items-center gap-2 mb-1 text-green-400">
                    <CheckCircle size={14} />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Attendu</span>
                  </div>
                  <p className="text-sm text-gray-300">"{mistake.expected_answer}"</p>
                </div>
                
                {mistake.feedback && (
                  <p className="text-xs text-neon-cyan/80 pt-2 border-t border-neuro-border/50">
                    <span className="font-bold">IA:</span> {mistake.feedback}
                  </p>
                )}
              </div>

              <button 
                onClick={() => resolveMistake(mistake.id)}
                className="mt-6 w-full py-3 rounded-xl bg-neuro-dark border border-neuro-border text-gray-400 hover:text-white hover:border-neon-purple hover:bg-neon-purple/20 transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest"
              >
                <Trash2 size={16} />
                J'ai compris, effacer...
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Inventory;