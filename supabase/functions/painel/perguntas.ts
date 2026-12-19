// Perguntas do briefing (mesma lista de TimeIA/painel/perguntas.js).
export type Secao = { id: string; titulo: string; campos: { k: string; l: string; dica?: string; rows?: number; obr?: boolean }[] };
export const SECOES: Secao[] = [
 {
  "id": "negocio",
  "titulo": "O negócio",
  "campos": [
   {
    "k": "marca",
    "l": "Nome da sua marca",
    "rows": 1,
    "obr": true
   },
   {
    "k": "instagram",
    "l": "@ do Instagram",
    "rows": 1,
    "dica": "Ex.: @suamarca"
   },
   {
    "k": "oQueFaz",
    "l": "O que a empresa faz",
    "dica": "Explique como se fosse para alguém que nunca ouviu falar.",
    "obr": true
   },
   {
    "k": "modelo",
    "l": "Modelo de negócio",
    "dica": "Loja física, loja online, prestação de serviço, fábrica…",
    "rows": 1
   },
   {
    "k": "cidade",
    "l": "Cidade e abrangência",
    "dica": "Onde fica e se atende só a região ou o Brasil todo.",
    "rows": 1
   },
   {
    "k": "produtos",
    "l": "Produtos e serviços, com preço aproximado",
    "dica": "Um por linha. Ex.: Limpeza de pele — R$ 180",
    "obr": true
   },
   {
    "k": "carroChefe",
    "l": "Carro-chefe (o que mais vende)",
    "rows": 2
   },
   {
    "k": "venderMais",
    "l": "O que você quer vender mais",
    "dica": "O produto ou serviço que vende pouco hoje e você gostaria de vender mais.",
    "rows": 2
   },
   {
    "k": "ticket",
    "l": "Ticket médio por venda",
    "rows": 1
   },
   {
    "k": "diferencial",
    "l": "Diferenciais em relação aos concorrentes",
    "dica": "Por que alguém deveria escolher você e não o concorrente?"
   },
   {
    "k": "historia",
    "l": "História: como e por que começou",
    "dica": "Pode contar do seu jeito. Isso vira conteúdo de conexão."
   }
  ]
 },
 {
  "id": "objetivos",
  "titulo": "Objetivos e datas",
  "campos": [
   {
    "k": "meta30",
    "l": "Meta para os primeiros 30 dias",
    "rows": 2
   },
   {
    "k": "meta90",
    "l": "Meta para os próximos 60 a 90 dias",
    "rows": 2
   },
   {
    "k": "expectativa",
    "l": "O que você espera das redes sociais"
   },
   {
    "k": "sazonalidade",
    "l": "Datas comerciais e meses fortes e fracos",
    "dica": "Ex.: Dia das Mães é o mais forte; janeiro é o mais fraco."
   },
   {
    "k": "datasEmpresa",
    "l": "Campanhas que já fazem e datas da empresa",
    "dica": "Aniversário da empresa, promoções fixas, eventos…",
    "rows": 2
   }
  ]
 },
 {
  "id": "publico",
  "titulo": "Público",
  "campos": [
   {
    "k": "clienteIdeal",
    "l": "Como é o seu cliente ideal",
    "dica": "Idade, homem ou mulher, classe social, rotina, onde mora.",
    "obr": true
   },
   {
    "k": "dores",
    "l": "Problemas que levam a pessoa a procurar você",
    "dica": "O que está incomodando ela quando decide comprar?"
   },
   {
    "k": "desejos",
    "l": "O que ela deseja e como a vida muda depois"
   },
   {
    "k": "objecoes",
    "l": "O que faz a pessoa hesitar antes de comprar",
    "dica": "Ex.: \"é caro\", \"vou pensar\", \"tenho medo de doer\"…"
   },
   {
    "k": "perguntas",
    "l": "Perguntas que os clientes sempre fazem",
    "dica": "Uma por linha. Viram conteúdo pronto."
   }
  ]
 },
 {
  "id": "marca",
  "titulo": "Marca e tom de voz",
  "campos": [
   {
    "k": "tom",
    "l": "Tom de voz e personalidade da marca",
    "dica": "Ex.: próximo e divertido, técnico e sério, acolhedor…"
   },
   {
    "k": "evitar",
    "l": "Palavras e assuntos que devemos evitar",
    "rows": 2
   },
   {
    "k": "restricoes",
    "l": "Restrições: o que não pode ser dito ou mostrado",
    "dica": "Regras do seu conselho profissional, antes e depois, preços, rostos de clientes…"
   },
   {
    "k": "provas",
    "l": "Provas: resultados, depoimentos, números",
    "dica": "Casos de clientes, avaliações, anos de mercado, quantidade de atendimentos…"
   }
  ]
 },
 {
  "id": "producao",
  "titulo": "Produção",
  "campos": [
   {
    "k": "quemAparece",
    "l": "Quem aparece nos conteúdos",
    "dica": "Você, a equipe, só o produto… Alguém tem vergonha de gravar?",
    "rows": 2
   },
   {
    "k": "disponibilidade",
    "l": "Disponibilidade para gravar",
    "dica": "Quais dias e quanto tempo por semana.",
    "rows": 2
   },
   {
    "k": "locais",
    "l": "Locais e recursos para gravar",
    "dica": "Espaço da empresa, equipamentos, produtos para mostrar…",
    "rows": 2
   },
   {
    "k": "formatos",
    "l": "Formatos que você gosta ou não gosta",
    "dica": "Vídeos falando, carrosséis, bastidores, trends…",
    "rows": 2
   }
  ]
 },
 {
  "id": "mercado",
  "titulo": "Mercado e referências",
  "campos": [
   {
    "k": "concorrentes",
    "l": "Principais concorrentes (com @)",
    "dica": "Um por linha. Ex.: @concorrente — o mais forte da cidade"
   },
   {
    "k": "referencias",
    "l": "Perfis que você admira e o que gosta em cada um (com @)",
    "dica": "Podem ser de qualquer área."
   },
   {
    "k": "jaFez",
    "l": "O que já fez de marketing: o que funcionou e o que não"
   },
   {
    "k": "agenciaAnterior",
    "l": "Já teve social media ou agência? Por que encerrou?",
    "rows": 2
   }
  ]
 },
 {
  "id": "vendas",
  "titulo": "Vendas",
  "campos": [
   {
    "k": "destinoLead",
    "l": "Para onde a pessoa vai depois de ver o post",
    "dica": "WhatsApp, link de agendamento, loja online, ir até a loja…",
    "rows": 2
   },
   {
    "k": "processoVendas",
    "l": "Como funciona a venda, do primeiro contato ao fechamento"
   },
   {
    "k": "origemClientes",
    "l": "De onde vêm os clientes hoje",
    "rows": 2
   }
  ]
 },
 {
  "id": "visual",
  "titulo": "Identidade visual",
  "campos": [
   {
    "k": "cores",
    "l": "Cores da marca",
    "rows": 1,
    "dica": "Pode ser o nome ou o código. Ex.: verde-escuro, #C9A227"
   },
   {
    "k": "estilo",
    "l": "Estilo visual que combina com a marca",
    "rows": 2,
    "dica": "Ex.: minimalista e claro, colorido e divertido, elegante e escuro"
   },
   {
    "k": "materiais",
    "l": "Link da logo e das fotos",
    "rows": 2,
    "dica": "Uma pasta do Google Drive, por exemplo, com acesso liberado para quem tem o link"
   }
  ]
 }
];
