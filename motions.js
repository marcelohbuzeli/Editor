// Motions do Meu Editor: grafismos animados (estilo HyperFrames) desenhados no canvas, na prévia e na exportação.
// Cada motion é uma camada curta ("picada"): só existe no trecho em que aparece, então não pesa no resto do vídeo.
// Cor: L.cor = { ink: 'auto' | '#RRGGBB', acc: '#RRGGBB' | null }.
//   ink 'auto' = branco com sombra (contrasta com quase tudo); em fundo muito claro vira preto, medido no próprio quadro.
//   acc = cor de destaque (a cor da marca do cliente); sem cor de marca, o destaque segue o ink (preto e branco).
// Dados: L.m = { tipo, titulo, itens: [..], valor, icone, posicao: 'alto' | 'baixo' }.

export const MOTIONS = [
  { id: 'numero', nome: 'Número', desc: 'Número grande contando', ex: { titulo: 'de faturamento', valor: 'R$ 10 mil' } },
  { id: 'lista', nome: 'Lista', desc: 'Itens com check, um por vez', ex: { titulo: 'O que você precisa', itens: ['Constância', 'Estratégia', 'Paciência'] } },
  { id: 'passos', nome: 'Passos', desc: 'Passo atual de uma sequência', ex: { titulo: 'Grave o vídeo', valor: '1/3' } },
  { id: 'comparacao', nome: 'Errado × certo', desc: 'Dois lados: o erro e o acerto', ex: { titulo: '', itens: ['Postar sem plano', 'Postar com roteiro'] } },
  { id: 'barra', nome: 'Porcentagem', desc: 'Barra enchendo até o valor', ex: { titulo: 'das pessoas desistem', valor: '87%' } },
  { id: 'grafico', nome: 'Crescimento', desc: 'Gráfico de barras subindo', ex: { titulo: 'mais vendas', valor: '+300%' } },
  { id: 'alerta', nome: 'Alerta', desc: 'Aviso com ícone pulsando', ex: { titulo: 'Pare de fazer isso' } },
  { id: 'cta', nome: 'Chamada (CTA)', desc: 'Botão com toque', ex: { titulo: 'Comente EU QUERO' } },
  { id: 'pergunta', nome: 'Pergunta', desc: 'Balão de pergunta', ex: { titulo: 'Você já passou por isso?' } },
  { id: 'tempo', nome: 'Prazo', desc: 'Relógio circular enchendo', ex: { titulo: 'para ver resultado', valor: '30 dias' } },
  { id: 'icone', nome: 'Ícone', desc: 'Ícone grande com frase', ex: { titulo: 'mais lucro', icone: 'dinheiro' } },
  { id: 'grifo', nome: 'Palavra grifada', desc: 'Marca-texto passando atrás', ex: { titulo: 'o segredo é a *constância*' } },
];
export const ICONES = ['dinheiro', 'coracao', 'raio', 'estrela', 'check', 'x', 'foguete', 'relogio', 'olho', 'cadeado'];
export const motionById = (id) => MOTIONS.find((m) => m.id === id);

