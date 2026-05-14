import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Ban, CheckCircle, Search, AlertOctagon, Terminal, RefreshCw } from 'lucide-react';

interface AdminDashboardProps {
  authToken: string;
  adminEmail: string;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  rank: string;
  role: string;
  is_banned: boolean;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ authToken, adminEmail }) => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/admin/users', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        setUsers(await response.json());
      } else {
        setError("Accès refusé ou session expirée.");
      }
    } catch (err) {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/admin/logs', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
      }
    } catch (err) {
      console.error("Erreur récupération logs");
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchLogs();
  }, []);

  const toggleBan = async (userId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/ban/${userId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, is_banned: !currentStatus } : u));
      } else {
        const data = await response.json();
        alert(data.detail || "Erreur lors de la modération.");
      }
    } catch (err) {
      alert("Erreur de connexion avec le serveur.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in space-y-8">
      {/* HEADER ADMIN */}
      <div className="bg-neuro-card border border-orange-500/30 rounded-3xl p-8 relative overflow-hidden shadow-[0_0_40px_rgba(249,115,22,0.1)]">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-red-500 to-orange-500"></div>
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-white tracking-tight">Poste de Commandement</h2>
            <p className="text-orange-400/80 font-mono text-sm">Niveau d'accréditation : MAXIMUM ({adminEmail})</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-900/20 border border-red-500 rounded-xl text-red-400 flex items-center gap-3">
          <AlertOctagon size={20} /> {error}
        </div>
      )}

      {/* BOÎTE NOIRE - LOGS SYSTÈME */}
      <div className="bg-neuro-card border border-neuro-border rounded-3xl p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Terminal className="text-green-400" size={24} />
            <h3 className="text-xl font-bold text-white">Moniteur de Sécurité (Boîte Noire)</h3>
          </div>
          <button 
            onClick={fetchLogs} 
            disabled={loadingLogs}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold rounded-lg transition-colors border border-gray-600"
          >
            <RefreshCw size={14} className={loadingLogs ? "animate-spin" : ""} />
            Rafraîchir
          </button>
        </div>
        
        <div className="bg-black/80 border border-gray-800 rounded-xl p-4 h-48 overflow-y-auto font-mono text-xs text-green-400/80 shadow-inner">
          {logs.length === 0 ? (
            <p className="text-gray-600 italic">En attente de données...</p>
          ) : (
            logs.map((log, idx) => {
              let colorClass = "text-green-400/80";
              if (log.includes("ERROR") || log.includes("CRITIQUE")) colorClass = "text-red-400";
              if (log.includes("WARNING") || log.includes("Alerte")) colorClass = "text-yellow-400";
              
              return (
                <div key={idx} className={`mb-1 ${colorClass} break-words`}>
                  <span className="text-gray-500 select-none">{'> '}</span>{log}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* GESTION DES UTILISATEURS */}
      <div className="bg-neuro-card border border-neuro-border rounded-3xl p-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <Users className="text-neon-cyan" size={24} />
            <h3 className="text-2xl font-bold text-white">Registre des Opérateurs</h3>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un ID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neuro-dark border border-neuro-border text-white text-sm rounded-xl pl-10 pr-4 py-2.5 focus:border-neon-cyan outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-500 animate-pulse">Chargement des données chiffrées...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neuro-border text-gray-500 text-xs uppercase tracking-wider">
                  <th className="pb-4 pl-4">Opérateur</th>
                  <th className="pb-4">Email</th>
                  <th className="pb-4">Rôle</th>
                  <th className="pb-4">Statut</th>
                  <th className="pb-4 text-right pr-4">Action Sécurité</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filteredUsers.map(user => (
                  <tr key={user.id} className="border-b border-neuro-border/50 hover:bg-white/5 transition-colors">
                    <td className="py-4 pl-4 font-bold text-white">{user.name}</td>
                    <td className="py-4 text-gray-400 font-mono text-xs">{user.email}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4">
                      {user.is_banned ? (
                        <span className="flex items-center gap-1.5 text-red-500 font-bold text-xs"><Ban size={14}/> Suspendu</span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-green-500 font-bold text-xs"><CheckCircle size={14}/> Actif</span>
                      )}
                    </td>
                    <td className="py-4 text-right pr-4">
                      {user.role !== 'admin' && (
                        <button 
                          onClick={() => toggleBan(user.id, user.is_banned)}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${user.is_banned ? 'bg-neuro-dark border border-gray-600 text-gray-300 hover:bg-gray-800' : 'bg-red-500/10 border border-red-500/50 text-red-400 hover:bg-red-500/20'}`}
                        >
                          {user.is_banned ? 'Réhabiliter' : 'Bannir'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;