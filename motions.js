// Motions do Meu Editor: grafismos animados (estilo HyperFrames) desenhados no canvas, na prévia e na exportação.
// Cada motion é uma camada curta ("picada"): só existe no trecho em que aparece, então não pesa no resto do vídeo.
// Cor: L.cor = { ink: 'auto' | '#RRGGBB', acc: '#RRGGBB' | null }.
//   ink 'auto' = branco com sombra (contrasta com quase tudo); em fundo muito claro vira preto, medido no próprio quadro.
//   acc = cor de destaque (a cor da marca do cliente); sem cor de marca, o destaque segue o ink (preto e branco).
// Dados: L.m = { tipo, titulo, itens: [..], valor, icone, posicao: 'alto' | 'baixo' }.

import { tvAntiga, tvSemSinal } from './transicoes.js?v=37';

export const MOTIONS = [
  { id: 'numero', nome: 'Número', desc: 'Número grande contando', ex: { titulo: 'de faturamento', valor: 'R$ 10 mil' } },
  { id: 'regressiva', nome: 'Cronômetro regressivo', desc: 'Você define o tempo e ele vai diminuindo', ex: { titulo: '', valor: '10' } },
  { id: 'tv_antiga', nome: 'TV antiga', desc: 'Chuvisco, linhas e imagem falhando', tela: true, ex: { titulo: '' } },
  { id: 'tv_semsinal', nome: 'TV sem sinal', desc: 'Barras coloridas com falha', tela: true, som: 'tv-sem-sinal.mp3', ex: { titulo: '' } },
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
  // números e dados
  { id: 'numero_card', nome: 'Número no cartão', desc: 'Número em destaque dentro de um cartão', ex: { titulo: 'clientes atendidos', valor: '+500' } },
  { id: 'contador_anel', nome: 'Número no anel', desc: 'Número dentro de um anel que enche', ex: { titulo: 'de aprovação', valor: '98%' } },
  { id: 'de_para', nome: 'De → para', desc: 'Antes e depois em números', ex: { titulo: 'seguidores em 3 meses', itens: ['1 mil', '10 mil'] } },
  { id: 'pizza', nome: 'Gráfico de pizza', desc: 'Fatia enchendo até a porcentagem', ex: { titulo: 'do resultado vem disso', valor: '80%' } },
  { id: 'estrelas', nome: 'Avaliação', desc: '5 estrelas acendendo', ex: { titulo: 'avaliação dos clientes', valor: '4,9' } },
  { id: 'ranking', nome: 'Pódio', desc: 'Top 3 em pódio', ex: { titulo: 'Os 3 melhores', itens: ['Reels', 'Stories', 'Carrossel'] } },
  { id: 'nivel', nome: 'Medidor', desc: 'Ponteiro subindo até o nível', ex: { titulo: 'nível de energia', valor: '90%' } },
  { id: 'preco', nome: 'Preço (de/por)', desc: 'Preço antigo riscado e preço novo', ex: { titulo: 'só hoje', itens: ['R$ 497', 'R$ 297'] } },
  // listas e estrutura
  { id: 'lista_numerada', nome: 'Lista numerada', desc: 'Itens com 1, 2, 3', ex: { titulo: '3 passos simples', itens: ['Planeje', 'Grave', 'Poste'] } },
  { id: 'lista_erros', nome: 'Lista de erros', desc: 'Itens com X vermelho', ex: { titulo: 'Erros comuns', itens: ['Sem gancho', 'Áudio ruim', 'Sem CTA'] } },
  { id: 'cartoes', nome: 'Cartões empilhados', desc: 'Itens em cartões que sobem', ex: { titulo: '', itens: ['Atenção', 'Interesse', 'Desejo', 'Ação'] } },
  { id: 'pros_contras', nome: 'Prós e contras', desc: 'Duas colunas: vantagens e desvantagens', ex: { titulo: '', itens: ['Rápido', 'Barato', 'Exige constância'] } },
  { id: 'linha_tempo', nome: 'Linha do tempo', desc: 'Marcos numa linha horizontal', ex: { titulo: 'minha jornada', itens: ['2022', '2023', '2024'] } },
  { id: 'funil', nome: 'Funil', desc: 'Funil de 3 níveis', ex: { titulo: '', itens: ['Alcance', 'Leads', 'Vendas'] } },
  { id: 'setas', nome: 'Etapas com setas', desc: 'Itens ligados por setas', ex: { titulo: '', itens: ['Conteúdo', 'Confiança', 'Venda'] } },
  { id: 'versus', nome: 'Versus', desc: 'Um lado contra o outro (VS)', ex: { titulo: '', itens: ['Você', 'Concorrência'] } },
  // texto com ênfase
  { id: 'caixa', nome: 'Texto na caixa', desc: 'Frase dentro de uma caixa sólida', ex: { titulo: 'Ninguém te conta isso' } },
  { id: 'sublinhado', nome: 'Sublinhado à mão', desc: 'Traço desenhado embaixo da palavra', ex: { titulo: 'o mais *importante*' } },
  { id: 'circulado', nome: 'Circulado à mão', desc: 'Círculo desenhado em volta', ex: { titulo: 'atenção aqui' } },
  { id: 'riscado', nome: 'Riscado e trocado', desc: 'Palavra riscada e a certa no lugar', ex: { titulo: '', itens: ['difícil', 'simples'] } },
  { id: 'citacao', nome: 'Citação', desc: 'Frase entre aspas grandes', ex: { titulo: 'Feito é melhor que perfeito', valor: 'Sheryl Sandberg' } },
  { id: 'digitando', nome: 'Máquina de escrever', desc: 'Texto sendo digitado', ex: { titulo: 'o que ninguém te contou...' } },
  { id: 'palavra_gigante', nome: 'Palavra gigante', desc: 'Uma palavra enorme entrando', ex: { titulo: 'FOCO' } },
  { id: 'selo', nome: 'Selo', desc: 'Selo girando (NOVO, GRÁTIS)', ex: { titulo: 'GRÁTIS' } },
  { id: 'contagem', nome: 'Contagem 3-2-1', desc: 'Contagem regressiva e frase', ex: { titulo: 'Vamos lá!' } },
  { id: 'seta_texto', nome: 'Seta apontando', desc: 'Seta curva apontando para a frase', ex: { titulo: 'olha isso', posicao: 'baixo' } },
  { id: 'empilhado', nome: 'Palavras empilhadas', desc: 'Palavras caindo uma por linha', ex: { titulo: 'menos esforço mais resultado' } },
  { id: 'faixa', nome: 'Faixa', desc: 'Faixa diagonal atravessando a tela', ex: { titulo: 'ÚLTIMAS VAGAS' } },
  // redes sociais e chamadas
  { id: 'seguir', nome: 'Seguir', desc: 'Botão Seguir virando Seguindo', ex: { titulo: '@seuperfil' } },
  { id: 'curtir', nome: 'Curtir', desc: 'Coração estourando com contador', ex: { titulo: 'Curta se concorda', valor: '1.2 mil' } },
  { id: 'comentar', nome: 'Comentário', desc: 'Balão digitando e a palavra', ex: { titulo: 'Comente QUERO' } },
  { id: 'salvar', nome: 'Salvar', desc: 'Marcador enchendo', ex: { titulo: 'Salve para não esquecer' } },
  { id: 'compartilhar', nome: 'Compartilhar', desc: 'Aviãozinho de envio', ex: { titulo: 'Manda pra quem precisa' } },
  { id: 'link_bio', nome: 'Link na bio', desc: 'Seta para cima com chamada', ex: { titulo: 'Link na bio' } },
  { id: 'notificacao', nome: 'Notificação', desc: 'Notificação descendo do topo', ex: { titulo: 'Nova venda!', valor: 'R$ 297,00' } },
  { id: 'mensagem', nome: 'Mensagem', desc: 'Balão de conversa chegando', ex: { titulo: 'Oi! Quero saber mais 😍', valor: 'Cliente' } },
  // alertas e ideias
  { id: 'erro', nome: 'Errado', desc: 'X grande e a palavra ERRADO', ex: { titulo: 'Isso não funciona' } },
  { id: 'certo', nome: 'Certo', desc: 'Check grande e a palavra CERTO', ex: { titulo: 'Faça assim' } },
  { id: 'dica', nome: 'Dica', desc: 'Lâmpada acendendo com a dica', ex: { titulo: 'Grave na luz natural' } },
  { id: 'segredo', nome: 'Segredo', desc: 'Cadeado abrindo e revelando', ex: { titulo: 'o segredo revelado' } },
  { id: 'mito_verdade', nome: 'Mito ou verdade', desc: 'Carimbo MITO ou VERDADE', ex: { titulo: 'Postar todo dia', valor: 'MITO' } },
  { id: 'busca', nome: 'Pesquisa', desc: 'Barra de busca digitando', ex: { titulo: 'como vender mais' } },
  { id: 'carregando', nome: 'Carregando', desc: 'Barra de carregamento com frase', ex: { titulo: 'Carregando resultado...' } },
  { id: 'local', nome: 'Localização', desc: 'Pino de mapa com o lugar', ex: { titulo: 'Centro, São Paulo' } },
  { id: 'calendario', nome: 'Data', desc: 'Folha de calendário com a data', ex: { titulo: 'Começa dia', valor: '15/01' } },
  { id: 'presente', nome: 'Bônus', desc: 'Presente abrindo com o bônus', ex: { titulo: 'Bônus exclusivo' } },
  { id: 'alvo', nome: 'Objetivo', desc: 'Alvo com a flecha no centro', ex: { titulo: 'Foco no seu cliente ideal' } },
];
export const ICONES = ['dinheiro', 'coracao', 'raio', 'estrela', 'check', 'x', 'foguete', 'relogio', 'olho', 'cadeado', 'lampada', 'lupa', 'pin', 'calendario', 'aviao', 'marcador', 'balao', 'presente', 'alvo', 'seta'];
export const motionById = (id) => MOTIONS.find((m) => m.id === id);
// tempo total do cronômetro: "90", "1:30", "1m30", "2 min" -> segundos
export function tempoSeg(v) {
  const s = String(v ?? '').trim().toLowerCase();
  const r = /^(\d+)\s*(?::|min\w*|m|')\s*(\d{1,2})?/.exec(s);
  const t = r ? +r[1] * 60 + +(r[2] || 0) : parseInt(s, 10);
  return t > 0 ? Math.min(3600, t) : 0;
}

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
    case 'lampada': ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.6, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(r * 0.25, r * 0.55); ctx.lineTo(-r * 0.25, r * 0.55); ctx.closePath(); ctx.fill(); rrect(ctx, -r * 0.28, r * 0.62, r * 0.56, r * 0.14, r * 0.05); ctx.fill(); rrect(ctx, -r * 0.2, r * 0.82, r * 0.4, r * 0.12, r * 0.05); ctx.fill(); break;
    case 'lupa': ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.15, r * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.moveTo(r * 0.25, r * 0.25); ctx.lineTo(r * 0.8, r * 0.8); ctx.stroke(); break;
    case 'pin': ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 0.6, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(0, r); ctx.closePath(); ctx.fill(); ctx.fillStyle = sobre(cor); ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 0.24, 0, Math.PI * 2); ctx.fill(); break;
    case 'calendario': rrect(ctx, -r * 0.8, -r * 0.7, r * 1.6, r * 1.55, r * 0.18); ctx.fill(); ctx.fillStyle = sobre(cor); rrect(ctx, -r * 0.68, -r * 0.3, r * 1.36, r * 1.03, r * 0.1); ctx.fill(); ctx.fillStyle = cor; rrect(ctx, -r * 0.5, -r * 0.95, r * 0.16, r * 0.4, r * 0.06); ctx.fill(); rrect(ctx, r * 0.34, -r * 0.95, r * 0.16, r * 0.4, r * 0.06); ctx.fill(); break;
    case 'aviao': ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 0.05); ctx.lineTo(r * 0.9, -r * 0.7); ctx.lineTo(r * 0.35, r * 0.8); ctx.lineTo(r * 0.05, r * 0.2); ctx.closePath(); ctx.fill(); break;
    case 'marcador': ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.85); ctx.lineTo(r * 0.55, -r * 0.85); ctx.lineTo(r * 0.55, r * 0.9); ctx.lineTo(0, r * 0.45); ctx.lineTo(-r * 0.55, r * 0.9); ctx.closePath(); ctx.fill(); break;
    case 'balao': rrect(ctx, -r * 0.9, -r * 0.7, r * 1.8, r * 1.2, r * 0.35); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.45); ctx.lineTo(-r * 0.6, r * 0.95); ctx.lineTo(-r * 0.05, r * 0.45); ctx.fill(); break;
    case 'presente': rrect(ctx, -r * 0.8, -r * 0.2, r * 1.6, r * 1.05, r * 0.1); ctx.fill(); rrect(ctx, -r * 0.9, -r * 0.5, r * 1.8, r * 0.35, r * 0.08); ctx.fill(); ctx.fillStyle = sobre(cor); ctx.fillRect(-r * 0.1, -r * 0.5, r * 0.2, r * 1.35); ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.65, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); ctx.ellipse(r * 0.3, -r * 0.65, r * 0.28, r * 0.16, 0.5, 0, Math.PI * 2); ctx.fill(); break;
    case 'alvo': for (const [f, c2] of [[0.95, cor], [0.68, sobre(cor)], [0.42, cor], [0.16, sobre(cor)]]) { ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(0, 0, r * f, 0, Math.PI * 2); ctx.fill(); } break;
    case 'seta': ctx.lineWidth = s * 0.14; ctx.beginPath(); ctx.moveTo(0, r * 0.85); ctx.lineTo(0, -r * 0.7); ctx.moveTo(-r * 0.5, -r * 0.2); ctx.lineTo(0, -r * 0.75); ctx.lineTo(r * 0.5, -r * 0.2); ctx.stroke(); break;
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
  // efeitos de tela cheia: valem para tudo o que está abaixo deles no quadro, sem cor nem posição
  if (motionById(tipo).tela) {
    ctx.save();
    if (tipo === 'tv_antiga') tvAntiga(ctx, W, H, ctx.canvas, lt); else tvSemSinal(ctx, W, H, lt);
    ctx.restore(); return;
  }
  const k = Math.min(W, H) / 1080, fam = opts.fonte || L.font || 'Poppins';
  const cy = H * (m.posicao === 'alto' ? 0.24 : m.posicao === 'meio' ? 0.5 : 0.72);
  // cor: branco com sombra por padrão; preto se o fundo da faixa for muito claro
  let ink = L.cor?.ink && L.cor.ink !== 'auto' ? L.cor.ink.toUpperCase() : null;
  if (!ink) ink = brilhoFaixa(ctx, W, H, cy - 260 * k, cy + 260 * k, L.id + ':' + L.start + ':' + (m.posicao || '')) > 0.72 ? '#111111' : '#FFFFFF';
  const acc = (L.cor?.acc || '').toUpperCase() || ink;
  const C = { ink, acc, sombra: true, fundo: ink === '#FFFFFF' ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.62)', fraco: ink === '#FFFFFF' ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,17,0.5)' };
  if (opts.parado && tipo !== 'regressiva') lt = Math.min(dur * 0.6, Math.max(lt, 1.6));   // prévia parada: mostra o motion já montado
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
    default: { const f = EXTRA[tipo]; if (f) f({ ctx, W, H, k, cy, lt, dur, C, T, itens, m, fam, maxW }); }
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

