import React from 'react';
import { Shield, Activity, TrendingUp, BookOpen } from 'lucide-react';

interface DashboardProps {
  userEmail: string;
  userRank: string;
  userElo: number;
  stats: {
    total_sessions: number;
    avg_precision: number;
    total_synapses: number;
  };
}

const Dashboard: React.FC<DashboardProps> = ({ userEmail, userRank, userElo, stats }) => {
  const progressPercentage = Math.min((userElo / 2000) * 100, 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
      
      {/* Carte Grade */}
      <div className="bg-gradient-to-br from-neuro-card to-neon-purple/5 border border-neon-purple/30 p-6 rounded-3xl shadow-glass relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-all">
          <Shield size={120} className="text-neon-purple" />
        </div>
        <div className="relative z-10">
          <span className="text-[10px] font-black text-neon-purple uppercase tracking-widest">Ton Grade</span>
          <div className="text-2xl font-black text-white mt-1">{userRank}</div>
          <div className="text-xs text-gray-500 mt-1 font-mono">{userEmail}</div>
          <div className="flex items-center gap-3 mt-4">
            <div className="h-2 flex-1 bg-neuro-dark/80 rounded-full overflow-hidden border border-neuro-border/50">
              <div className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan transition-all" style={{ width: `${progressPercentage}%` }}></div>
            </div>
            <span className="text-xs text-neon-cyan font-bold font-mono">{userElo} LP</span>
          </div>
        </div>
      </div>

      {/* Carte Sessions Réelles */}
      <div className="bg-neuro-card border border-neuro-border p-6 rounded-3xl shadow-glass flex flex-col justify-between hover:border-neon-cyan/40 transition-all">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-neon-cyan/10 text-neon-cyan"><Activity size={20} /></div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sessions</span>
        </div>
        <div className="text-4xl font-black text-white mt-2">{stats.total_sessions}</div>
      </div>

      {/* Carte Précision Réelle */}
      <div className="bg-neuro-card border border-neuro-border p-6 rounded-3xl shadow-glass flex flex-col justify-between hover:border-neon-indigo/40 transition-all">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-neon-indigo/10 text-neon-indigo"><TrendingUp size={20} /></div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Précision</span>
        </div>
        <div className="text-4xl font-black text-white mt-2">{stats.avg_precision}%</div>
      </div>

      {/* Carte Synapses Réelles */}
      <div className="bg-neuro-card border border-neuro-border p-6 rounded-3xl shadow-glass flex flex-col justify-between hover:border-green-400/40 transition-all">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-green-400/10 text-green-400"><BookOpen size={20} /></div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Synapses</span>
        </div>
        <div className="text-4xl font-black text-white mt-2">{stats.total_synapses}</div>
      </div>

    </div>
  );
};

export default Dashboard;