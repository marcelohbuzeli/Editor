// Webhook da Kiwify → libera ou bloqueia o acesso ao Meu Editor.
// URL para colar na Kiwify: https://<projeto>.supabase.co/functions/v1/kiwify-webhook
// Segredos: KIWIFY_TOKEN (token do webhook na Kiwify), APP_URL (endereço do app), KIWIFY_PLANOS (opcional, JSON),
//   RESEND_API_KEY (envia o e-mail de cada produto), REVELAR_URL, PAINEL_URL, REMETENTE.
// Uma conta só para tudo: Editor e time ficam em perfis; Social Media, Farol, Radar e Revelar avulsos, em acessos.
// Cada compra aprovada gera UM e-mail com tudo o que o cliente precisa (ver emails.ts).
//
// A Kiwify assina cada envio: ?signature=<HMAC-SHA1 do corpo, com o token>. Também aceitamos ?token=<token>
// (útil em testes). Sem assinatura válida, nada acontece (401).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { montarEmail, type Produto } from "./emails.ts";

const TOKEN = Deno.env.get("KIWIFY_TOKEN") ?? "";
const APP_URL = Deno.env.get("APP_URL") ?? "https://marcelohbuzeli.github.io/Editor/";
const REVELAR_URL = Deno.env.get("REVELAR_URL") ?? "https://marcelohbuzeli.github.io/Revelar/";
const PAINEL_URL = Deno.env.get("PAINEL_URL") ?? "https://marcelohbuzeli.com.br/painel/";
const CREDITOS_SOCIAL = 25;   // por mês, no Social Media avulso (1 conteúdo = 1 crédito)
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const REMETENTE = Deno.env.get("REMETENTE") ?? "Time de Marketing IA <acesso@marcelohbuzeli.com.br>";
// Ex.: {"padrao":{"plano":"mensal","creditos":30},"Meu Editor Anual":{"plano":"anual","creditos":400}}
// A chave é o nome do plano da assinatura ou do produto na Kiwify; "padrao" vale para o resto.
const PLANOS: Record<string, Plano> = (() => {
  try { return JSON.parse(Deno.env.get("KIWIFY_PLANOS") ?? "{}"); } catch { return {}; }
})();

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function hmacSha1Hex(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function iguais(a: string, b: string) {   // comparação em tempo constante
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function assinaturaValida(url: URL, corpo: string, obj: unknown) {
  if (!TOKEN) return false;
  const tk = url.searchParams.get("token");
  if (tk && iguais(tk, TOKEN)) return true;
  const sig = (url.searchParams.get("signature") ?? "").toLowerCase();
  if (!sig) return false;
  // a Kiwify assina o JSON do pedido; conferimos o corpo cru e a versão re-serializada
  for (const m of [corpo, JSON.stringify(obj), JSON.stringify((obj as { order?: unknown })?.order ?? null)]) {
    if (m && iguais(await hmacSha1Hex(TOKEN, m), sig)) return true;
  }
  return false;
}

// Compra simulada, para o Marcelo ver o caminho do cliente: vale só com o login dele no Dashplasso (com as 2 etapas,
// se ligadas) e só para variações do próprio e-mail (nome+algo@...). Nunca libera nem mostra a conta de outra pessoa.
const DASH = "https://icarqnbtxrntogfsyavv.supabase.co", DASH_KEY = "sb_publishable_wQqGdpHuTtThE28o73IlNQ_qzV8WkYR";   // pública
const DONO = "5b109b08-c1de-414c-a373-928bb9bde3c0";
async function compraDeTeste(tok: string | null, email: string) {
  if (!tok) return false;
  const r = await fetch(`${DASH}/auth/v1/user`, { headers: { apikey: DASH_KEY, Authorization: "Bearer " + tok } });
  const u = r.ok ? await r.json() : null;
  if (u?.id !== DONO) return false;
  if ((u.factors ?? []).some((f: any) => f.status === "verified")) {
    let aal = ""; try { aal = JSON.parse(atob(tok.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal; } catch { /* sem aal */ }
    if (aal !== "aal2") return false;
  }
  const [a, d] = String(u.email ?? "").toLowerCase().split("@"), [b, e] = email.split("@");
  return !!a && !!d && d === e && b.startsWith(a + "+") && /^[a-z0-9]{1,30}$/.test(b.slice(a.length + 1));
}

type Pedido = Record<string, any>;
function classificar(p: Pedido): "liberar" | "bloquear" | "ignorar" {
  const ev = String(p.webhook_event_type ?? "").toLowerCase();
  const st = String(p.order_status ?? "").toLowerCase();
  if (["order_refunded", "chargeback"].includes(ev)) return "bloquear";
  if (["refunded", "chargedback", "chargeback"].includes(st)) return "bloquear";
  // compra aprovada (inclui cupom de 100%: chega como pedido pago de valor zero) e renovação
  if (["order_approved", "subscription_renewed"].includes(ev)) return "liberar";
  // cancelar a assinatura só desliga a renovação: o período pago continua até vence_em. Outros eventos de um pedido
  // já pago (ex.: subscription_late) também não mexem no acesso; o status só decide quando o evento não vem.
  if (!ev && (st === "paid" || st === "approved")) return "liberar";
  return "ignorar";
}
// Plano e créditos pelo NOME do plano/produto na Kiwify (o segredo KIWIFY_PLANOS, se tiver o nome exato, manda).
// 1 crédito = US$ 0,10 de API no máximo (ver editar-ia). A cota é MENSAL e não acumula (recarga todo mês):
//   Meu Editor (anual)                25 por mês = 300/ano → teto US$ 30/ano
//   Pacote com todos os apps (anual)  40 por mês = 480/ano → teto US$ 48/ano
//   Pacote de créditos avulso: o número no nome ("Meu Editor - 100 créditos" → +100), não vence e não muda o plano.
type Plano = { plano: string | null; mensal: number; meses: number; creditos?: number; avulso?: boolean; fora?: boolean };
function planoDo(p: Pedido): Plano {
  const nomes = [p.Subscription?.plan?.name, p.Product?.product_name, p.Product?.product_id].filter(Boolean).map(String);
  for (const n of nomes) if (PLANOS[n] && typeof PLANOS[n].mensal === "number") return { meses: 12, ...PLANOS[n] };   // formato antigo (sem mensal) é ignorado
  const t = nomes.join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/credito/.test(t)) {
    const n = Number((t.match(/(\d+)\s*credito/) ?? [])[1] ?? 0);
    return { plano: null, mensal: 0, meses: 0, creditos: n > 0 ? n : 100, avulso: true };
  }
  // Social Media, Farol, Radar e Revelar avulsos não dão acesso ao Meu Editor: só o Editor e o pacote do time.
  if (!/meu editor|todos|pacote|combo|completao|time de marketing/.test(t)) return { plano: null, mensal: 0, meses: 0, fora: true };
  const meses = /mensal/.test(t) ? 1 : 12;
  if (/essencial/.test(t)) return { plano: "essencial", mensal: 0, meses };
  if (/todos|pacote|combo|completao/.test(t)) return { plano: "todos", mensal: 40, meses };
  return { plano: "completo", mensal: 25, meses };
}

// Qual produto foi comprado (define o e-mail). null = produto que não conhecemos: não mandamos nada.
function produtoDo(p: Pedido): Produto | null {
  const t = [p.Product?.product_name, p.Subscription?.plan?.name].filter(Boolean).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/credito/.test(t)) return "creditos";
  if (/todos|pacote|combo|completao|time de marketing/.test(t)) return "time";
  if (/meu editor/.test(t)) return "editor";
  for (const k of ["revelar", "farol", "radar"] as const) if (t.includes(k)) return k;
  return t.includes("social media") ? "social" : null;
}
// Onde a pessoa cria a senha e entra: o aplicativo do que ela comprou; o resto é no painel.
const casa = (x: Produto | null) => x === "editor" ? APP_URL : x === "revelar" ? REVELAR_URL : PAINEL_URL;
const ehAcesso = (x: Produto | null): x is "social" | "farol" | "radar" | "revelar" => !!x && ["social", "farol", "radar", "revelar"].includes(x);

async function enviar(para: string, e: { assunto: string; html: string; texto: string }, chave: string): Promise<string> {
  if (!RESEND) return "sem RESEND_API_KEY";
  let erro = "";
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        // a chave de idempotência impede dois e-mails iguais se a Kiwify repetir o aviso
        headers: { Authorization: "Bearer " + RESEND, "Content-Type": "application/json", "Idempotency-Key": chave.slice(0, 200) },
        body: JSON.stringify({ from: REMETENTE, to: [para], subject: e.assunto, html: e.html, text: e.texto }),
      });
      if (r.ok) return "enviado";
      erro = `${r.status} ${(await r.text()).slice(0, 200)}`;
      if (r.status < 500 && r.status !== 429) break;
    } catch (x) { erro = String((x as Error).message ?? x); }
    await new Promise((ok) => setTimeout(ok, 800 * (i + 1)));
  }
  return "falhou: " + erro;
}