// ---------- motions extras (cada um recebe X = { ctx, W, H, k, cy, lt, dur, C, T, itens, m, fam, maxW }) ----------
const VERM = '#E5484D', VERDE = '#2FBF71';
function rotulo(X, txt, y, px = 60, peso = 800, atraso = 0.35) {
  const { ctx, W, k, lt, C, fam, maxW } = X; if (!txt) return;
  ctx.save(); ctx.globalAlpha *= eOut(prog(lt, atraso, 0.4)); sombra(ctx, C, k);
  textoMarcado(ctx, txt, W / 2, y + (1 - eOut(prog(lt, atraso, 0.4))) * 20 * k, C, px * k, peso, fam, maxW); ctx.restore();
}
function pop(X, a, d = 0.45) { return eBack(prog(X.lt, a, d)); }
function caixaTexto(X, txt, cx, y, px, fundo, cor, peso = 800, padX = 40, padY = 26, raio = 22) {
  const { ctx, k, fam, maxW } = X; const f = caber(ctx, txt, px * k, maxW - padX * 2 * k, peso, fam); ctx.font = font(f, peso, fam);
  const w = ctx.measureText(txt).width + padX * 2 * k, h = f + padY * 2 * k;
  ctx.fillStyle = fundo; rrect(ctx, cx - w / 2, y - h / 2, w, h, raio * k); ctx.fill(); semSombra(ctx);
  ctx.fillStyle = cor; ctx.fillText(txt, cx, y + 2 * k); return { w, h };
}
const fundoForte = (C) => (C.acc === C.ink ? (C.ink === '#FFFFFF' ? '#FFFFFF' : '#111111') : C.acc);

