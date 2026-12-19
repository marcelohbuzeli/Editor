// E-mails enviados depois da compra. Um texto por produto; todos com a mesma moldura.
export type Produto = "time" | "editor" | "revelar" | "social" | "farol" | "radar" | "creditos";
export type Dados = {
  nome: string; email: string; produto: Produto;
  linkSenha?: string;      // conta nova: link para criar a senha
  appEditor: string; appRevelar: string; whatsapp: string;   // whatsapp: só números com DDI (vazio = sem botão)
  creditos?: number;
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const botao = (url: string, txt: string) =>
  `<p style="margin:16px 0 4px"><a href="${esc(url)}" style="display:inline-block;background:#141413;color:#ffffff;padding:13px 24px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px">${txt}</a></p>`;
const bloco = (titulo: string, corpo: string) =>
  `<div style="border-top:1px solid #e6e3dc;padding:22px 0"><h2 style="margin:0 0 8px;font-size:18px;line-height:1.3">${titulo}</h2>${corpo}</div>`;
const p = (t: string) => `<p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#3d3b36">${t}</p>`;

const NOME: Record<Produto, string> = {
  time: "Time de Marketing IA", editor: "Meu Editor", revelar: "Revelar", social: "Social Media IA", farol: "Farol", radar: "Radar", creditos: "Meu Editor",
};
// O que pedimos no briefing de cada serviço
const BRIEFING: Partial<Record<Produto, string>> = {
  time: "o que você vende e para quem, o @ do seu Instagram, a sua logo, cores e fotos, os seus concorrentes e o objetivo do momento",
  social: "o que você vende e para quem, o @ do seu Instagram, a sua logo, cores e fotos, e o objetivo do mês",
  farol: "o seu nicho, o produto que quer anunciar e os concorrentes que você acompanha",
  radar: "o seu nicho, o seu público e o @ do seu Instagram",
};

function editor(d: Dados) {
  return d.linkSenha
    ? p("É o seu editor de vídeo com IA, no navegador do computador ou do celular. Crie a sua senha para entrar:") + botao(d.linkSenha, "Criar minha senha") +
      p(`<span style="color:#77736a;font-size:13px">Por segurança, o botão vale por 1 hora. Se passar disso, toque nele mesmo assim: a página oferece o envio de um link novo. Depois, entre sempre com <b>${esc(d.email)}</b> e a sua senha.</span>`)
    : p(`Você já tem conta no Meu Editor com <b>${esc(d.email)}</b>. É só entrar com a senha de sempre. Se não lembrar, toque em “Esqueci a senha”.`) + botao(d.appEditor, "Abrir o Meu Editor");
}
const revelar = (d: Dados) => p("É o seu editor de fotos. Abre direto no navegador, sem senha e sem instalar nada. Guarde este link nos favoritos:") + botao(d.appRevelar, "Abrir o Revelar");
function briefing(d: Dados, servico: string) {
  const zap = d.whatsapp ? botao(`https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Oi! Acabei de comprar o ${NOME[d.produto]} e quero fazer o meu briefing.`)}`, "Fazer o meu briefing no WhatsApp") : "";
  return p(`${servico} Para começar, nossa equipe chama você no WhatsApp que você informou na compra.${zap ? " Se quiser adiantar, chame a gente:" : ""}`) + zap +
    p(`<span style="color:#77736a;font-size:13px">Já pode ir separando: ${BRIEFING[d.produto]}.</span>`);
}

export function montarEmail(d: Dados): { assunto: string; html: string; texto: string } {
  const nome = d.nome.trim().split(/\s+/)[0] ?? "";
  let assunto = `Sua compra do ${NOME[d.produto]} foi aprovada`, abre = "", partes = "";
  if (d.produto === "time") {
    assunto = "O seu Time de Marketing IA está pronto para começar";
    abre = "A sua compra foi aprovada. Você já pode usar os dois aplicativos, e nossa equipe cuida do resto.";
    partes = bloco("1. Meu Editor", editor(d)) + bloco("2. Revelar", revelar(d)) +
      bloco("3. Social Media, Farol e Radar", briefing(d, "Estes três são feitos pela nossa equipe e entregues para você."));
  } else if (d.produto === "editor") {
    if (d.linkSenha) assunto = "Crie a sua senha do Meu Editor";
    abre = "A sua compra do Meu Editor foi aprovada."; partes = bloco("O seu acesso", editor(d));
  } else if (d.produto === "revelar") {
    assunto = "O seu acesso ao Revelar"; abre = "A sua compra do Revelar foi aprovada."; partes = bloco("O seu acesso", revelar(d));
  } else if (d.produto === "creditos") {
    assunto = "Os seus créditos do Meu Editor foram liberados";
    abre = `Somamos ${d.creditos ?? 0} créditos de IA à sua conta. Eles não vencem.`; partes = bloco("Meu Editor", editor(d));
  } else {
    const s = { social: "O Social Media é feito pela nossa equipe: 12 conteúdos por mês, prontos para você aprovar e postar.",
      farol: "O Farol é feito pela nossa equipe: um estudo por mês dos anúncios que mais vendem no seu nicho.",
      radar: "O Radar é feito pela nossa equipe: toda semana, os áudios e as trends em alta para o seu nicho." }[d.produto];
    abre = `A sua compra do ${NOME[d.produto]} foi aprovada.`; partes = bloco("O próximo passo", briefing(d, s));
  }
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f4f2ec"><div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#141413;background:#ffffff">
<p style="margin:0 0 24px;font-size:14px;font-weight:600;color:#77736a">${NOME[d.produto]}</p>
<h1 style="margin:0 0 12px;font-size:26px;line-height:1.2">${nome ? `${esc(nome)}, boas-vindas!` : "Boas-vindas!"}</h1>
${p(abre)}<div style="height:16px"></div>${partes}
<p style="border-top:1px solid #e6e3dc;margin:0;padding-top:18px;font-size:12px;line-height:1.6;color:#77736a">Você recebeu este e-mail porque comprou o ${NOME[d.produto]} pela Kiwify. A garantia é de 7 dias. O recibo e o reembolso ficam no e-mail da Kiwify.</p>
</div></body></html>`;
  const texto = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g, "$2: $1").replace(/<\/(p|h1|h2|div)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, "\n\n").trim();
  return { assunto, html, texto };
}