// ---------- utilidades ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const eOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const eOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1)));
const eBack = (x) => { x = clamp(x, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (lt, a, d) => clamp((lt - a) / d, 0, 1);
function lumHex(h) { const n = parseInt(String(h || '#fff').slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
const sobre = (hex) => (lumHex(hex) > 0.6 ? '#111111' : '#FFFFFF');   // texto legível em cima de uma cor
function rgba(hex, a) { const n = parseInt(String(hex).slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }

// mede o brilho do quadro na faixa do motion (uma vez por camada) para decidir branco ou preto
const lumCache = new Map();
function brilhoFaixa(ctx, W, H, y0, y1, chave) {
  if (lumCache.has(chave)) return lumCache.get(chave);
  let v = 0.4;
  try {
    const x = Math.round(W * 0.1), w = Math.round(W * 0.8), y = Math.round(clamp(y0, 0, H - 2)), h = Math.max(2, Math.round(clamp(y1, 0, H) - y));
    const d = ctx.getImageData(x, y, w, h).data; let s = 0, n = 0;
    const passo = Math.max(4, Math.floor(d.length / 4 / 1500)) * 4;
    for (let i = 0; i < d.length; i += passo) { s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++; }
    v = n ? s / n / 255 : 0.4;
  } catch {}
  lumCache.set(chave, v); return v;
}

function font(px, peso = 800, fam = 'Poppins') { return `${peso} ${Math.round(px)}px "${fam}", "Inter", system-ui, -apple-system, sans-serif`; }
// encaixa o texto na largura: diminui a fonte até caber
function caber(ctx, txt, px, maxW, peso, fam) {
  let f = px; ctx.font = font(f, peso, fam);
  while (f > 12 && ctx.measureText(txt).width > maxW) { f *= 0.92; ctx.font = font(f, peso, fam); }
  return f;
}
// quebra em até 2 linhas
function linhas(ctx, txt, maxW) {
  const ws = String(txt || '').split(/\s+/).filter(Boolean); if (!ws.length) return [];
  const out = []; let cur = '';
  for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur);
  if (out.length > 2) return [out[0], out.slice(1).join(' ')];
  return out;
}
function rrect(ctx, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function sombra(ctx, C, k, forte = 1) {
  if (!C.sombra) { ctx.shadowColor = 'transparent'; return; }
  ctx.shadowColor = C.ink === '#FFFFFF' ? `rgba(0,0,0,${0.5 * forte})` : `rgba(255,255,255,${0.35 * forte})`;
  ctx.shadowBlur = 22 * k; ctx.shadowOffsetY = 4 * k;
}
const semSombra = (ctx) => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; };
// texto com *destaque*: as palavras entre asteriscos saem na cor de destaque
function textoMarcado(ctx, txt, cx, y, C, px, peso, fam, maxW) {
  const partes = String(txt).split(/(\*[^*]+\*)/).filter(Boolean).map((p) => ({ t: p.replace(/\*/g, ''), d: /^\*/.test(p) }));
  const limpo = partes.map((p) => p.t).join('');
  const f = caber(ctx, limpo, px, maxW, peso, fam); ctx.font = font(f, peso, fam);
  let x = cx - ctx.measureText(limpo).width / 2; ctx.textAlign = 'left';
  for (const p of partes) { ctx.fillStyle = p.d ? C.acc : C.ink; ctx.fillText(p.t, x, y); x += ctx.measureText(p.t).width; }
  ctx.textAlign = 'center'; return f;
}
function numeroDe(v) {
  const s = String(v ?? '').trim(); const m = s.match(/^(.*?)(\d+(?:[.,]\d+)?)(.*)$/);
  if (!m) return { pre: '', num: null, suf: s, casas: 0 };
  const raw = m[2]; const casas = /[,.]\d{1,2}$/.test(raw) && !/^\d{1,3}[.]\d{3}$/.test(raw) ? (raw.split(/[.,]/)[1] || '').length : 0;
  const num = Number(casas ? raw.replace(',', '.') : raw.replace(/[.,]/g, ''));
  return { pre: m[1], num, suf: m[3], casas, sep: raw.includes('.') && !casas };
}
function fmtNum(n, casas, sep) {
  if (casas) return n.toFixed(casas).replace('.', ',');
  const r = Math.round(n); return sep ? r.toLocaleString('pt-BR') : String(r);
}

// ---------- ícones simples (vetor) ----------
function icone(ctx, nome, cx, cy, s, cor) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const r = s / 2;
  switch (nome) {
    case 'coracao': ctx.beginPath(); ctx.moveTo(0, r * 0.85); ctx.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.45); ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.85); ctx.fill(); break;
    case 'raio': ctx.beginPath(); ctx.moveTo(r * 0.2, -r); ctx.lineTo(-r * 0.55, r * 0.1); ctx.lineTo(-r * 0.05, r * 0.1); ctx.lineTo(-r * 0.25, r); ctx.lineTo(r * 0.6, -r * 0.15); ctx.lineTo(r * 0.08, -r * 0.15); ctx.closePath(); ctx.fill(); break;
    case 'estrela': ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); break;
    case 'check': ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(-r * 0.15, r * 0.45); ctx.lineTo(r * 0.65, -r * 0.45); ctx.lineWidth = s * 0.16; ctx.stroke(); break;
    case 'x': ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.5); ctx.lineTo(r * 0.5, r * 0.5); ctx.moveTo(r * 0.5, -r * 0.5); ctx.lineTo(-r * 0.5, r * 0.5); ctx.lineWidth = s * 0.16; ctx.stroke(); break;
    case 'foguete':
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.bezierCurveTo(r * 0.55, -r * 0.5, r * 0.45, r * 0.35, r * 0.3, r * 0.55); ctx.lineTo(-r * 0.3, r * 0.55); ctx.bezierCurveTo(-r * 0.45, r * 0.35, -r * 0.55, -r * 0.5, 0, -r); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.2); ctx.lineTo(-r * 0.65, r * 0.7); ctx.lineTo(-r * 0.25, r * 0.55); ctx.moveTo(r * 0.3, r * 0.2); ctx.lineTo(r * 0.65, r * 0.7); ctx.lineTo(r * 0.25, r * 0.55); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.18, r * 0.62); ctx.lineTo(0, r); ctx.lineTo(r * 0.18, r * 0.62); ctx.fill(); break;
    case 'relogio': ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.5); ctx.moveTo(0, 0); ctx.lineTo(r * 0.38, r * 0.2); ctx.stroke(); break;
    case 'olho': ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.95, r, 0); ctx.quadraticCurveTo(0, r * 0.95, -r, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill(); break;
    case 'cadeado': rrect(ctx, -r * 0.65, -r * 0.1, r * 1.3, r * 1.05, r * 0.15); ctx.fill(); ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 0.42, Math.PI, 0); ctx.stroke(); break;
    default: { // dinheiro: moeda com cifrão
      ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sobre(cor); ctx.font = font(r * 1.15, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, r * 0.05);
    }
  }
  ctx.restore();
}

