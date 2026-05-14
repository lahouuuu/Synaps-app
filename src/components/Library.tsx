import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Zap, FileText, Database } from 'lucide-react';

interface Document {
  id: number;
  filename: string;
}

interface LibraryProps {
  userEmail: string;
  // --- NOUVEAU : On ajoute le badge de sécurité ---
  authToken: string; 
  onQuizStart: (flashcards: any[]) => void;
}

const Library: React.FC<LibraryProps> = ({ userEmail, authToken, onQuizStart }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  useEffect(() => {
    fetchLibrary();
    // On ajoute authToken dans les dépendances pour recharger si le token change
  }, [userEmail, authToken]);

  const fetchLibrary = async () => {
    try {
      // UTILISATION DU TOKEN : On présente le badge au serveur
      const res = await fetch(`http://127.0.0.1:8000/api/library/${userEmail}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error("Erreur de récupération de la bibliothèque :", err);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (documentId: number, filename: string) => {
    setGeneratingId(documentId);
    try {
      // UTILISATION DU TOKEN : Pour autoriser l'IA à analyser ce document spécifique
      const res = await fetch(`http://127.0.0.1:8000/api/library/quiz/${documentId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      const data = await res.json();
      
      if (res.ok && data.status === "success" && data.flashcards) {
        onQuizStart(data.flashcards);
      } else {
        alert("Erreur lors de la génération par l'IA.");
      }
    } catch (err) {
      alert("Impossible de contacter les serveurs neuronaux.");
    } finally {
      setGeneratingId(null);
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="text-center p-20 text-neon-cyan animate-pulse font-bold tracking-widest uppercase text-xl">
        Synchronisation de la base de données...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto mt-10 animate-fade-in relative">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-3">
          <Database className="text-neon-cyan" size={32} />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Banque de Données</h2>
        </div>
        
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-gray-500" size={18} />
          </div>
          <input 
            type="text" 
            placeholder="Rechercher un module..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neuro-dark/80 border border-neuro-border rounded-xl pl-12 pr-4 py-3 text-white focus:border-neon-cyan outline-none shadow-glass transition-all"
          />
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="bg-neuro-card border border-neuro-border rounded-3xl p-16 text-center shadow-glass flex flex-col items-center gap-4">
          <BookOpen size={64} className="text-gray-600 mb-4" />
          <h3 className="text-xl font-bold text-white">Ta bibliothèque est vide</h3>
          <p className="text-gray-400 max-w-md mx-auto">Tu n'as injecté aucun cours dans le réseau pour le moment. Va sur le Dashboard et glisse ton premier PDF !</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="bg-neuro-card border border-neuro-border rounded-3xl p-6 shadow-glass relative group transition-all hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,240,255,0.1)]">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-cyan to-transparent opacity-50"></div>
              
              <div className="flex items-start gap-4 mb-8">
                <div className="p-3 bg-neuro-dark rounded-xl border border-neuro-border text-neon-cyan">
                  <FileText size={24} />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-lg font-bold text-white truncate" title={doc.filename}>
                    {doc.filename.replace('.pdf', '').replace('.docx', '')}
                  </h3>
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1 inline-block">Archive extraite</span>
                </div>
              </div>

              <button 
                onClick={() => startQuiz(doc.id, doc.filename)}
                disabled={generatingId === doc.id}
                className={`w-full py-3 rounded-xl border transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest ${
                  generatingId === doc.id 
                    ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan cursor-wait animate-pulse'
                    : 'bg-neuro-dark border-neuro-border text-gray-300 hover:bg-neon-cyan/10 hover:border-neon-cyan hover:text-white'
                }`}
              >
                {generatingId === doc.id ? (
                  <>Génération IA...</>
                ) : (
                  <>
                    <Zap size={16} className={generatingId === doc.id ? '' : 'text-neon-cyan'} /> 
                    Réviser ce module
                  </>
                )}
              </button>
            </div>
          ))}
          
          {filteredDocs.length === 0 && searchQuery !== '' && (
            <div className="col-span-full text-center p-10 text-gray-500 font-bold uppercase tracking-widest">
              Aucun module ne correspond à cette recherche.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Library;