// Pedidos deste e-mail já processados (para separar renovação de compra nova e não cortar quem tem outra compra válida)
type Evento = { chave: string; recebido_em: string; corpo: any };
async function historico(email: string): Promise<Evento[]> {
  const { data, error } = await admin.from("kiwify_eventos").select("chave, recebido_em, corpo").eq("email", email);
  if (error) throw error;
  return data ?? [];
}
function outraCompraValida(evs: Evento[], orderId: string) {
  const ped = (e: Evento): Pedido => e.corpo?.order ?? e.corpo ?? {};
  const desfeitos = new Set(evs.filter((e) => classificar(ped(e)) === "bloquear").map((e) => String(ped(e).order_id)));
  desfeitos.add(orderId);
  let melhor: { plano: string; mensal: number; vence: Date } | null = null;
  for (const e of evs) {
    const x = ped(e);
    if (classificar(x) !== "liberar" || desfeitos.has(String(x.order_id))) continue;
    const pl = planoDo(x); if (pl.fora || pl.avulso || !pl.plano) continue;
    const vence = new Date(e.recebido_em); vence.setMonth(vence.getMonth() + pl.meses); vence.setDate(vence.getDate() + 3);
    if (vence > new Date() && (!melhor || pl.mensal > melhor.mensal)) melhor = { plano: pl.plano, mensal: pl.mensal, vence };
  }
  return melhor;
}

