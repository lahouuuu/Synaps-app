import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, Loader2, Target, ShieldAlert, X } from 'lucide-react';

interface UploadZoneProps {
  onDataReceived: (flashcards: any[]) => void;
  authToken: string;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onDataReceived, authToken }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // --- NOUVEAU : GESTION D'ERREUR CYBERPUNK ---
  const [errorMsg, setErrorMsg] = useState<string | null>(null); 
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (selectedFile: File) => {
    setErrorMsg(null); // On réinitialise l'erreur à chaque nouvel essai
    const isValidExtension = selectedFile.name.endsWith('.pdf') || selectedFile.name.endsWith('.docx') || selectedFile.name.endsWith('.txt');

    if (isValidExtension) {
      setFile(selectedFile);
      setIsProcessing(true);

      const formData = new FormData();
      formData.append('file', selectedFile);

      try {
        const response = await fetch('http://127.0.0.1:8000/api/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${authToken}` 
          },
          body: formData, 
        });

        // --- NOUVEAU : GESTION DU RATE LIMITING ---
        if (response.status === 429) {
            setErrorMsg("Pare-feu activé : Vous avez envoyé trop de documents. Laissez le processeur refroidir.");
            setFile(null);
            setIsProcessing(false);
            return;
        }

        const data = await response.json();

        if (data.status === "success" && data.flashcards) {
          onDataReceived(data.flashcards);
          setIsProcessing(false);
        } else {
          // --- REMPLACEMENT DU ALERT() ---
          setErrorMsg(data.message || "Impossible de générer les cartes neuronales.");
          setFile(null);
          setIsProcessing(false);
        }
        
      } catch (error) {
        console.error("Erreur :", error);
        setErrorMsg("Connexion au serveur Python perdue. Vérifiez l'alimentation du noyau.");
        setFile(null);
        setIsProcessing(false);
      }

    } else {
      setErrorMsg("Format non reconnu. Protocoles acceptés : PDF, DOCX, TXT.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) handleFile(e.target.files[0]);
  };

  return (
    <div className="mb-12 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 shadow-neon-cyan-sm text-neon-cyan">
          <Target size={24} />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Injection de Connaissances</h2>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileInput} accept=".pdf,.docx,.txt" className="hidden" />

      {/* --- NOUVEAU : L'ALERTE VISUELLE CYBERPUNK --- */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-900/20 border border-red-500/50 flex items-start gap-4 animate-shake relative">
          <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
            <ShieldAlert size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-red-400 font-bold text-sm uppercase tracking-wider mb-1">Alerte Sécurité</h3>
            <p className="text-red-200/80 text-sm">{errorMsg}</p>
          </div>
          <button 
            onClick={() => setErrorMsg(null)}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center p-16 border-2 rounded-3xl transition-all duration-500 bg-neuro-card backdrop-blur-neuro min-h-[300px] cursor-pointer shadow-glass
          ${isDragging ? 'border-neon-cyan bg-neon-cyan/5 shadow-neon-cyan-sm' : 'border-neuro-border'}
          ${file && !isProcessing ? 'border-neon-purple bg-neon-purple/5 shadow-neon-purple-sm' : 'hover:border-neon-indigo/50 hover:bg-neuro-bg/50'}
          ${errorMsg ? 'border-red-500/50 hover:border-red-500/80' : ''}`} // Bordure rouge en cas d'erreur
        onClick={() => !file && !isProcessing && fileInputRef.current?.click()}
      >

        {isProcessing && (
          <div className="flex flex-col items-center gap-6 animate-pulse text-center">
            <Loader2 size={64} className="text-neon-cyan animate-spin" />
            <div className="flex flex-col gap-2">
              <p className="text-2xl font-bold text-white">Analyse Neuronale v4.1...</p>
              <p className="text-gray-400 max-w-sm">Extraction des concepts et génération de 20 questions pour : <span className="text-neon-cyan font-mono">{file?.name}</span></p>
            </div>
          </div>
        )}

        {!isProcessing && file && (
          <div className="flex flex-col items-center text-center gap-6">
            <div className="p-5 rounded-full bg-neon-purple/10 border border-neon-purple/30 shadow-neon-purple-sm text-neon-purple">
              <CheckCircle size={64} />
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-2xl font-bold text-white">Fiche Générée avec Succès !</p>
              <p className="text-gray-400 font-mono text-sm border bg-neuro-dark/50 border-neuro-border px-4 py-1.5 rounded-lg">{file.name}</p>
            </div>
            <button onClick={(e) => {e.stopPropagation(); setFile(null); onDataReceived([]);}} className="text-gray-500 hover:text-white underline underline-offset-4 transition-colors">
              Traiter un autre document
            </button>
          </div>
        )}

        {!isProcessing && !file && (
          <>
            <div className={`p-5 rounded-full mb-6 transition-all duration-300 ${isDragging ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-neuro-panel text-gray-500'}`}>
              <UploadCloud size={64} />
            </div>
            <p className="text-2xl font-bold mb-3 text-white text-center">
              {isDragging ? 'Relâche pour initier la connexion...' : 'Glisse tes cours ici'}
            </p>
            <p className="text-base text-gray-400 mb-8 text-center max-w-md leading-relaxed">
              Glisse un fichier <span className="text-neon-cyan font-semibold">PDF, DOCX ou TXT</span>. Notre IA générera instantanément tes 20 questions hybrides.
            </p>
            <div className="flex items-center gap-2 bg-neuro-panel hover:bg-gray-800 border border-neuro-border px-6 py-2.5 rounded-xl text-gray-300 text-sm font-semibold transition-colors">
              <FileText size={18} className="text-neon-indigo" />
              Parcourir les fichiers
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UploadZone;