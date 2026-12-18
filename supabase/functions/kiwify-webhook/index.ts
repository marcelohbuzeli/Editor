// Webhook da Kiwify → libera ou bloqueia o acesso ao Meu Editor.
// URL para colar na Kiwify: https://<projeto>.supabase.co/functions/v1/kiwify-webhook
// Segredos: KIWIFY_TOKEN (token do webhook na Kiwify), APP_URL (endereço do app), KIWIFY_PLANOS (opcional, JSON).
//
// A Kiwify assina cada envio: ?signature=<HMAC-SHA1 do corpo, com o token>. Também aceitamos ?token=<token>
// (útil em testes). Sem assinatura válida, nada acontece (401).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const TOKEN = Deno.env.get("KIWIFY_TOKEN") ?? "";
const APP_URL = Deno.env.get("APP_URL") ?? "https://marcelohbuzeli.github.io/Editor/";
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

async function acharUsuario(email: string) {
  const { data } = await admin.from("perfis").select("id, creditos, vence_em, status, kiwify").eq("email", email).limit(1);
  return data?.[0] ?? null;
}

async function criarOuConvidar(email: string, nome: string) {
  // convite por e-mail: o comprador recebe o link e um código para criar a senha
  const inv = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: APP_URL, data: { nome } });
  if (!inv.error && inv.data?.user) return { id: inv.data.user.id, convite: "enviado" };
  // e-mail não saiu (ex.: SMTP padrão do Supabase só envia para a equipe): cria a conta mesmo assim;
  // o comprador entra depois com "Esqueci a senha" / código por e-mail quando o SMTP estiver configurado.
  const cr = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { nome } });
  if (cr.error || !cr.data?.user) throw new Error("não consegui criar o usuário: " + (cr.error?.message ?? inv.error?.message));
  return { id: cr.data.user.id, convite: "falhou: " + (inv.error?.message ?? "sem detalhe") };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { erro: "use POST" });
  const url = new URL(req.url);
  const corpo = await req.text();
  let obj: any;
  try { obj = JSON.parse(corpo); } catch { return json(400, { erro: "JSON inválido" }); }
  if (!(await assinaturaValida(url, corpo, obj))) return json(401, { erro: "assinatura inválida" });

  const p: Pedido = obj.order ?? obj;
  const email = String(p.Customer?.email ?? p.customer?.email ?? "").trim().toLowerCase();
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
    if (planoDo(p).fora) return json(200, { ok: true, acao: "ignorar", motivo: "produto sem acesso ao Meu Editor", produto: p.Product?.product_name ?? null });
    const resumo = { order_id: p.order_id ?? null, evento, status: p.order_status ?? null, produto: p.Product?.product_name ?? null, em: new Date().toISOString() };
    let u = await acharUsuario(email);

    if (acao === "bloquear") {
      if (!u) return json(200, { ok: true, acao, aviso: "usuário não existe" });
      const pb = planoDo(p);
      if (pb.avulso) {   // reembolso de pacote de créditos: tira os créditos, não bloqueia a conta
        await admin.from("perfis").update({ creditos: Math.max(0, (u.creditos ?? 0) - (pb.creditos ?? 0)), kiwify: resumo }).eq("id", u.id);
        return json(200, { ok: true, acao: "estornar_creditos", usuario: u.id, creditos_removidos: pb.creditos });
      }
      await admin.from("perfis").update({ status: "bloqueado", kiwify: resumo }).eq("id", u.id);
      return json(200, { ok: true, acao, usuario: u.id });
    }

    // liberar
    const pl = planoDo(p);
    let convite: string | null = null;
    if (!u) {
      const nome = String(p.Customer?.full_name ?? p.Customer?.first_name ?? "");
      const c = await criarOuConvidar(email, nome);
      convite = c.convite;
      // o gatilho do banco cria o perfil; garante caso ainda não exista
      await admin.from("perfis").upsert({ id: c.id, email, nome }, { onConflict: "id", ignoreDuplicates: true });
      u = { id: c.id, creditos: 0, vence_em: null, status: "ativo", kiwify: {} };
    }
    let mud: Record<string, unknown>;
    if (pl.avulso) mud = { status: "ativo", creditos: (u.creditos ?? 0) + (pl.creditos ?? 0) };
    else {
      // período pago: compra nova começa hoje; renovação soma a partir do fim atual (se ainda não venceu)
      const base = u.vence_em && new Date(u.vence_em) > new Date() ? new Date(u.vence_em) : new Date();
      const vence = new Date(base); vence.setMonth(vence.getMonth() + pl.meses); vence.setDate(vence.getDate() + 3);  // folga para a cobrança
      const prox = new Date(); prox.setMonth(prox.getMonth() + 1);
      mud = { status: "ativo", plano: pl.plano, mensal: pl.mensal, creditos_mes: pl.mensal, recarga_em: prox.toISOString(), vence_em: vence.toISOString() };
    }
    const { error } = await admin.from("perfis").update({ ...mud, kiwify: resumo }).eq("id", u.id);
    if (error) throw error;
    return json(200, { ok: true, acao, usuario: u.id, plano: pl.plano, mensal: pl.mensal, creditos_avulsos: pl.creditos ?? 0, convite });
  } catch (e) {
    // libera o reenvio da Kiwify se deu erro no meio
    await admin.from("kiwify_eventos").delete().eq("chave", chave);
    return json(500, { erro: String((e as Error).message ?? e) });
  }
});