function outraDoProduto(evs: Evento[], orderId: string, produto: Produto) {
  const ped = (e: Evento): Pedido => e.corpo?.order ?? e.corpo ?? {};
  const desfeitos = new Set(evs.filter((e) => classificar(ped(e)) === "bloquear").map((e) => String(ped(e).order_id)));
  desfeitos.add(orderId);
  let melhor: { order_id: string; vence: Date } | null = null;
  for (const e of evs) {
    const x = ped(e);
    if (classificar(x) !== "liberar" || produtoDo(x) !== produto || desfeitos.has(String(x.order_id))) continue;
    const vence = new Date(e.recebido_em); vence.setMonth(vence.getMonth() + 12); vence.setDate(vence.getDate() + 3);
    if (vence > new Date() && (!melhor || vence > melhor.vence)) melhor = { order_id: String(x.order_id), vence };
  }
  return melhor;
}

async function acharUsuario(email: string) {
  const { data } = await admin.from("perfis").select("id, creditos, creditos_mes, vence_em, status, plano, mensal, kiwify").eq("email", email).limit(1);
  return data?.[0] ?? null;
}

// Conta nova. Com o Resend, o link da senha vai no nosso e-mail; sem ele, o Supabase manda o convite padrão.
async function criarConta(email: string, nome: string, url: string, teste = false): Promise<{ id: string; linkSenha?: string; convite: string }> {
  if (RESEND || teste) {
    const g = await admin.auth.admin.generateLink({ type: "invite", email, options: { redirectTo: url, data: { nome } } });
    if (!g.error && g.data?.user && g.data.properties?.hashed_token) return { id: g.data.user.id, linkSenha: linkDaSenha(url, g.data.properties.hashed_token, "invite", email), convite: "link" };
  }
  const inv = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: url, data: { nome } });
  if (!inv.error && inv.data?.user) return { id: inv.data.user.id, convite: "enviado" };
  // o convite não saiu: cria a conta mesmo assim; o comprador entra com "Esqueci a senha / primeiro acesso"
  const cr = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { nome } });
  if (cr.error || !cr.data?.user) throw new Error("não consegui criar o usuário: " + (cr.error?.message ?? inv.error?.message));
  return { id: cr.data.user.id, convite: "falhou: " + (inv.error?.message ?? "sem detalhe") };
}
// O app confere o código quando a pessoa abre a página (conta.js). Antivírus de e-mail que só visita o link não o gasta.
// Vai depois do # para o e-mail do cliente não ficar em registros de servidor.
const linkDaSenha = (url: string, hash: string, tipo: string, email: string) => `${url}#acesso=${encodeURIComponent(hash)}&tipo=${tipo}&email=${encodeURIComponent(email)}`;

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { erro: "use POST" });
  const url = new URL(req.url);
  const corpo = await req.text();
  let obj: any;
  try { obj = JSON.parse(corpo); } catch { return json(400, { erro: "JSON inválido" }); }
  if (!obj || typeof obj !== "object") return json(400, { erro: "JSON inválido" });
  const p: Pedido = obj.order ?? obj;
  const email = String(p.Customer?.email ?? p.customer?.email ?? "").trim().toLowerCase();
  const teste = await compraDeTeste(req.headers.get("x-dash-token"), email);
  if (!teste && !(await assinaturaValida(url, corpo, obj))) return json(401, { erro: "assinatura inválida" });
  if (!email || !email.includes("@")) return json(400, { erro: "pedido sem e-mail do cliente" });
  const acao = classificar(p);
  const evento = String(p.webhook_event_type ?? p.order_status ?? "desconhecido");
  // order_approved e subscription_renewed do mesmo pedido contam uma vez só
  const chave = `${p.order_id ?? p.subscription_id ?? "sem-id"}:${acao === "liberar" ? "liberar" : evento}`;

  // não processa o mesmo evento duas vezes (a Kiwify reenvia quando não recebe 200)
  const { error: dup } = await admin.from("kiwify_eventos").insert({ chave, email, evento, corpo: obj });
  if (dup) {
    if (dup.code === "23505") return json(200, { ok: true, repetido: true });
    return json(500, { erro: dup.message });
  }

  try {
    if (acao === "ignorar") return json(200, { ok: true, acao });
    const produto = produtoDo(p);
    const nome = String(p.Customer?.full_name ?? p.Customer?.first_name ?? "");
    const evs = await historico(email);
    const renovacao = evento === "subscription_renewed" || (!!p.subscription_id && evs.some((e) => {
      const x = e.corpo?.order ?? e.corpo ?? {};
      return x.subscription_id === p.subscription_id && x.order_id !== p.order_id && classificar(x) === "liberar";
    }));
    // manda o e-mail do produto e guarda o resultado junto do evento (para conferir depois)
    const avisar = async (linkSenha?: string) => {
      if (!produto || renovacao) return renovacao ? "renovação: sem e-mail" : "produto desconhecido: sem e-mail";
      const r = await enviar(email, montarEmail({ nome, email, produto, linkSenha, appEditor: APP_URL, appRevelar: REVELAR_URL, painel: PAINEL_URL, creditos: planoDo(p).creditos }), "compra:" + chave);
      // plano B: se o nosso e-mail falhou, o Supabase manda o de criar senha, para o cliente não ficar sem acesso
      if (r !== "enviado" && linkSenha && !teste) await admin.auth.resetPasswordForEmail(email, { redirectTo: casa(produto) }).catch(() => {});
      if (r !== "enviado") console.error("e-mail da compra não saiu", chave, produto, r);
      await admin.from("kiwify_eventos").update({ corpo: { ...obj, _email: r } }).eq("chave", chave);
      return r;
    };
    if (planoDo(p).fora && !ehAcesso(produto)) return json(200, { ok: true, acao: "produto desconhecido" });
    const resumo = { order_id: p.order_id ?? null, evento, status: p.order_status ?? null, produto: p.Product?.product_name ?? null, em: new Date().toISOString() };
    let u = await acharUsuario(email);

    if (acao === "bloquear") {
      if (!u) return json(200, { ok: true, acao, aviso: "usuário não existe" });
      if (ehAcesso(produto)) {   // só este produto sai; o resto da conta continua
        const outra = outraDoProduto(evs, String(p.order_id), produto);
        const { error } = await admin.from("acessos").update(outra ? { status: "ativo", order_id: outra.order_id, vence_em: outra.vence.toISOString() } : { status: "bloqueado", creditos_mes: 0 }).eq("user_id", u.id).eq("produto", produto);
        if (error) throw error;
        return json(200, { ok: true, acao: outra ? "mantido por outra compra" : acao, usuario: u.id, produto });
      }
      const pb = planoDo(p);
      if (pb.avulso) {   // reembolso de pacote de créditos: tira os créditos, não bloqueia a conta
        await admin.from("perfis").update({ creditos: Math.max(0, (u.creditos ?? 0) - (pb.creditos ?? 0)), kiwify: resumo }).eq("id", u.id);
        return json(200, { ok: true, acao: "estornar_creditos", usuario: u.id, creditos_removidos: pb.creditos });
      }
      // ex.: comprou o Meu Editor, depois o time, e pediu reembolso só do primeiro: o time continua valendo
      const outra = outraCompraValida(evs, String(p.order_id));
      if (outra) {
        const { error } = await admin.from("perfis").update({ status: "ativo", plano: outra.plano, mensal: outra.mensal, creditos_mes: Math.min(u.creditos_mes ?? 0, outra.mensal), vence_em: outra.vence.toISOString(), kiwify: resumo }).eq("id", u.id);
        if (error) throw error;
        return json(200, { ok: true, acao: "mantido por outra compra", usuario: u.id, plano: outra.plano });
      }
      const { error } = await admin.from("perfis").update({ status: "bloqueado", kiwify: resumo }).eq("id", u.id);
      if (error) throw error;
      return json(200, { ok: true, acao, usuario: u.id });
    }

    // liberar
    const pl = planoDo(p);
    let convite: string | null = null, linkSenha: string | undefined;
    if (!u) {
      const c = await criarConta(email, nome, casa(produto), teste);
      convite = c.convite; linkSenha = c.linkSenha;
      // o gatilho do banco cria o perfil; garante caso ainda não exista
      await admin.from("perfis").upsert({ id: c.id, email, nome }, { onConflict: "id", ignoreDuplicates: true });
      if (nome) await admin.from("perfis").update({ nome: nome.slice(0, 120) }).eq("id", c.id);
      // só quem compra o Editor ou o time abre o Meu Editor
      if (ehAcesso(produto) || pl.avulso) { const r = await admin.from("perfis").update({ sem_editor: true }).eq("id", c.id); if (r.error) throw r.error; }
      u = { id: c.id, creditos: 0, creditos_mes: 0, vence_em: null, status: "ativo", plano: null, mensal: 0, kiwify: {} };
    } else if (RESEND || teste) {
      // a conta existe, mas a pessoa nunca entrou (ex.: perdeu o primeiro e-mail): manda um link novo para criar a senha
      const a = await admin.auth.admin.getUserById(u.id);
      if (a.data?.user && !a.data.user.last_sign_in_at) {
        const g = await admin.auth.admin.generateLink({ type: "recovery", email, options: { redirectTo: casa(produto) } });
        if (g.data?.properties?.hashed_token) linkSenha = linkDaSenha(casa(produto), g.data.properties.hashed_token, "recovery", email);
      }
    }
    if (ehAcesso(produto)) {
      const { data: a0, error: e0 } = await admin.from("acessos").select("vence_em, status").eq("user_id", u.id).eq("produto", produto).limit(1);
      if (e0) throw e0;
      const at = a0?.[0], base = at?.status === "ativo" && at.vence_em && new Date(at.vence_em) > new Date() ? new Date(at.vence_em) : new Date();
      const vence = new Date(base); vence.setMonth(vence.getMonth() + 12); if (!at || at.status !== "ativo") vence.setDate(vence.getDate() + 3);
      const prox = new Date(); prox.setMonth(prox.getMonth() + 1);
      const cota = produto === "social" ? CREDITOS_SOCIAL : 0;
      const { error } = await admin.from("acessos").upsert({ user_id: u.id, produto, status: "ativo", order_id: String(p.order_id ?? ""), vence_em: vence.toISOString(), mensal: cota, creditos_mes: cota, recarga_em: cota ? prox.toISOString() : null }, { onConflict: "user_id,produto" });
      if (error) throw error;
      const envio = await avisar(linkSenha);
      return json(200, { ok: true, acao, usuario: u.id, produto, email: envio, convite, ...(teste ? { link: linkSenha } : {}) });
    }
    let mud: Record<string, unknown>;
    if (pl.avulso) mud = { status: "ativo", creditos: (u.creditos ?? 0) + (pl.creditos ?? 0) };
    else if (u.status === "ativo" && u.plano === "todos" && pl.plano !== "todos" && u.vence_em && new Date(u.vence_em) > new Date()) {
      mud = {};   // já tem o time completo valendo: comprar o Editor avulso não pode rebaixar o plano
    } else {
      // período pago: compra nova começa hoje; renovação soma a partir do fim atual (se ainda não venceu)
      const base = u.vence_em && new Date(u.vence_em) > new Date() ? new Date(u.vence_em) : new Date();
      const vence = new Date(base); vence.setMonth(vence.getMonth() + pl.meses); vence.setDate(vence.getDate() + 3);  // folga para a cobrança
      const prox = new Date(); prox.setMonth(prox.getMonth() + 1);
      mud = { status: "ativo", sem_editor: false, plano: pl.plano, mensal: pl.mensal, creditos_mes: pl.mensal, recarga_em: prox.toISOString(), vence_em: vence.toISOString() };
    }
    const { error } = await admin.from("perfis").update({ ...mud, kiwify: resumo }).eq("id", u.id);
    if (error) throw error;
    // sem o Resend, o convite padrão do Supabase já saiu em criarConta
    const envio = await avisar(linkSenha);
    return json(200, { ok: true, acao, usuario: u.id, email: envio, plano: pl.plano, mensal: pl.mensal, creditos_avulsos: pl.creditos ?? 0, convite, ...(teste ? { link: linkSenha } : {}) });
  } catch (e) {
    // libera o reenvio da Kiwify se deu erro no meio
    await admin.from("kiwify_eventos").delete().eq("chave", chave);
    return json(500, { erro: String((e as Error).message ?? e) });
  }
});
