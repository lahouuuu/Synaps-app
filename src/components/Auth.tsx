import React, { useState } from 'react';
import { Mail, Lock, User, ShieldCheck, Zap, BrainCircuit, ArrowRight } from 'lucide-react';

interface AuthProps {
  onLoginSuccess: (name: string, email: string, rank: string, elo: number, token: string, role: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      // LA CORRECTION EST ICI : On intercepte le code 429 avant de lire le JSON
      if (response.status === 429) {
        setError("🛡️ Pare-feu activé : Votre IP est bloquée (Force Brute). Attendez 1 minute.");
        setLoading(false);
        return;
      }
      
      const data = await response.json();
      
      if (response.ok) {
        onLoginSuccess(data.user_name, email, data.rank, data.elo, data.access_token, data.role || 'user');
      } else {
        // On cherche 'detail' (FastAPI) ou 'error' (SlowAPI)
        setError(data.detail || data.error || 'Erreur de connexion');
      }
    } catch (err) {
      setError('Impossible de joindre le serveur Synaps');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      
      if (response.status === 429) {
        setError("🛡️ Pare-feu activé : Votre IP est bloquée. Attendez 1 minute.");
        setLoading(false);
        return;
      }
      
      const data = await response.json();
      
      if (response.ok) {
        onLoginSuccess(data.user_name, email, data.rank, 1000, data.token || data.access_token, "user");
      } else {
        setError(data.detail || data.error || "Erreur lors de l'inscription");
      }
    } catch (err) {
      setError('Impossible de joindre le serveur Synaps');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-neuro-bg overflow-hidden relative">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-purple/10 rounded-full blur-[120px] animate-pulse delay-700"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-neuro-card backdrop-blur-2xl border border-neuro-border rounded-[2.5rem] p-10 shadow-glass relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-neon-cyan via-neon-indigo to-neon-purple"></div>
          
          <div className="text-center mb-10">
            <div className="inline-flex p-4 rounded-2xl bg-white/5 border border-white/10 mb-6 shadow-inner">
              <BrainCircuit className="text-neon-cyan w-10 h-10" />
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter mb-2">SYNAPS</h2>
            <p className="text-gray-500 text-sm font-medium uppercase tracking-widest">Système de Maillage Neuronal</p>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-5">
            {!isLogin && (
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-neon-cyan transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Nom de l'Opérateur"
                  className="w-full bg-neuro-dark/50 border border-neuro-border text-white text-sm rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan outline-none transition-all placeholder:text-gray-600"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-neon-cyan transition-colors">
                <Mail size={18} />
              </div>
              <input
                type="email"
                placeholder="Email ID"
                className="w-full bg-neuro-dark/50 border border-neuro-border text-white text-sm rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan outline-none transition-all placeholder:text-gray-600"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-neon-cyan transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                placeholder="Code d'Accès"
                className="w-full bg-neuro-dark/50 border border-neuro-border text-white text-sm rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan outline-none transition-all placeholder:text-gray-600"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold animate-shake">
                <ShieldCheck size={16} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-neuro-bg font-black py-4 rounded-2xl hover:bg-neon-cyan transition-all duration-300 flex items-center justify-center gap-2 group shadow-glass disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-neuro-bg border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Synchronisation' : "Initialiser l'Interface"}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-neuro-border text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <Zap size={14} className="text-neon-indigo" />
              {isLogin ? "Besoin d'un nouvel ID ? S'inscrire" : "Accès existant ? Se connecter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;