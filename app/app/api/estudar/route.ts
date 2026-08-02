import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

// Inicializa o banco de dados com as variáveis que salvamos no arquivo secreto
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");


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

    // Chamada da Inteligência Artificial
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const promptSystem = `Você é o assistente oficial do aplicativo Tribunal90. 
    Gere um cronograma estruturado e dicas de estudo baseando-se estritamente neste texto: ${textoDoPDF}`;

    const result = await model.generateContent([promptSystem, textodoPDF]);
    const respostaTexto =result.response.text();

    // 💾 NOVO: Comando que salva o histórico gerado direto na tabela do Supabase
    const { error: dbError } = await supabase
      .from("historico_estudos")
      .insert([
        {
          titulo_pdf: file.name,
          conteudo_gerado: respostaTexto,
          // Nota: Em um app completo usaríamos o ID real do usuário logado, 
          // aqui usaremos um ID temporário fixo para validar seu banco pessoal!
          user_id: "00000000-0000-0000-0000-000000000000" 
        }
      ]);

    if (dbError) {
      console.error("Erro ao salvar no banco:", dbError);
    }

    return NextResponse.json({ resultado: respostaTexto });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
