import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

// Inicializa o banco de dados com as variáveis que salvamos no arquivo secreto
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    // Processamento do texto do PDF
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const textoDoPDF = buffer.toString("utf-8");

    // Chamada da Inteligência Artificial (Corrigido para GoogleGenerativeAI e modelo 1.5)
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const promptSystem = `Você é o assistente oficial do aplicativo Tribunal90. Gere um cronograma estruturado e dicas de estudo baseando-se estritamente no texto fornecido.`;

    const result = await model.generateContent([promptSystem, textoDoPDF]);
    const respostaTexto = result.response.text();

    // Retorna a resposta de sucesso para a sua tela do Tribunal90
    return NextResponse.json({ texto: respostaTexto });

  } catch (error: any) {
    console.error("Erro interno na rota:", error);
    return NextResponse.json({ error: error.message || "Erro interno do servidor." }, { status: 500 });
  }
}