// ---------- desenho ----------
// lt = tempo local (s) desde o início do motion; dur = duração total
export function drawMotion(ctx, W, H, L, lt, opts = {}) {
  const m = L.m || {}, tipo = motionById(m.tipo) ? m.tipo : 'numero', dur = Math.max(0.6, L.out - L.in);
  const k = Math.min(W, H) / 1080, fam = opts.fonte || L.font || 'Poppins';
  const cy = H * (m.posicao === 'alto' ? 0.24 : m.posicao === 'meio' ? 0.5 : 0.72);
  // cor: branco com sombra por padrão; preto se o fundo da faixa for muito claro
  let ink = L.cor?.ink && L.cor.ink !== 'auto' ? L.cor.ink.toUpperCase() : null;
  if (!ink) ink = brilhoFaixa(ctx, W, H, cy - 260 * k, cy + 260 * k, L.id + ':' + L.start + ':' + (m.posicao || '')) > 0.72 ? '#111111' : '#FFFFFF';
  const acc = (L.cor?.acc || '').toUpperCase() || ink;
  const C = { ink, acc, sombra: true, fundo: ink === '#FFFFFF' ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.62)', fraco: ink === '#FFFFFF' ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,17,0.5)' };
  if (opts.parado) lt = Math.min(dur * 0.6, Math.max(lt, 1.6));   // prévia parada: mostra o motion já montado
  // entrada / saída de toda a peça
  const sai = clamp((dur - lt) / 0.32, 0, 1), alpha = Math.min(eOut(lt / 0.3), sai);
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const saiY = (1 - eOut(sai)) * 30 * k; ctx.translate(0, -saiY);
  const T = String(m.titulo || ''), itens = (Array.isArray(m.itens) ? m.itens : []).map(String).filter((s) => s.trim()).slice(0, 4);
  const maxW = W * 0.82;
  switch (tipo) {
    case 'numero': {
      const N = numeroDe(m.valor || '100'), p = eOutExpo(prog(lt, 0.1, 1.0));
      const txt = N.num == null ? N.suf : N.pre + fmtNum(N.num * p, N.casas, N.sep) + N.suf;
      const fim = N.num == null ? N.suf : N.pre + fmtNum(N.num, N.casas, N.sep) + N.suf;
      const s = eBack(prog(lt, 0, 0.45)); ctx.save(); ctx.translate(W / 2, cy - 30 * k); ctx.scale(s, s);
      const f = caber(ctx, fim, 230 * k, maxW, 900, fam); ctx.font = font(f, 900, fam); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.fillText(txt, 0, 0); ctx.restore();
      semSombra(ctx);
      const bw = Math.min(maxW, ctx.measureText(fim).width * 0.6 + 120 * k) * eOut(prog(lt, 0.35, 0.5));
      ctx.fillStyle = C.ink; rrect(ctx, W / 2 - bw / 2, cy + 85 * k, bw, 10 * k, 5 * k); ctx.fill();
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.45, 0.4)); ctx.font = font(caber(ctx, T, 62 * k, maxW, 700, fam), 700, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, cy + 150 * k); }
      break;
    }
    case 'lista': {
      const n = Math.max(1, itens.length), passo = clamp((dur * 0.55) / n, 0.25, 0.7), lh = 112 * k;
      const h0 = cy - ((n - 1) * lh) / 2 + (T ? 40 * k : 0);
      if (T) { ctx.font = font(caber(ctx, T, 58 * k, maxW, 800, fam), 800, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, h0 - 110 * k); semSombra(ctx); }
      ctx.font = font(54 * k, 700, fam);
      const largura = Math.min(maxW, Math.max(...itens.map((s) => ctx.measureText(s).width), 200 * k) + 170 * k), x0 = W / 2 - largura / 2;
      itens.forEach((s, i) => {
        const a = prog(lt, 0.15 + i * passo, 0.35); if (a <= 0) return;
        const y = h0 + i * lh, dx = (1 - eOut(a)) * 60 * k;
        ctx.save(); ctx.globalAlpha *= eOut(a); ctx.translate(dx, 0);
        ctx.fillStyle = C.fundo; rrect(ctx, x0, y - 46 * k, largura, 92 * k, 46 * k); ctx.fill();
        const cs = eBack(prog(lt, 0.25 + i * passo, 0.35));
        ctx.save(); ctx.translate(x0 + 50 * k, y); ctx.scale(cs, cs); ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, 30 * k, 0, Math.PI * 2); ctx.fill(); icone(ctx, 'check', 0, 0, 38 * k, sobre(C.acc)); ctx.restore();
        ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, s, 54 * k, largura - 130 * k, 700, fam), 700, fam); ctx.fillText(s, x0 + 100 * k, y + 2 * k);
        ctx.restore();
      });
      break;
    }
    case 'passos': {
      const [a0, b0] = String(m.valor || '1/3').split('/').map((x) => parseInt(x, 10)); const tot = clamp(b0 || 3, 2, 6), at = clamp(a0 || 1, 1, tot);
      const gap = Math.min(150 * k, (maxW - 80 * k) / (tot - 1)), x0 = W / 2 - (gap * (tot - 1)) / 2, y = cy - 50 * k;
      const lp = eOut(prog(lt, 0.1, 0.6));
      ctx.strokeStyle = C.fraco; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + gap * (tot - 1), y); ctx.stroke();
      ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + gap * (at - 1) * lp, y); ctx.stroke();
      for (let i = 0; i < tot; i++) {
        const on = i < at, s = on ? eBack(prog(lt, 0.1 + i * 0.12, 0.35)) : 1, cur = i === at - 1;
        ctx.save(); ctx.translate(x0 + gap * i, y); ctx.scale(s * (cur ? 1.25 : 1), s * (cur ? 1.25 : 1));
        sombra(ctx, C, k, 0.6); ctx.fillStyle = on ? C.acc : C.fundo; ctx.beginPath(); ctx.arc(0, 0, 34 * k, 0, Math.PI * 2); ctx.fill(); semSombra(ctx);
        ctx.fillStyle = on ? sobre(C.acc) : C.ink; ctx.font = font(36 * k, 800, fam); ctx.fillText(String(i + 1), 0, 2 * k); ctx.restore();
      }
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.35, 0.4)); ctx.font = font(caber(ctx, T, 66 * k, maxW, 800, fam), 800, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, y + 120 * k); }
      break;
    }
    case 'comparacao': {
      const [ruim, bom] = [itens[0] || 'Antes', itens[1] || 'Depois'], cw = Math.min(maxW / 2 - 15 * k, 440 * k), ch = 250 * k;
      [[ruim, -1, false], [bom, 1, true]].forEach(([s, lado, ok], i) => {
        const a = prog(lt, 0.1 + i * 0.35, 0.4); if (a <= 0) return;
        const x = W / 2 + lado * (cw / 2 + 15 * k), sc = eBack(a);
        ctx.save(); ctx.translate(x, cy); ctx.scale(sc, sc); ctx.globalAlpha *= eOut(a) * (ok ? 1 : 0.85);
        sombra(ctx, C, k, 0.7); ctx.fillStyle = ok ? C.acc : C.fundo; rrect(ctx, -cw / 2, -ch / 2, cw, ch, 36 * k); ctx.fill(); semSombra(ctx);
        const corT = ok ? sobre(C.acc) : C.ink;
        ctx.fillStyle = ok ? sobre(C.acc) : '#E5484D'; ctx.beginPath(); ctx.arc(0, -ch / 2 + 62 * k, 34 * k, 0, Math.PI * 2); ctx.fill();
        icone(ctx, ok ? 'check' : 'x', 0, -ch / 2 + 62 * k, 40 * k, ok ? C.acc : '#FFFFFF');
        ctx.fillStyle = corT; ctx.font = font(42 * k, 700, fam);
        const ls = linhas(ctx, s, cw - 50 * k); ls.forEach((l, j) => { ctx.font = font(caber(ctx, l, 42 * k, cw - 40 * k, 700, fam), 700, fam); ctx.fillText(l, 0, 25 * k + j * 52 * k - (ls.length - 1) * 20 * k); });
        if (!ok) { ctx.strokeStyle = 'rgba(229,72,77,0.9)'; ctx.lineWidth = 6 * k; const p = eOut(prog(lt, 0.55, 0.3)); ctx.beginPath(); ctx.moveTo(-cw * 0.38, 30 * k); ctx.lineTo(-cw * 0.38 + cw * 0.76 * p, 30 * k); ctx.stroke(); }
        ctx.restore();
      });
      if (T) { ctx.font = font(caber(ctx, T, 56 * k, maxW, 800, fam), 800, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, cy - ch / 2 - 60 * k); }
      break;
    }
    case 'barra': {
      const N = numeroDe(m.valor || '75%'), alvo = clamp((N.num ?? 75) / 100, 0, 1), p = eOutExpo(prog(lt, 0.2, 1.1));
      const bw = maxW, bh = 46 * k, x0 = W / 2 - bw / 2, y = cy;
      ctx.font = font(150 * k, 900, fam); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.fillText(N.pre + fmtNum((N.num ?? 75) * p, N.casas) + (N.suf || '%'), W / 2, y - 110 * k); semSombra(ctx);
      ctx.fillStyle = C.fundo; rrect(ctx, x0, y - bh / 2, bw, bh, bh / 2); ctx.fill();
      ctx.fillStyle = C.acc; rrect(ctx, x0 + 6 * k, y - bh / 2 + 6 * k, Math.max(bh - 12 * k, (bw - 12 * k) * alvo * p), bh - 12 * k, (bh - 12 * k) / 2); ctx.fill();
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.4, 0.4)); ctx.font = font(caber(ctx, T, 60 * k, maxW, 700, fam), 700, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, y + 95 * k); }
      break;
    }
    case 'grafico': {
      const alt = [0.28, 0.42, 0.55, 0.74, 1], bw = 82 * k, gap = 30 * k, totW = alt.length * bw + (alt.length - 1) * gap, x0 = W / 2 - totW / 2, base = cy + 60 * k, hMax = 300 * k;
      alt.forEach((h, i) => {
        const p = eBack(prog(lt, 0.1 + i * 0.1, 0.45)), hh = hMax * h * p, ult = i === alt.length - 1;
        ctx.fillStyle = ult ? C.acc : C.fundo; sombra(ctx, C, k, ult ? 0.7 : 0.3); rrect(ctx, x0 + i * (bw + gap), base - hh, bw, Math.max(2, hh), 14 * k); ctx.fill(); semSombra(ctx);
      });
      const pa = eOut(prog(lt, 0.6, 0.5));
      if (pa > 0) {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 10 * k; ctx.lineCap = 'round'; sombra(ctx, C, k, 0.6);
        const ax0 = x0 - 10 * k, ay0 = base - hMax * 0.2, ax1 = x0 + totW + 10 * k, ay1 = base - hMax * 1.12;
        const ex = ax0 + (ax1 - ax0) * pa, ey = ay0 + (ay1 - ay0) * pa;
        ctx.beginPath(); ctx.moveTo(ax0, ay0); ctx.lineTo(ex, ey); ctx.stroke();
        const ang = Math.atan2(ay1 - ay0, ax1 - ax0); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.cos(ang - 0.5) * 40 * k, ey - Math.sin(ang - 0.5) * 40 * k); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.cos(ang + 0.5) * 40 * k, ey - Math.sin(ang + 0.5) * 40 * k); ctx.stroke(); semSombra(ctx);
      }
      const rotulo = [m.valor, T].filter(Boolean).join(' ');
      if (rotulo) { ctx.globalAlpha *= eOut(prog(lt, 0.5, 0.4)); textoMarcado(ctx, m.valor ? `*${m.valor}* ${T}` : T, W / 2, base + 85 * k, C, 64 * k, 800, fam, maxW); }
      break;
    }
    case 'alerta': {
      const s = eBack(prog(lt, 0, 0.45)), pulso = 1 + 0.06 * Math.sin(Math.max(0, lt - 0.5) * 7) * (lt > 0.5 ? 1 : 0);
      ctx.save(); ctx.translate(W / 2, cy - 70 * k); ctx.scale(s * pulso, s * pulso); sombra(ctx, C, k, 0.8);
      const r = 95 * k; ctx.fillStyle = C.acc === C.ink ? '#FFC53D' : C.acc; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 1.05, r * 0.75); ctx.lineTo(-r * 1.05, r * 0.75); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 24 * k; ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = sobre(ctx.fillStyle); ctx.font = font(110 * k, 900, fam); ctx.fillText('!', 0, r * 0.18); ctx.restore();
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.3, 0.35)); ctx.font = font(caber(ctx, T, 76 * k, maxW, 900, fam), 900, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, cy + 105 * k); }
      break;
    }
    case 'cta': {
      const s = eBack(prog(lt, 0, 0.45)); ctx.font = font(60 * k, 800, fam);
      const tw = Math.min(maxW - 100 * k, ctx.measureText(T || 'Saiba mais').width), bw = tw + 120 * k, bh = 130 * k;
      const toque = lt > 0.8 ? ((lt - 0.8) % 1.4) / 1.4 : -1, press = toque >= 0 && toque < 0.2 ? 1 - 0.06 * Math.sin((toque / 0.2) * Math.PI) : 1;
      ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s * press, s * press); sombra(ctx, C, k, 0.8);
      ctx.fillStyle = C.acc; rrect(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = sobre(C.acc); ctx.font = font(caber(ctx, T || 'Saiba mais', 60 * k, maxW - 100 * k, 800, fam), 800, fam); ctx.fillText(T || 'Saiba mais', 0, 3 * k);
      if (toque >= 0) { const rp = eOut(toque); ctx.strokeStyle = rgba(C.acc, 0.6 * (1 - rp)); ctx.lineWidth = 6 * k; rrect(ctx, -bw / 2 - rp * 40 * k, -bh / 2 - rp * 40 * k, bw + rp * 80 * k, bh + rp * 80 * k, bh / 2 + rp * 40 * k); ctx.stroke(); }
      ctx.restore();
      // mãozinha (cursor) chegando e tocando
      const hp = eOut(prog(lt, 0.4, 0.45)); if (hp > 0) {
        const hx = W / 2 + bw * 0.32 + (1 - hp) * 120 * k, hy = cy + bh * 0.35 + (1 - hp) * 140 * k + (press < 1 ? 6 * k : 0);
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.35); sombra(ctx, C, k, 0.8); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#111111'; ctx.lineWidth = 5 * k;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70 * k); ctx.lineTo(18 * k, 55 * k); ctx.lineTo(30 * k, 82 * k); ctx.lineTo(44 * k, 76 * k); ctx.lineTo(32 * k, 50 * k); ctx.lineTo(55 * k, 50 * k); ctx.closePath(); ctx.fill(); semSombra(ctx); ctx.stroke(); ctx.restore();
      }
      break;
    }
    case 'pergunta': {
      const s = eBack(prog(lt, 0, 0.5)); ctx.font = font(58 * k, 800, fam);
      const ls = linhas(ctx, T || 'E você?', maxW - 140 * k), bw = Math.min(maxW, Math.max(...ls.map((l) => ctx.measureText(l).width)) + 140 * k), bh = 70 * k * ls.length + 90 * k;
      const nChars = Math.floor((T || '').length * eOut(prog(lt, 0.25, Math.min(1.2, dur * 0.4))));
      ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.8);
      const claro = C.ink === '#FFFFFF', balao = claro ? '#FFFFFF' : '#111111', letra = claro ? '#111111' : '#FFFFFF';
      ctx.fillStyle = balao; ctx.globalAlpha *= 0.96;
      rrect(ctx, -bw / 2, -bh / 2, bw, bh, 44 * k); ctx.fill(); ctx.beginPath(); ctx.moveTo(-bw * 0.2, bh / 2 - 2); ctx.lineTo(-bw * 0.28, bh / 2 + 44 * k); ctx.lineTo(-bw * 0.05, bh / 2 - 2); ctx.fill(); semSombra(ctx);
      const bola = C.acc === C.ink ? letra : C.acc;
      ctx.fillStyle = bola; ctx.beginPath(); ctx.arc(bw / 2 - 8 * k, -bh / 2 + 8 * k, 46 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sobre(bola); ctx.font = font(60 * k, 900, fam); ctx.fillText('?', bw / 2 - 8 * k, -bh / 2 + 12 * k);
      ctx.fillStyle = letra; ctx.font = font(58 * k, 800, fam);
      let resto = nChars; ls.forEach((l, j) => { const parte = l.slice(0, Math.max(0, resto)); resto -= l.length + 1; ctx.fillText(parte, 0, (j - (ls.length - 1) / 2) * 70 * k + 4 * k); });
      ctx.restore();
      break;
    }
    case 'tempo': {
      const r = 120 * k, p = eOut(prog(lt, 0.2, Math.min(1.6, dur * 0.55))), s = eBack(prog(lt, 0, 0.45)), y = cy - 40 * k;
      ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s);
      ctx.lineWidth = 22 * k; ctx.lineCap = 'round'; ctx.strokeStyle = C.fundo; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      sombra(ctx, C, k, 0.6); ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke(); semSombra(ctx);
      const V = String(m.valor || '30 dias').split(' '); ctx.fillStyle = C.ink; sombra(ctx, C, k, 0.6);
      ctx.font = font(caber(ctx, V[0], 92 * k, r * 1.5, 900, fam), 900, fam); ctx.fillText(V[0], 0, V[1] ? -14 * k : 0);
      if (V[1]) { ctx.font = font(caber(ctx, V.slice(1).join(' '), 40 * k, r * 1.5, 700, fam), 700, fam); ctx.fillText(V.slice(1).join(' '), 0, 52 * k); }
      ctx.restore();
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.4, 0.4)); ctx.font = font(caber(ctx, T, 62 * k, maxW, 800, fam), 800, fam); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.fillText(T, W / 2, y + r + 85 * k); }
      break;
    }
    case 'icone': {
      const s = eBack(prog(lt, 0, 0.5)), rot = (1 - eOut(prog(lt, 0, 0.6))) * -0.6, flut = Math.sin(lt * 3) * 8 * k * (lt > 0.5 ? 1 : 0), y = cy - 60 * k + flut;
      ctx.save(); ctx.translate(W / 2, y); ctx.rotate(rot); ctx.scale(s, s); sombra(ctx, C, k, 0.8);
      icone(ctx, ICONES.includes(m.icone) ? m.icone : 'dinheiro', 0, 0, 200 * k, C.acc); semSombra(ctx); ctx.restore();
      if (T) { ctx.globalAlpha *= eOut(prog(lt, 0.3, 0.4)); sombra(ctx, C, k); textoMarcado(ctx, T, W / 2, cy + 110 * k, C, 72 * k, 900, fam, maxW); }
      break;
    }
    case 'grifo': {
      const limpo = (T || 'palavra').replace(/\*/g, ''); const f = caber(ctx, limpo, 96 * k, maxW, 900, fam); ctx.font = font(f, 900, fam);
      const partes = (T || '*palavra*').split(/(\*[^*]+\*)/).filter(Boolean), total = ctx.measureText(limpo).width;
      let x = W / 2 - total / 2; const y = cy, a = eOut(prog(lt, 0, 0.35));
      // marca-texto atrás das palavras com *asteriscos* (ou da frase toda, se não houver)
      const temD = partes.some((p) => /^\*/.test(p)); let xx = x;
      for (const p of partes) {
        const t = p.replace(/\*/g, ''), w = ctx.measureText(t).width;
        if (!temD || /^\*/.test(p)) { const g = eOut(prog(lt, 0.3, 0.45)); ctx.fillStyle = C.acc === C.ink ? (C.ink === '#FFFFFF' ? 'rgba(255,255,255,0.95)' : 'rgba(17,17,17,0.95)') : C.acc; ctx.save(); ctx.translate(xx - 12 * k, y); ctx.rotate(-0.02); rrect(ctx, 0, -f * 0.42, (w + 24 * k) * g, f * 0.86, 12 * k); ctx.fill(); ctx.restore(); }
        xx += w;
      }
      ctx.textAlign = 'left'; ctx.globalAlpha *= a;
      for (const p of partes) {
        const t = p.replace(/\*/g, ''), w = ctx.measureText(t).width, d = !temD || /^\*/.test(p);
        const fundo = C.acc === C.ink ? (C.ink === '#FFFFFF' ? '#FFFFFF' : '#111111') : C.acc;
        if (d && prog(lt, 0.3, 0.45) > 0.5) { semSombra(ctx); ctx.fillStyle = sobre(fundo); } else { sombra(ctx, C, k); ctx.fillStyle = C.ink; }
        ctx.fillText(t, x, y + (1 - a) * 30 * k); x += w;
      }
      break;
    }
  }
  ctx.restore();
}

// prévia pequena para a galeria (fundo escuro, motion já montado)
export function previewMotion(canvas, tipo, cor = {}) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2f3a'); g.addColorStop(1, '#14161c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const def = motionById(tipo) || MOTIONS[0];
  drawMotion(ctx, W, H, { id: 'pv-' + tipo, start: 0, in: 0, out: 4, m: { tipo, posicao: 'meio', ...def.ex }, cor: { ink: '#FFFFFF', acc: cor.acc || null } }, 2.2);
}
