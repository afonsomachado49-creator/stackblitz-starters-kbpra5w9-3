"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<string>("");

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert("Por favor, selecione um PDF!");

    setLoading(true);
    setResultado("O Tribunal90 está processando seu documento com IA...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/estudar", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      
      if (data.error) {
        setResultado(`Erro: ${data.error}`);
      } else {
        setResultado(data.resultado);
      }
    } catch (err) {
      setResultado("Ocorreu um erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <main className="min-h-screen bg-slate-50 p-8 flex flex-col items-center font-sans">
      <div className="max-w-2xl w-full space-y-8">
        
        {/* Cabeçalho */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Tribunal90</h1>
          <p className="text-slate-500">Suba seu PDF e deixe a IA criar seu cronograma e simulados.</p>
        </div>

        {/* Formulário de Upload */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-slate-900">Enviar Material</h2>
            <p className="text-sm text-slate-500">Selecione um arquivo PDF de até 10MB</p>
          </div>
          <form onSubmit={handleUpload} className="space-y-4">
            <input 
              type="file" 
              accept=".pdf" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              disabled={loading}
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-slate-200 rounded-lg p-2"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 text-white hover:bg-slate-800 h-10 px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Gerando..." : "Gerar Material de Estudos"}
            </button>
          </form>
        </div>

        {/* Tela de Exibição do Resultado */}
        {resultado && (
          <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Seu Cronograma Gerado</h2>
            <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
              {resultado}
            </pre>
          </div>
        )}

      </div>
    </main>
  );
}