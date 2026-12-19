// E-mails enviados depois da compra. Um texto por produto; todos com a mesma moldura.
export type Produto = "time" | "editor" | "revelar" | "social" | "farol" | "radar" | "creditos";
export type Dados = {
  nome: string; email: string; produto: Produto;
  linkSenha?: string;      // conta nova: link para criar a senha
  appEditor: string; appRevelar: string; painel: string;
  creditos?: number;
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const botao = (url: string, txt: string) =>
  `<p style="margin:16px 0 4px"><a href="${esc(url)}" style="display:inline-block;background:#141413;color:#ffffff;padding:13px 24px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px">${txt}</a></p>`;
const bloco = (titulo: string, corpo: string) =>
  `<div style="border-top:1px solid #e6e3dc;padding:22px 0"><h2 style="margin:0 0 8px;font-size:18px;line-height:1.3">${titulo}</h2>${corpo}</div>`;
const p = (t: string) => `<p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#3d3b36">${t}</p>`;

const NOME: Record<Produto, string> = {
  time: "Time de Marketing IA", editor: "Meu Editor", revelar: "Revelar", social: "Social Media IA", farol: "Farol", radar: "Radar", creditos: "pacote de créditos de IA",
};
const validade = (d: Dados) => p(`<span style="color:#77736a;font-size:13px">Por segurança, o botão vale por 1 hora. Se passar disso, toque nele mesmo assim: a página oferece o envio de um link novo. Depois, entre sempre com <b>${esc(d.email)}</b> e a sua senha.</span>`);
// conta nova: criar a senha; conta que já existe: entrar com a senha de sempre
function acesso(d: Dados, oQueE: string, app: string, abrir: string) {
  return d.linkSenha
    ? p(`${oQueE} Crie a sua senha para entrar:`) + botao(d.linkSenha, "Criar minha senha") + validade(d)
    : p(`${oQueE} Você já tem conta com <b>${esc(d.email)}</b>: é só entrar com a senha de sempre. Se não lembrar, toque em “Esqueci a senha”.`) + botao(app, abrir);
}
const editor = (d: Dados) => acesso(d, "É o seu editor de vídeo com IA, no navegador do computador ou do celular.", d.appEditor, "Abrir o Meu Editor");
const revelar = (d: Dados) => acesso(d, "É o seu editor de fotos. Abre direto no navegador, sem instalar nada.", d.appRevelar, "Abrir o Revelar");
const painel = (d: Dados, oQueE: string) => acesso(d, oQueE, d.painel, "Abrir o meu painel");

export function montarEmail(d: Dados): { assunto: string; html: string; texto: string } {
  const nome = d.nome.trim().split(/\s+/)[0] ?? "";
  let assunto = `Sua compra do ${NOME[d.produto]} foi aprovada`, abre = "", partes = "";
  if (d.produto === "time") {
    assunto = "O seu Time de Marketing IA está pronto para começar";
    abre = "A sua compra foi aprovada. Tudo fica em um lugar só: o seu painel.";
    partes = bloco("1. Entre no seu painel", painel(d, "É por ele que você fala com o time inteiro.")) +
      bloco("2. Preencha o briefing da sua marca", p("Leva uns 15 minutos e dá para salvar e continuar depois. O Social Media, o Farol e o Radar trabalham com base nele.")) +
      bloco("3. Use os aplicativos", p(`<a href="${esc(d.appEditor)}" style="color:#141413">Meu Editor</a> para os vídeos e <a href="${esc(d.appRevelar)}" style="color:#141413">Revelar</a> para as fotos. Entre com o mesmo e-mail e a mesma senha.`));
  } else if (d.produto === "editor") {
    if (d.linkSenha) assunto = "Crie a sua senha do Meu Editor";
    abre = "A sua compra do Meu Editor foi aprovada."; partes = bloco("O seu acesso", editor(d));
  } else if (d.produto === "revelar") {
    assunto = "O seu acesso ao Revelar"; abre = "A sua compra do Revelar foi aprovada."; partes = bloco("O seu acesso", revelar(d));
  } else if (d.produto === "creditos") {
    assunto = "Os seus créditos de IA foram liberados";
    abre = `Somamos ${d.creditos ?? 0} créditos de IA à sua conta. Eles não vencem.`; partes = bloco("Onde usar", painel(d, "O saldo aparece no seu painel e vale para vídeos e conteúdos."));
  } else {
    const s = { social: "No painel, você preenche o briefing da sua marca e escolhe quantos posts, carrosséis e Reels quer.",
      farol: "No painel, você preenche o briefing da sua marca. O Farol pesquisa os anúncios do seu nicho com base nele e entrega o estudo lá mesmo, todo mês.",
      radar: "No painel, você preenche o briefing da sua marca. O Radar separa os áudios e as trends que combinam com ela e entrega lá mesmo, toda semana." }[d.produto];
    abre = `A sua compra do ${NOME[d.produto]} foi aprovada.`; partes = bloco("O seu acesso", painel(d, s));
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