const EXTRA = {
  regressiva(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, tot = tempoSeg(m.valor) || 10, resta = Math.max(0, tot - lt), n = Math.ceil(resta - 0.001);
    const txt = tot >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : String(n);
    const r = 170 * k, y = cy - 40 * k, s = pop(X, 0), fim = n <= 5, cor = fim && C.acc === C.ink ? VERM : C.acc;
    // nos 5 últimos segundos o número pulsa a cada virada
    const bat = fim && n > 0 ? 1 + 0.12 * (1 - eOut((n - resta) / 0.35)) : 1;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineWidth = 24 * k;
    ctx.strokeStyle = C.fundo; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    sombra(ctx, C, k, 0.6);
    if (resta > 0) { ctx.strokeStyle = cor; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (resta / tot)); ctx.stroke(); }
    ctx.scale(bat, bat); ctx.fillStyle = fim ? cor : C.ink; ctx.font = font(caber(ctx, txt, 150 * k, r * 1.6, 900, fam), 900, fam); ctx.fillText(txt, 0, 6 * k); ctx.restore();
    rotulo(X, T, y + r + 85 * k, 60);
  },
  // ----- números e dados -----
  numero_card(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, N = numeroDe(m.valor || '+100'), p = eOutExpo(prog(lt, 0.15, 1));
    const txt = N.num == null ? N.suf : N.pre + fmtNum(N.num * p, N.casas, N.sep) + N.suf, cw = Math.min(X.maxW, 620 * k), ch = 330 * k, s = pop(X, 0);
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.8); ctx.fillStyle = C.fundo; rrect(ctx, -cw / 2, -ch / 2, cw, ch, 40 * k); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = C.acc; rrect(ctx, -cw / 2, -ch / 2, 16 * k, ch, 8 * k); ctx.fill();
    ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, N.pre + fmtNum(N.num ?? 0, N.casas, N.sep) + N.suf, 170 * k, cw - 80 * k, 900, fam), 900, fam); ctx.fillText(txt, 0, -30 * k);
    if (T) { ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, T, 50 * k, cw - 80 * k, 700, fam), 700, fam); ctx.fillText(T, 0, 95 * k); }
    ctx.restore();
  },
  contador_anel(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, N = numeroDe(m.valor || '98%'), alvo = clamp((N.num ?? 100) / 100, 0, 1), p = eOutExpo(prog(lt, 0.15, 1.1)), r = 150 * k, y = cy - 40 * k;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(pop(X, 0), pop(X, 0)); ctx.lineCap = 'round'; ctx.lineWidth = 26 * k;
    ctx.strokeStyle = C.fundo; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    sombra(ctx, C, k, 0.6); ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * alvo * p); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, N.pre + fmtNum(N.num ?? 0, N.casas) + N.suf, 110 * k, r * 1.6, 900, fam), 900, fam); ctx.fillText(N.pre + fmtNum((N.num ?? 0) * p, N.casas) + N.suf, 0, 4 * k); ctx.restore();
    rotulo(X, T, y + r + 80 * k, 60);
  },
  de_para(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T } = X, [a, b] = [itens[0] || 'antes', itens[1] || 'depois'], y = cy - 10 * k, off = Math.min(250 * k, X.maxW / 3.4);
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.35)); sombra(ctx, C, k); ctx.fillStyle = C.fraco; ctx.font = font(caber(ctx, a, 90 * k, off * 1.6, 800, fam), 800, fam); ctx.fillText(a, W / 2 - off, y); ctx.restore();
    const pa = eOut(prog(lt, 0.3, 0.4)); ctx.strokeStyle = C.ink; ctx.lineWidth = 10 * k; ctx.lineCap = 'round'; sombra(ctx, C, k, 0.6);
    const x0 = W / 2 - 70 * k, x1 = x0 + 140 * k * pa; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    if (pa > 0.6) { ctx.beginPath(); ctx.moveTo(x1 - 30 * k, y - 28 * k); ctx.lineTo(x1, y); ctx.lineTo(x1 - 30 * k, y + 28 * k); ctx.stroke(); }
    const s = pop(X, 0.55); ctx.save(); ctx.translate(W / 2 + off, y); ctx.scale(s, s); ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, b, 120 * k, off * 1.6, 900, fam), 900, fam); ctx.fillText(b, 0, 0); ctx.restore(); semSombra(ctx);
    rotulo(X, T, y + 120 * k, 58, 700, 0.7);
  },
  pizza(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, N = numeroDe(m.valor || '80%'), alvo = clamp((N.num ?? 50) / 100, 0, 1), p = eOutExpo(prog(lt, 0.2, 1)), r = 140 * k, y = cy - 50 * k;
    ctx.save(); ctx.translate(W / 2, y); const s = pop(X, 0); ctx.scale(s, s); sombra(ctx, C, k, 0.6);
    ctx.fillStyle = C.fundo; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * alvo * p); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.ink === '#FFFFFF' ? '#111111' : '#FFFFFF'; ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= 0.85;
    ctx.fillStyle = C.ink; ctx.font = font(64 * k, 900, fam); ctx.fillText(fmtNum((N.num ?? 0) * p, N.casas) + (N.suf || '%'), 0, 4 * k); ctx.restore();
    rotulo(X, T, y + r + 75 * k, 60);
  },
  estrelas(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, nota = clamp(parseFloat(String(m.valor || '5').replace(',', '.')) || 5, 0, 5), y = cy - 50 * k, gap = 120 * k;
    for (let i = 0; i < 5; i++) {
      const s = pop(X, 0.1 + i * 0.12, 0.4), cheia = clamp(nota - i, 0, 1); if (s <= 0) continue;
      ctx.save(); ctx.translate(W / 2 + (i - 2) * gap, y); ctx.scale(s, s); sombra(ctx, C, k, 0.6); icone(ctx, 'estrela', 0, 0, 100 * k, C.fundo);
      if (cheia > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-50 * k, -50 * k, 100 * k * cheia, 100 * k); ctx.clip(); icone(ctx, 'estrela', 0, 0, 100 * k, C.acc === C.ink ? '#FFC53D' : C.acc); ctx.restore(); }
      ctx.restore();
    }
    if (m.valor) { ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0.7, 0.3)); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.font = font(80 * k, 900, fam); ctx.fillText(String(m.valor), W / 2, y + 115 * k); ctx.restore(); }
    rotulo(X, T, y + (m.valor ? 200 : 120) * k, 54, 700, 0.8);
  },
  ranking(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T } = X, ord = [1, 0, 2], alt = [300, 220, 160], bw = Math.min(200 * k, X.maxW / 3.3), base = cy + 150 * k;
    ord.forEach((i, j) => {
      const h = alt[i] * k * eOut(prog(lt, 0.1 + i * 0.2, 0.5)), x = W / 2 + (j - 1) * (bw + 18 * k);
      ctx.fillStyle = i === 0 ? C.acc : C.fundo; sombra(ctx, C, k, 0.5); rrect(ctx, x - bw / 2, base - h, bw, Math.max(2, h), 16 * k); ctx.fill(); semSombra(ctx);
      if (h > 60 * k) { ctx.fillStyle = i === 0 ? sobre(C.acc) : C.ink; ctx.font = font(70 * k, 900, fam); ctx.fillText(String(i + 1), x, base - h + 55 * k); }
      const nome = itens[i]; if (nome && h > alt[i] * k * 0.9) { ctx.fillStyle = C.ink; sombra(ctx, C, k); ctx.font = font(caber(ctx, nome, 40 * k, bw + 10 * k, 800, fam), 800, fam); ctx.fillText(nome, x, base - h - 35 * k); semSombra(ctx); }
    });
    rotulo(X, T, base + 70 * k, 56, 800, 0.6);
  },
  nivel(X) {
    const { ctx, W, k, cy, lt, C, m, fam, T } = X, N = numeroDe(m.valor || '90%'), alvo = clamp((N.num ?? 50) / 100, 0, 1), p = eOutExpo(prog(lt, 0.25, 1.1)), r = 190 * k, y = cy + 40 * k;
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.3)); ctx.lineCap = 'round'; ctx.lineWidth = 30 * k;
    const cores = [VERM, '#FFC53D', VERDE]; for (let i = 0; i < 3; i++) { ctx.strokeStyle = cores[i]; ctx.beginPath(); ctx.arc(W / 2, y, r, Math.PI + (i * Math.PI) / 3 + 0.04, Math.PI + ((i + 1) * Math.PI) / 3 - 0.04); ctx.stroke(); }
    const ang = Math.PI + Math.PI * alvo * p; sombra(ctx, C, k, 0.7); ctx.strokeStyle = C.ink; ctx.lineWidth = 12 * k; ctx.beginPath(); ctx.moveTo(W / 2, y); ctx.lineTo(W / 2 + Math.cos(ang) * r * 0.85, y + Math.sin(ang) * r * 0.85); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(W / 2, y, 22 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(90 * k, 900, fam); ctx.fillText(fmtNum((N.num ?? 0) * p, N.casas) + (N.suf || '%'), W / 2, y - r - 60 * k); ctx.restore();
    rotulo(X, T, y + 85 * k, 58);
  },
  preco(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T } = X, [de, por] = [itens[0] || 'R$ 497', itens[1] || 'R$ 297'];
    if (T) { const s = pop(X, 0); ctx.save(); ctx.translate(W / 2, cy - 170 * k); ctx.scale(s, s); caixaTexto(X, T.toUpperCase(), 0, 0, 40, VERM, '#FFFFFF', 900, 28, 14, 30); ctx.restore(); }
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0.1, 0.3)); sombra(ctx, C, k); ctx.fillStyle = C.fraco; ctx.font = font(64 * k, 700, fam); const wd = ctx.measureText('de ' + de).width; ctx.fillText('de ' + de, W / 2, cy - 60 * k);
    const pr = eOut(prog(lt, 0.4, 0.3)); semSombra(ctx); ctx.strokeStyle = VERM; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(W / 2 - wd / 2 - 10 * k, cy - 56 * k); ctx.lineTo(W / 2 - wd / 2 - 10 * k + (wd + 20 * k) * pr, cy - 64 * k); ctx.stroke(); ctx.restore();
    const s = pop(X, 0.65); ctx.save(); ctx.translate(W / 2, cy + 70 * k); ctx.scale(s, s); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, 'por ' + por, 150 * k, X.maxW, 900, fam), 900, fam); ctx.fillText('por ' + por, 0, 0); ctx.restore();
  },
  // ----- listas e estrutura -----
  lista_numerada(X) { listaGenerica(X, (i, x, y, s) => { const { ctx, k, C, fam } = X; ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(x, y, 32 * k * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = sobre(C.acc); ctx.font = font(36 * k * s, 900, fam); ctx.fillText(String(i + 1), x, y + 2 * k); }); },
  lista_erros(X) { listaGenerica(X, (i, x, y, s) => { const { ctx, k } = X; ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(x, y, 30 * k * s, 0, Math.PI * 2); ctx.fill(); icone(ctx, 'x', x, y, 36 * k * s, '#FFFFFF'); }, true); },
  cartoes(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T, dur } = X, n = Math.max(1, itens.length), passo = clamp((dur * 0.55) / n, 0.25, 0.6), ch = 100 * k, gap = 22 * k, tot = n * ch + (n - 1) * gap, y0 = cy - tot / 2 + ch / 2 + (T ? 40 * k : 0), cw = Math.min(X.maxW, 640 * k);
    if (T) rotulo(X, T, y0 - ch - 20 * k, 56, 800, 0);
    itens.forEach((s, i) => {
      const a = prog(lt, 0.1 + i * passo, 0.4); if (a <= 0) return; const y = y0 + i * (ch + gap) + (1 - eOut(a)) * 80 * k, ult = i === n - 1;
      ctx.save(); ctx.globalAlpha *= eOut(a); ctx.translate(W / 2, y); ctx.rotate((i % 2 ? 1 : -1) * 0.015); sombra(ctx, C, k, 0.6);
      ctx.fillStyle = ult ? C.acc : C.fundo; rrect(ctx, -cw / 2, -ch / 2, cw, ch, 24 * k); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = ult ? sobre(C.acc) : C.ink; ctx.font = font(caber(ctx, s, 52 * k, cw - 60 * k, 800, fam), 800, fam); ctx.fillText(s, 0, 3 * k); ctx.restore();
    });
  },
  pros_contras(X) {
    const { ctx, W, k, cy, lt, C, itens, fam } = X, pros = itens.slice(0, Math.max(1, itens.length - 1)), contra = itens.length > 1 ? itens[itens.length - 1] : 'Exige constância';
    const cw = Math.min(X.maxW / 2 - 14 * k, 430 * k), xL = W / 2 - cw / 2 - 14 * k, xR = W / 2 + cw / 2 + 14 * k, top = cy - 170 * k;
    [[xL, 'PRÓS', VERDE, pros, 'check'], [xR, 'CONTRAS', VERM, [contra], 'x']].forEach(([x, tit, cor, lst, ic], j) => {
      const s = pop(X, 0.05 + j * 0.25); if (s <= 0) return; ctx.save(); ctx.translate(x, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.6);
      ctx.fillStyle = C.fundo; rrect(ctx, -cw / 2, -190 * k, cw, 380 * k, 32 * k); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = cor; rrect(ctx, -cw / 2, -190 * k, cw, 80 * k, 32 * k); ctx.fill(); ctx.fillRect(-cw / 2, -140 * k, cw, 30 * k);
      ctx.fillStyle = '#FFFFFF'; ctx.font = font(42 * k, 900, fam); ctx.fillText(tit, 0, -148 * k);
      lst.slice(0, 3).forEach((t, i) => { const yy = -60 * k + i * 80 * k; icone(ctx, ic, -cw / 2 + 50 * k, yy, 36 * k, cor); ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, t, 40 * k, cw - 110 * k, 700, fam), 700, fam); ctx.fillText(t, -cw / 2 + 85 * k, yy + 2 * k); ctx.textAlign = 'center'; });
      ctx.restore();
    });
    void top;
  },
  linha_tempo(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T } = X, n = Math.max(2, itens.length), x0 = W / 2 - X.maxW / 2 + 40 * k, x1 = W / 2 + X.maxW / 2 - 40 * k, y = cy;
    const p = eOut(prog(lt, 0.1, 0.9)); ctx.strokeStyle = C.fraco; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * p, y); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / (n - 1), s = pop(X, 0.1 + (0.9 * i) / (n - 1), 0.35); if (s <= 0) continue;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); sombra(ctx, C, k, 0.6); ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, 24 * k, 0, Math.PI * 2); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = C.ink; sombra(ctx, C, k); ctx.font = font(caber(ctx, itens[i] || '', 44 * k, (x1 - x0) / n + 20 * k, 800, fam), 800, fam); ctx.fillText(itens[i] || '', 0, (i % 2 ? 70 : -70) * k); ctx.restore();
    }
    rotulo(X, T, y + 170 * k, 56, 800, 0.8);
  },
  funil(X) {
    const { ctx, W, k, cy, lt, C, itens, fam } = X, n = Math.max(2, Math.min(4, itens.length)), lh = 120 * k, top = cy - (n * lh) / 2, wMax = Math.min(X.maxW, 720 * k);
    for (let i = 0; i < n; i++) {
      const a = prog(lt, 0.1 + i * 0.25, 0.4); if (a <= 0) continue; const w1 = wMax * (1 - i * 0.2), w2 = wMax * (1 - (i + 1) * 0.2), y = top + i * lh;
      ctx.save(); ctx.globalAlpha *= eOut(a); sombra(ctx, C, k, 0.5); ctx.fillStyle = i === n - 1 ? C.acc : C.fundo;
      ctx.beginPath(); ctx.moveTo(W / 2 - w1 / 2, y); ctx.lineTo(W / 2 + w1 / 2, y); ctx.lineTo(W / 2 + w2 / 2, y + lh - 8 * k); ctx.lineTo(W / 2 - w2 / 2, y + lh - 8 * k); ctx.closePath(); ctx.fill(); semSombra(ctx);
      ctx.fillStyle = i === n - 1 ? sobre(C.acc) : C.ink; ctx.font = font(caber(ctx, itens[i] || '', 48 * k, w2 - 40 * k, 800, fam), 800, fam); ctx.fillText(itens[i] || '', W / 2, y + lh / 2 - 2 * k); ctx.restore();
    }
  },
  setas(X) {
    const { ctx, W, k, cy, lt, C, itens, fam, T } = X, n = Math.max(2, Math.min(3, itens.length)), lh = 150 * k, y0 = cy - ((n - 1) * lh) / 2 + (T ? 30 * k : 0);
    if (T) rotulo(X, T, y0 - 120 * k, 54, 800, 0);
    for (let i = 0; i < n; i++) {
      const s = pop(X, 0.1 + i * 0.35); if (s <= 0) continue; const y = y0 + i * lh;
      ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.6); caixaTexto(X, itens[i] || '', 0, 0, 52, i === n - 1 ? C.acc : C.fundo, i === n - 1 ? sobre(C.acc) : C.ink, 800, 44, 24, 50); ctx.restore();
      if (i < n - 1) { const pa = eOut(prog(lt, 0.3 + i * 0.35, 0.25)); if (pa > 0) { ctx.save(); ctx.globalAlpha *= pa; sombra(ctx, C, k, 0.5); icone(ctx, 'seta', W / 2, y + lh / 2, 60 * k * pa, C.ink); ctx.restore(); } }
    }
  },
  versus(X) {
    const { ctx, W, k, cy, lt, C, itens, fam } = X, [a, b] = [itens[0] || 'Você', itens[1] || 'Eles'], off = Math.min(X.maxW / 4 + 20 * k, 260 * k);
    const ea = eOut(prog(lt, 0, 0.4)), eb = eOut(prog(lt, 0.15, 0.4));
    ctx.save(); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, a, 80 * k, off * 1.5, 900, fam), 900, fam); ctx.fillText(a, W / 2 - off - (1 - ea) * 300 * k, cy);
    ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, b, 80 * k, off * 1.5, 900, fam), 900, fam); ctx.fillText(b, W / 2 + off + (1 - eb) * 300 * k, cy); ctx.restore();
    const s = pop(X, 0.35, 0.4); ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); ctx.rotate(-0.08); sombra(ctx, C, k, 0.8); ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(0, 0, 70 * k, 0, Math.PI * 2); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = '#FFFFFF'; ctx.font = font(64 * k, 900, fam); ctx.fillText('VS', 0, 4 * k); ctx.restore();
  },
  // ----- texto com ênfase -----
  caixa(X) { const { ctx, W, k, cy, C } = X, s = pop(X, 0, 0.4); ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); ctx.rotate(-0.025); sombra(ctx, C, k, 0.7); const f = fundoForte(C); caixaTexto(X, X.T || 'Texto', 0, 0, 70, f, sobre(f), 900, 44, 30, 18); ctx.restore(); },
  sublinhado(X) {
    const { ctx, W, k, cy, lt, C, T, fam, maxW } = X; ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.3)); sombra(ctx, C, k); const f = textoMarcado(ctx, T || 'importante', W / 2, cy, C, 90 * k, 900, fam, maxW); ctx.restore();
    ctx.font = font(f, 900, fam); const w = ctx.measureText((T || '').replace(/\*/g, '')).width, p = eOut(prog(lt, 0.35, 0.5));
    ctx.strokeStyle = C.acc; ctx.lineWidth = 12 * k; ctx.lineCap = 'round'; sombra(ctx, C, k, 0.5); ctx.beginPath();
    for (let i = 0; i <= 20 * p; i++) { const t = i / 20, x = W / 2 - w / 2 + w * t, y = cy + f * 0.55 + Math.sin(t * Math.PI * 3) * 6 * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  },
  circulado(X) {
    const { ctx, W, k, cy, lt, C, T, fam, maxW } = X; ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.3)); sombra(ctx, C, k); const f = textoMarcado(ctx, T || 'atenção', W / 2, cy, C, 84 * k, 900, fam, maxW * 0.85); ctx.restore();
    ctx.font = font(f, 900, fam); const w = ctx.measureText((T || '').replace(/\*/g, '')).width, p = eOut(prog(lt, 0.3, 0.6)), rx = w / 2 + 50 * k, ry = f * 0.95;
    ctx.strokeStyle = C.acc === C.ink ? VERM : C.acc; ctx.lineWidth = 9 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(W / 2, cy, rx, ry, -0.05, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.15 * p); ctx.stroke();
  },
  riscado(X) {
    const { ctx, W, k, cy, lt, C, itens, fam } = X, [velho, novo] = [itens[0] || 'difícil', itens[1] || 'simples'];
    ctx.save(); sombra(ctx, C, k); ctx.fillStyle = C.fraco; ctx.font = font(caber(ctx, velho, 86 * k, X.maxW, 800, fam), 800, fam); const w = ctx.measureText(velho).width; ctx.globalAlpha *= eOut(prog(lt, 0, 0.3)); ctx.fillText(velho, W / 2, cy - 60 * k); ctx.restore();
    const p = eOut(prog(lt, 0.35, 0.3)); ctx.strokeStyle = VERM; ctx.lineWidth = 10 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2 - w / 2 - 10 * k, cy - 50 * k); ctx.lineTo(W / 2 - w / 2 - 10 * k + (w + 20 * k) * p, cy - 70 * k); ctx.stroke();
    const s = pop(X, 0.6); ctx.save(); ctx.translate(W / 2, cy + 70 * k); ctx.scale(s, s); ctx.rotate(-0.04); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, novo, 110 * k, X.maxW, 900, fam), 900, fam); ctx.fillText(novo, 0, 0); ctx.restore();
  },
  citacao(X) {
    const { ctx, W, k, cy, lt, C, T, m, fam, maxW } = X, s = pop(X, 0); ctx.save(); ctx.translate(W / 2, cy - 150 * k); ctx.scale(s, s); ctx.fillStyle = C.acc; ctx.font = font(220 * k, 900, 'Georgia'); ctx.fillText('“', 0, 60 * k); ctx.restore();
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0.2, 0.4)); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.font = font(62 * k, 800, fam); const ls = linhas(ctx, T || '', maxW); ls.forEach((l, i) => { ctx.font = font(caber(ctx, l, 62 * k, maxW, 800, fam), 800, fam); ctx.fillText(l, W / 2, cy + i * 76 * k - ((ls.length - 1) * 38 * k)); }); ctx.restore();
    if (m.valor) rotulo(X, '— ' + m.valor, cy + 120 * k, 40, 600, 0.6);
  },
  digitando(X) {
    const { ctx, W, k, cy, lt, C, T, fam, maxW, dur } = X, txt = T || '', n = Math.floor(txt.length * clamp((lt - 0.1) / Math.min(dur * 0.6, 0.06 * txt.length + 0.3), 0, 1));
    ctx.save(); sombra(ctx, C, k); ctx.font = font(caber(ctx, txt, 70 * k, maxW, 800, fam), 800, fam); const w = ctx.measureText(txt).width; ctx.textAlign = 'left'; ctx.fillStyle = C.ink; const parte = txt.slice(0, n); ctx.fillText(parte, W / 2 - w / 2, cy);
    if (Math.floor(lt * 2.5) % 2 === 0 || n < txt.length) { ctx.fillStyle = C.acc; ctx.fillRect(W / 2 - w / 2 + ctx.measureText(parte).width + 6 * k, cy - 40 * k, 8 * k, 80 * k); } ctx.restore();
  },
  palavra_gigante(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, txt = (T || 'FOCO').replace(/\*/g, ''), sc = 1.6 - 0.6 * eOutExpo(prog(lt, 0, 0.5)), a = eOut(prog(lt, 0, 0.25));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(W / 2, cy); ctx.scale(sc, sc); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(caber(ctx, txt, 260 * k, X.maxW, 900, fam), 900, fam); ctx.fillText(txt, 0, 0); ctx.restore();
  },
  selo(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, s = pop(X, 0, 0.5), rot = (1 - eOut(prog(lt, 0, 0.6))) * -1.2 + lt * 0.15, r = 210 * k, f = fundoForte(C);
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); ctx.rotate(rot); sombra(ctx, C, k, 0.8); ctx.fillStyle = f; ctx.beginPath();
    for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16, rr = i % 2 ? r * 0.9 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); semSombra(ctx);
    ctx.rotate(-rot + 0.0001 - 0.12); ctx.fillStyle = sobre(f); ctx.font = font(caber(ctx, (T || 'NOVO').toUpperCase(), 64 * k, r * 1.5, 900, fam), 900, fam); ctx.fillText((T || 'NOVO').toUpperCase(), 0, 4 * k); ctx.restore();
  },
  contagem(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, passo = 0.45, i = Math.floor(lt / passo);
    if (i < 3) { const f = (lt % passo) / passo, s = 1.4 - 0.4 * eOut(f); ctx.save(); ctx.globalAlpha *= 1 - f * 0.6; ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k); ctx.fillStyle = C.acc; ctx.font = font(260 * k, 900, fam); ctx.fillText(String(3 - i), 0, 0); ctx.restore(); }
    else { const s = pop(X, 3 * passo); ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k); ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, T || 'Já!', 110 * k, X.maxW, 900, fam), 900, fam); ctx.fillText(T || 'Já!', 0, 0); ctx.restore(); }
  },
  seta_texto(X) {
    const { ctx, W, k, cy, lt, C, T } = X, p = eOut(prog(lt, 0.25, 0.5)), cima = (X.m.posicao || 'baixo') === 'baixo';
    rotulo(X, T || 'olha isso', cy, 76, 900, 0);
    const x0 = W / 2 + 200 * k, y0 = cy + (cima ? -60 : 60) * k, x1 = W / 2 + 260 * k, y1 = cy + (cima ? -300 : 300) * k;
    ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 12 * k; ctx.lineCap = 'round'; sombra(ctx, C, k, 0.6); ctx.beginPath();
    for (let i = 0; i <= 24 * p; i++) { const t = i / 24, x = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * 90 * k, y = y0 + (y1 - y0) * t; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    if (p > 0.95) { ctx.beginPath(); ctx.moveTo(x1 - 34 * k, y1 + (cima ? 30 : -30) * k); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 36 * k, y1 + (cima ? 26 : -26) * k); ctx.stroke(); } ctx.restore();
  },
  empilhado(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, ws = (T || 'menos é mais').replace(/\*/g, '').split(/\s+/).filter(Boolean).slice(0, 5), lh = 110 * k, y0 = cy - ((ws.length - 1) * lh) / 2;
    ws.forEach((w, i) => { const a = prog(lt, i * 0.18, 0.35); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= eOut(a); ctx.translate(W / 2, y0 + i * lh - (1 - eBack(a)) * 80 * k); sombra(ctx, C, k);
      ctx.fillStyle = i === ws.length - 1 ? C.acc : C.ink; ctx.font = font(caber(ctx, w.toUpperCase(), 110 * k, X.maxW, 900, fam), 900, fam); ctx.fillText(w.toUpperCase(), 0, 0); ctx.restore(); });
  },
  faixa(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, p = eOutExpo(prog(lt, 0, 0.6)), f = fundoForte(C), txt = ((T || 'ATENÇÃO') + '   •   ').toUpperCase();
    ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(-0.12); sombra(ctx, C, k, 0.7); ctx.fillStyle = f; ctx.fillRect(-W * 0.8, -60 * k, W * 1.6 * p, 120 * k); semSombra(ctx);
    ctx.beginPath(); ctx.rect(-W * 0.8, -60 * k, W * 1.6 * p, 120 * k); ctx.clip(); ctx.fillStyle = sobre(f); ctx.font = font(62 * k, 900, fam); const w = ctx.measureText(txt).width, off = (lt * 160 * k) % w; ctx.textAlign = 'left';
    for (let x = -W * 0.8 - off; x < W * 0.8; x += w) ctx.fillText(txt, x, 4 * k); ctx.restore();
  },
  // ----- redes sociais e chamadas -----
  seguir(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, s = pop(X, 0), feito = lt > 1.1, bw = 400 * k, bh = 110 * k;
    if (T) rotulo(X, T, cy - 120 * k, 56, 800, 0.1);
    ctx.save(); ctx.translate(W / 2, cy + 20 * k); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = feito ? C.fundo : (C.acc === C.ink ? '#0095F6' : C.acc); rrect(ctx, -bw / 2, -bh / 2, bw, bh, 26 * k); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = feito ? C.ink : sobre(C.acc === C.ink ? '#0095F6' : C.acc); ctx.font = font(50 * k, 800, fam); ctx.fillText(feito ? 'Seguindo ✓' : '+ Seguir', 0, 3 * k); ctx.restore();
  },
  curtir(X) {
    const { ctx, W, k, cy, lt, C, T, m, fam } = X, s = pop(X, 0.05, 0.5), cor = C.acc === C.ink ? '#FF3B5C' : C.acc, y = cy - 50 * k;
    const b = prog(lt, 0.25, 0.5); if (b > 0 && b < 1) for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, d = 110 * k + 80 * k * eOut(b); ctx.fillStyle = cor; ctx.globalAlpha = 1 - b; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * d, y + Math.sin(a) * d, 12 * k, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.7); icone(ctx, 'coracao', 0, 0, 200 * k, cor); ctx.restore();
    if (m.valor) rotulo(X, m.valor, y + 140 * k, 60, 900, 0.4); rotulo(X, T, y + (m.valor ? 220 : 150) * k, 56, 800, 0.5);
  },
  comentar(X) {
    const { ctx, W, k, cy, lt, C, T, fam } = X, s = pop(X, 0), bw = Math.min(X.maxW, 640 * k), bh = 150 * k, claro = C.ink === '#FFFFFF';
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = claro ? '#FFFFFF' : '#111111'; rrect(ctx, -bw / 2, -bh / 2, bw, bh, 40 * k); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = C.acc === C.ink ? '#888' : C.acc; ctx.beginPath(); ctx.arc(-bw / 2 + 70 * k, 0, 40 * k, 0, Math.PI * 2); ctx.fill();
    if (lt < 0.9) { for (let i = 0; i < 3; i++) { ctx.fillStyle = claro ? '#999' : '#bbb'; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(lt * 6 + i)); ctx.beginPath(); ctx.arc(-bw / 2 + 150 * k + i * 36 * k, 0, 11 * k, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
    else { ctx.textAlign = 'left'; ctx.fillStyle = claro ? '#111111' : '#FFFFFF'; ctx.font = font(caber(ctx, T || 'Quero!', 54 * k, bw - 180 * k, 800, fam), 800, fam); ctx.fillText(T || 'Quero!', -bw / 2 + 135 * k, 3 * k); }
    ctx.restore();
  },
  salvar(X) {
    const { ctx, W, k, cy, lt, C, T } = X, s = pop(X, 0), p = eOut(prog(lt, 0.35, 0.4)), y = cy - 60 * k;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.7); icone(ctx, 'marcador', 0, 0, 180 * k, C.fundo);
    ctx.beginPath(); ctx.rect(-100 * k, 90 * k - 180 * k * p, 200 * k, 180 * k * p); ctx.clip(); icone(ctx, 'marcador', 0, 0, 180 * k, C.acc); ctx.restore();
    rotulo(X, T, y + 150 * k, 60, 800, 0.5);
  },
  compartilhar(X) {
    const { ctx, W, k, cy, lt, C, T } = X, p = eOut(prog(lt, 0.1, 0.7)), y = cy - 60 * k, x = W / 2 - 200 * k + 200 * k * p, yy = y + 80 * k - 80 * k * p;
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.2)); ctx.translate(x, yy); ctx.rotate(-0.3 * (1 - p)); sombra(ctx, C, k, 0.7); icone(ctx, 'aviao', 0, 0, 170 * k, C.acc); ctx.restore();
    ctx.save(); ctx.setLineDash([14 * k, 14 * k]); ctx.strokeStyle = C.fraco; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(W / 2 - 300 * k, y + 120 * k); ctx.quadraticCurveTo(W / 2 - 200 * k, y + 100 * k, x - 80 * k, yy + 40 * k); ctx.stroke(); ctx.restore();
    rotulo(X, T, y + 160 * k, 58, 800, 0.4);
  },
  link_bio(X) {
    const { ctx, W, k, cy, lt, C, T } = X, bob = Math.sin(lt * 6) * 14 * k * (lt > 0.4 ? 1 : 0), s = pop(X, 0);
    ctx.save(); ctx.translate(W / 2, cy - 110 * k - bob); ctx.scale(s, s); sombra(ctx, C, k, 0.7); icone(ctx, 'seta', 0, 0, 130 * k, C.acc); ctx.restore();
    const f = fundoForte(C), s2 = pop(X, 0.2); ctx.save(); ctx.translate(W / 2, cy + 40 * k); ctx.scale(s2, s2); sombra(ctx, C, k, 0.7); caixaTexto(X, T || 'Link na bio', 0, 0, 62, f, sobre(f), 900, 50, 28, 60); ctx.restore();
  },
  notificacao(X) {
    const { ctx, W, k, lt, C, T, m, fam, H } = X, p = eBack(prog(lt, 0, 0.5)), nw = Math.min(W * 0.9, 900 * k), nh = 170 * k, y = H * 0.12 - (1 - p) * 300 * k;
    ctx.save(); ctx.translate(W / 2, y); sombra(ctx, C, k, 0.8); ctx.fillStyle = 'rgba(245,245,247,0.96)'; rrect(ctx, -nw / 2, -nh / 2, nw, nh, 40 * k); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = C.acc === C.ink ? VERDE : C.acc; rrect(ctx, -nw / 2 + 30 * k, -45 * k, 90 * k, 90 * k, 22 * k); ctx.fill(); icone(ctx, 'dinheiro', -nw / 2 + 75 * k, 0, 56 * k, '#FFFFFF');
    ctx.textAlign = 'left'; ctx.fillStyle = '#111111'; ctx.font = font(caber(ctx, T || 'Nova venda!', 46 * k, nw - 220 * k, 800, fam), 800, fam); ctx.fillText(T || 'Nova venda!', -nw / 2 + 145 * k, -22 * k);
    ctx.fillStyle = '#555'; ctx.font = font(caber(ctx, m.valor || 'agora', 40 * k, nw - 220 * k, 600, fam), 600, fam); ctx.fillText(m.valor || 'agora', -nw / 2 + 145 * k, 32 * k); ctx.restore();
  },
  mensagem(X) {
    const { ctx, W, k, cy, lt, C, T, m, fam, maxW } = X, s = pop(X, 0.05), cor = C.acc === C.ink ? '#25D366' : C.acc;
    ctx.font = font(54 * k, 700, fam); const ls = linhas(ctx, T || 'Oi!', maxW - 120 * k), bw = Math.min(maxW, Math.max(...ls.map((l) => ctx.measureText(l).width)) + 90 * k), bh = ls.length * 66 * k + 70 * k;
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = cor; rrect(ctx, -bw / 2, -bh / 2, bw, bh, 36 * k); ctx.fill(); ctx.beginPath(); ctx.moveTo(bw / 2 - 40 * k, bh / 2 - 4); ctx.lineTo(bw / 2 + 10 * k, bh / 2 + 30 * k); ctx.lineTo(bw / 2 - 90 * k, bh / 2 - 4); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = sobre(cor); ctx.font = font(54 * k, 700, fam); ls.forEach((l, i) => ctx.fillText(l, 0, (i - (ls.length - 1) / 2) * 66 * k + 3 * k));
    if (m.valor) { ctx.fillStyle = C.ink; ctx.font = font(34 * k, 700, fam); ctx.textAlign = 'left'; ctx.fillText(m.valor, -bw / 2 + 10 * k, -bh / 2 - 34 * k); }
    ctx.restore();
  },
  // ----- alertas e ideias -----
  erro(X) { grandeSinal(X, 'x', VERM, 'ERRADO'); },
  certo(X) { grandeSinal(X, 'check', VERDE, 'CERTO'); },
  dica(X) {
    const { ctx, W, k, cy, lt, C, T } = X, s = pop(X, 0), luz = eOut(prog(lt, 0.35, 0.4)), y = cy - 80 * k, cor = C.acc === C.ink ? '#FFC53D' : C.acc;
    if (luz > 0) { const g = ctx.createRadialGradient(W / 2, y, 10 * k, W / 2, y, 200 * k); g.addColorStop(0, rgba(cor, 0.45 * luz)); g.addColorStop(1, rgba(cor, 0)); ctx.fillStyle = g; ctx.fillRect(W / 2 - 220 * k, y - 220 * k, 440 * k, 440 * k); }
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.7); icone(ctx, 'lampada', 0, 0, 170 * k, luz > 0.5 ? cor : C.fraco); ctx.restore();
    rotulo(X, 'DICA', y + 130 * k, 44, 900, 0.2); rotulo(X, T, y + 210 * k, 62, 800, 0.45);
  },
  segredo(X) {
    const { ctx, W, k, cy, lt, C, T } = X, s = pop(X, 0), ab = eOut(prog(lt, 0.4, 0.35)), y = cy - 80 * k, r = 85 * k;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = C.acc; rrect(ctx, -r * 0.65 * 1.3, -r * 0.1, r * 1.7, r * 1.35, r * 0.2); ctx.fill();
    ctx.strokeStyle = C.acc; ctx.lineWidth = 24 * k; ctx.lineCap = 'round'; ctx.save(); ctx.translate(r * 0.55, -r * 0.15); ctx.rotate(-ab * 0.6); ctx.beginPath(); ctx.arc(-r * 0.55, 0, r * 0.55, Math.PI, 0); ctx.stroke(); ctx.restore(); semSombra(ctx);
    ctx.fillStyle = sobre(C.acc); ctx.beginPath(); ctx.arc(0, r * 0.5, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    rotulo(X, T, y + 160 * k, 66, 900, 0.65);
  },
  mito_verdade(X) {
    const { ctx, W, k, cy, lt, C, T, m, fam } = X, verdade = /verdade/i.test(m.valor || ''), cor = verdade ? VERDE : VERM, rotTxt = verdade ? 'VERDADE' : 'MITO';
    rotulo(X, T, cy - 110 * k, 66, 800, 0);
    const p = prog(lt, 0.45, 0.3); if (p > 0) { const s = 1.8 - 0.8 * eOut(p); ctx.save(); ctx.globalAlpha *= eOut(p); ctx.translate(W / 2, cy + 60 * k); ctx.rotate(-0.14); ctx.scale(s, s);
      ctx.strokeStyle = cor; ctx.lineWidth = 12 * k; ctx.font = font(110 * k, 900, fam); const w = ctx.measureText(rotTxt).width + 60 * k; rrect(ctx, -w / 2, -80 * k, w, 160 * k, 20 * k); ctx.stroke(); ctx.fillStyle = cor; ctx.fillText(rotTxt, 0, 6 * k); ctx.restore(); }
  },
  busca(X) {
    const { ctx, W, k, cy, lt, C, T, fam, dur } = X, s = pop(X, 0), bw = Math.min(X.maxW, 820 * k), bh = 120 * k, txt = T || '', n = Math.floor(txt.length * clamp((lt - 0.3) / Math.min(dur * 0.5, 0.06 * txt.length + 0.3), 0, 1));
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = '#FFFFFF'; rrect(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); semSombra(ctx);
    icone(ctx, 'lupa', -bw / 2 + 65 * k, 0, 60 * k, '#777'); ctx.textAlign = 'left'; ctx.fillStyle = '#111111'; ctx.font = font(caber(ctx, txt, 50 * k, bw - 190 * k, 600, fam), 600, fam); const parte = txt.slice(0, n); ctx.fillText(parte, -bw / 2 + 115 * k, 3 * k);
    if (Math.floor(lt * 2.5) % 2 === 0 || n < txt.length) { ctx.fillStyle = C.acc === C.ink ? '#1A73E8' : C.acc; ctx.fillRect(-bw / 2 + 120 * k + ctx.measureText(parte).width, -30 * k, 5 * k, 60 * k); } ctx.restore();
  },
  carregando(X) {
    const { ctx, W, k, cy, lt, C, T, dur, fam } = X, bw = Math.min(X.maxW, 760 * k), bh = 60 * k, p = clamp(eOut(prog(lt, 0.2, dur * 0.6)), 0, 1);
    rotulo(X, T || 'Carregando...', cy - 90 * k, 56, 800, 0);
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0, 0.3)); sombra(ctx, C, k, 0.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 6 * k; rrect(ctx, W / 2 - bw / 2, cy - bh / 2, bw, bh, 14 * k); ctx.stroke(); semSombra(ctx);
    const n = Math.floor(14 * p); ctx.fillStyle = C.acc; for (let i = 0; i < n; i++) { const sw = (bw - 30 * k) / 14; ctx.fillRect(W / 2 - bw / 2 + 15 * k + i * sw, cy - bh / 2 + 13 * k, sw - 8 * k, bh - 26 * k); }
    ctx.fillStyle = C.ink; ctx.font = font(44 * k, 800, fam); ctx.fillText(Math.round(p * 100) + '%', W / 2, cy + 80 * k); ctx.restore();
  },
  local(X) {
    const { ctx, W, k, cy, lt, C, T } = X, d = prog(lt, 0, 0.5), y = cy - 70 * k - (1 - eBack(d)) * 160 * k, cor = C.acc === C.ink ? VERM : C.acc;
    ctx.save(); ctx.globalAlpha *= eOut(prog(lt, 0.3, 0.3)) * 0.5; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(W / 2, cy + 20 * k, 50 * k, 14 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha *= eOut(d); sombra(ctx, C, k, 0.7); icone(ctx, 'pin', W / 2, y, 170 * k, cor); ctx.restore();
    rotulo(X, T, cy + 110 * k, 62, 800, 0.45);
  },
  calendario(X) {
    const { ctx, W, k, cy, lt, C, T, m, fam } = X, s = pop(X, 0.1), y = cy - 20 * k, cw = 300 * k, chh = 320 * k, [dia, mes] = String(m.valor || '15/01').split(/[/ ]/);
    const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'], mt = MESES[(parseInt(mes, 10) || 1) - 1] || String(mes || '').toUpperCase();
    if (T) rotulo(X, T, y - chh / 2 - 60 * k, 56, 800, 0);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.7); ctx.fillStyle = '#FFFFFF'; rrect(ctx, -cw / 2, -chh / 2, cw, chh, 34 * k); ctx.fill(); semSombra(ctx);
    ctx.fillStyle = C.acc === C.ink ? VERM : C.acc; rrect(ctx, -cw / 2, -chh / 2, cw, 90 * k, 34 * k); ctx.fill(); ctx.fillRect(-cw / 2, -chh / 2 + 50 * k, cw, 40 * k);
    ctx.fillStyle = sobre(C.acc === C.ink ? VERM : C.acc); ctx.font = font(48 * k, 900, fam); ctx.fillText(mt, 0, -chh / 2 + 47 * k);
    ctx.fillStyle = '#111111'; ctx.font = font(150 * k, 900, fam); ctx.fillText(dia || '15', 0, 50 * k); ctx.restore();
  },
  presente(X) {
    const { ctx, W, k, cy, lt, C, T } = X, s = pop(X, 0), ab = eOut(prog(lt, 0.45, 0.35)), y = cy - 70 * k, cor = C.acc === C.ink ? VERM : C.acc;
    if (ab > 0) for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.3, d = 170 * k * ab; ctx.fillStyle = i % 2 ? '#FFC53D' : C.ink; ctx.globalAlpha = 1 - ab * 0.7; ctx.fillRect(W / 2 + Math.cos(a) * d, y - 40 * k + Math.sin(a) * d, 14 * k, 14 * k); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); ctx.rotate(Math.sin(lt * 18) * 0.06 * (lt < 0.45 ? 1 : 0)); sombra(ctx, C, k, 0.7); icone(ctx, 'presente', 0, -ab * 20 * k, 190 * k, cor); ctx.restore();
    rotulo(X, T, y + 160 * k, 64, 900, 0.55);
  },
  alvo(X) {
    const { ctx, W, k, cy, lt, C, T } = X, s = pop(X, 0), y = cy - 70 * k, f = eOut(prog(lt, 0.35, 0.3)), cor = C.acc === C.ink ? VERM : C.acc;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.6); icone(ctx, 'alvo', 0, 0, 200 * k, cor); ctx.restore();
    if (f > 0) { const x0 = W / 2 + 260 * k * (1 - f), y0 = y - 260 * k * (1 - f); ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 10 * k; ctx.lineCap = 'round'; sombra(ctx, C, k, 0.6); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 120 * k, y0 - 120 * k); ctx.stroke(); ctx.restore(); }
    rotulo(X, T, y + 160 * k, 60, 800, 0.55);
  },
};
// lista com marcador desenhado por quem chama (numerada, erros)
function listaGenerica(X, marcador, ruim = false) {
  const { ctx, W, k, cy, lt, C, itens, fam, T, dur } = X, n = Math.max(1, itens.length), passo = clamp((dur * 0.55) / n, 0.25, 0.7), lh = 112 * k, h0 = cy - ((n - 1) * lh) / 2 + (T ? 40 * k : 0);
  if (T) rotulo(X, T, h0 - 110 * k, 58, 800, 0);
  ctx.font = font(54 * k, 700, fam); const largura = Math.min(X.maxW, Math.max(...itens.map((s) => ctx.measureText(s).width), 200 * k) + 170 * k), x0 = W / 2 - largura / 2;
  itens.forEach((s, i) => {
    const a = prog(lt, 0.15 + i * passo, 0.35); if (a <= 0) return; const y = h0 + i * lh;
    ctx.save(); ctx.globalAlpha *= eOut(a); ctx.translate((1 - eOut(a)) * 60 * k, 0); ctx.fillStyle = C.fundo; rrect(ctx, x0, y - 46 * k, largura, 92 * k, 46 * k); ctx.fill();
    marcador(i, x0 + 50 * k, y, eBack(prog(lt, 0.25 + i * passo, 0.35)));
    ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = font(caber(ctx, s, 54 * k, largura - 130 * k, 700, fam), 700, fam); ctx.fillText(s, x0 + 100 * k, y + 2 * k);
    if (ruim) { const r = eOut(prog(lt, 0.4 + i * passo, 0.3)); ctx.strokeStyle = rgba(VERM, 0.85); ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(x0 + 100 * k, y + 2 * k); ctx.lineTo(x0 + 100 * k + ctx.measureText(s).width * r, y + 2 * k); ctx.stroke(); }
    ctx.restore();
  });
}
function grandeSinal(X, ic, cor, palavra) {
  const { ctx, W, k, cy, C, T, fam } = X, s = pop(X, 0), y = cy - 80 * k;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); sombra(ctx, C, k, 0.8); ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(0, 0, 100 * k, 0, Math.PI * 2); ctx.fill(); semSombra(ctx); icone(ctx, ic, 0, 0, 120 * k, '#FFFFFF'); ctx.restore();
  ctx.save(); ctx.globalAlpha *= eOut(prog(X.lt, 0.25, 0.3)); sombra(ctx, C, k); ctx.fillStyle = cor; ctx.font = font(64 * k, 900, fam); ctx.fillText(palavra, W / 2, y + 160 * k); ctx.restore();
  rotulo(X, T, y + 240 * k, 58, 800, 0.4);
}
