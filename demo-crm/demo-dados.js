/* =====================================================================
   CRM jr•mkt IA · MODO DEMONSTRAÇÃO
   Tudo roda no próprio navegador (localStorage), com dados fictícios
   de um negócio exemplo. Nada é enviado para servidor nenhum.
   ===================================================================== */
(function () {
  'use strict';
  var CHAVE = 'crm-demo-jrmkt-v1';
  window.APP_CONFIG = {
    marca: { nome: 'Clínica Exemplo', cor: '#0f172a', destaque: '#15803d', logo: '' },
    rodape: 'Demonstração · jr•mkt IA'
  };

  var TZ = 'America/Sao_Paulo';
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function dia(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function iso(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); }

  function semente() {
    var c = function (id, nome, wa, etapa, origem, obs, retorno, criado) {
      return [id, { nome: nome, whatsapp: wa, email: '', etapa: etapa, origem: origem, obs: obs, retorno: retorno, criadoEm: iso(criado),
        lgpdStatus: 'aceito', lgpdAceite: iso(criado), lgpdData: iso(criado) }];
    };
    var clientes = [
      c('c1', 'Mariana Souza', '5541990000001', 'Novo contato', 'WhatsApp (agente IA)', '[' + dia(0).split('-').reverse().join('/') + ' 07:42 · WhatsApp (agente IA)] Viu o anúncio de limpeza de pele no Instagram. Quer horário no sábado de manhã. Próximo passo: confirmar horário.', dia(0), 0),
      c('c2', 'Rafael Lima', '5541990000002', 'Em conversa', 'Anúncio Google', 'Pesquisou "clínica de estética perto de mim". Perguntou valores do pacote de 4 sessões. Agente IA enviou o link de agendamento.', dia(1), -2),
      c('c3', 'Juliana Prado', '5541990000003', 'Proposta enviada', 'Anúncio Instagram', 'Pacote de 6 sessões enviado por WhatsApp. Pediu para pensar até sexta.', dia(2), -5),
      c('c4', 'Patrícia Gomes', '5541990000004', 'Cliente', 'Indicação', 'Cliente desde outubro. Faz manutenção mensal.', dia(14), -60),
      c('c5', 'Carlos Menezes', '5541990000005', 'Cliente', 'Perfil da Empresa no Google', 'Chegou pelo Google Maps. Fechou pacote de 4 sessões.', dia(7), -21),
      c('c6', 'Fernanda Rocha', '5541990000006', 'Em conversa', 'WhatsApp (agente IA)', 'Mandou mensagem às 23h10; o agente IA respondeu na hora e marcou avaliação.', dia(0), -1),
      c('c7', 'Bruno Alves', '5541990000007', 'Inativo', 'Anúncio Facebook', 'Não respondeu os dois últimos retornos. Tentar de novo no próximo mês.', dia(30), -40),
      c('c8', 'Aline Martins', '5541990000008', 'Novo contato', 'Anúncio Instagram', 'Chegou pelo remarketing. Quer saber se atende convênio.', dia(0), 0)
    ];
    var a = function (id, cid, titulo, tipo, data, hora, status) { return [id, { clienteId: cid, titulo: titulo, tipo: tipo, data: data, hora: hora, duracao: 60, status: status, obs: '', criadoEm: iso(-3) }]; };
    var agenda = [
      a('a1', 'c4', 'Manutenção mensal', 'Atendimento', dia(0), '09:00', 'confirmado'),
      a('a2', 'c6', 'Avaliação gratuita', 'Atendimento', dia(0), '11:00', 'agendado'),
      a('a3', 'c5', 'Sessão 2 de 4', 'Atendimento', dia(0), '15:00', 'confirmado'),
      a('a4', 'c1', 'Limpeza de pele', 'Atendimento', dia(2), '09:30', 'agendado'),
      a('a5', 'c3', 'Retorno da proposta', 'Retorno', dia(2), '17:00', 'agendado'),
      a('a6', 'c2', 'Avaliação', 'Atendimento', dia(3), '10:00', 'agendado'),
      a('a7', 'c5', 'Sessão 1 de 4', 'Atendimento', dia(-7), '15:00', 'concluido'),
      a('a8', 'c7', 'Avaliação', 'Atendimento', dia(-10), '14:00', 'faltou')
    ];
    var f = function (id, tipo, descricao, categoria, valor, venc, pago, cid) { return [id, { tipo: tipo, descricao: descricao, categoria: categoria, valor: valor, venc: venc, pago: pago, pagoEm: pago ? venc : '', clienteId: cid || '', forma: 'Pix', criadoEm: iso(-20) }]; };
    var financeiro = [
      f('f1', 'entrada', 'Pacote 4 sessões · Carlos Menezes', 'Serviços', 880, dia(-21), true, 'c5'),
      f('f2', 'entrada', 'Manutenção mensal · Patrícia Gomes', 'Serviços', 220, dia(0), false, 'c4'),
      f('f3', 'entrada', 'Limpeza de pele · avulso', 'Serviços', 180, dia(-3), true),
      f('f4', 'saida', 'Anúncios Instagram e Facebook', 'Marketing', 600, dia(-15), true),
      f('f5', 'saida', 'Anúncios Google', 'Marketing', 400, dia(-15), true),
      f('f6', 'saida', 'Aluguel da sala', 'Fixas', 1800, dia(5), false),
      f('f7', 'entrada', 'Pacote 6 sessões · Juliana Prado (se fechar)', 'Serviços', 1260, dia(10), false, 'c3')
    ];
    var p = function (id, rede, status, data, legenda) { return [id, { rede: rede, status: status, data: data, hora: '18:00', legenda: legenda, assinar: true, imagem: '', criadoEm: iso(-2) }]; };
    var posts = [
      p('p1', 'Instagram e Facebook', 'Publicado', dia(-2), 'Pele cansada depois do fim de ano? Agende sua avaliação gratuita pelo WhatsApp.'),
      p('p2', 'Instagram', 'Aguardando aprovação', dia(1), '3 cuidados com a pele no verão de Curitiba (sim, ele existe).'),
      p('p3', 'Instagram e Facebook', 'Ideia', dia(4), 'Antes e depois: tratamento de 4 sessões (com autorização da cliente).')
    ];
    var o = {};
    function col(lista) { var m = {}; lista.forEach(function (x) { m[x[0]] = x[1]; }); return m; }
    o.clientes = col(clientes); o.agenda = col(agenda); o.financeiro = col(financeiro); o.posts = col(posts);
    o.orcamentos = {}; o.contratos = {};
    o.config = { geral: { nome: 'Clínica Exemplo', cor: '#0f172a', destaque: '#15803d', whatsapp: '41990000000',
      linkAgenda: 'https://calendar.app.google/51ACBTT92JLogJCf6', dias: [1, 2, 3, 4, 5, 6], inicio: '08:00', fim: '19:00', duracao: 60,
      tipos: 'Atendimento, Avaliação, Retorno' } };
    return o;
  }

  var dados;
  try { dados = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { dados = null; }
  if (!dados) dados = semente();
  function persistir() { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) {} }
  persistir();

  var colL = {}, docL = {};
  function novoId() { return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[^a-z0-9]/gi, ''); }
  function snapCol(col) { var m = dados[col] || {}; return { docs: Object.keys(m).map(function (id) { return { id: id, data: function () { return m[id]; } }; }) }; }
  function snapDoc(col, id) { var d = (dados[col] || {})[id]; return { id: id, exists: !!d, data: function () { return d; } }; }
  function avisar(col, id) {
    (colL[col] || []).forEach(function (f) { try { f(snapCol(col)); } catch (e) { console.error(e); } });
    (docL[col + '/' + id] || []).forEach(function (f) { try { f(snapDoc(col, id)); } catch (e) { console.error(e); } });
  }
  function gravar(col, id, d) { (dados[col] || (dados[col] = {}))[id] = JSON.parse(JSON.stringify(d || {})); persistir(); avisar(col, id); return Promise.resolve(); }
  function apagar(col, id) { if (dados[col]) delete dados[col][id]; persistir(); avisar(col, id); return Promise.resolve(); }

  var db = {
    collection: function (col) {
      return {
        doc: function (id) { id = id || novoId(); return { id: id, set: function (d) { return gravar(col, id, d); }, delete: function () { return apagar(col, id); } }; },
        onSnapshot: function (cb) { (colL[col] || (colL[col] = [])).push(cb); setTimeout(function () { cb(snapCol(col)); }, 0); return function () { colL[col] = colL[col].filter(function (f) { return f !== cb; }); }; }
      };
    },
    doc: function (path) {
      var i = path.indexOf('/'), col = path.slice(0, i), id = path.slice(i + 1);
      return {
        id: id,
        set: function (d) { return gravar(col, id, d); },
        delete: function () { return apagar(col, id); },
        onSnapshot: function (cb) { var k = col + '/' + id; (docL[k] || (docL[k] = [])).push(cb); setTimeout(function () { cb(snapDoc(col, id)); }, 0); return function () { docL[k] = docL[k].filter(function (f) { return f !== cb; }); }; }
      };
    }
  };
  var downloads = { save: async function (o) { var url = URL.createObjectURL(o.data), a = document.createElement('a'); a.href = url; a.download = o.filename || 'arquivo'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500); } };
  window.claude = { use: function (n) { return Promise.resolve(n === 'db' ? db : n === 'downloads' ? downloads : null); } };

  /* ---------- faixa de demonstração ---------- */
  var css = '#demoBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%) translateY(120%);z-index:60;display:flex;align-items:center;gap:10px;flex-wrap:nowrap;justify-content:center;white-space:nowrap;' +
    'background:#0f172a;color:#fff;border:1px solid #4ade8055;border-radius:999px;padding:8px 10px 8px 16px;font:500 14px Inter,system-ui,sans-serif;box-shadow:0 12px 40px #0006;animation:demoIn .7s .6s cubic-bezier(.2,.9,.3,1.2) forwards;max-width:calc(100% - 24px)}' +
    '#demoBar b{color:#4ade80}#demoBar .pt{width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 0 0 #4ade80;animation:demoPulse 1.8s infinite}' +
    '#demoBar a,#demoBar button{border:0;border-radius:999px;padding:8px 14px;font:600 13px Inter,sans-serif;cursor:pointer;text-decoration:none}' +
    '#demoBar a{background:#4ade80;color:#0f172a}#demoBar button{background:#ffffff1f;color:#fff}' +
    '@keyframes demoIn{to{transform:translateX(-50%) translateY(0)}}@keyframes demoPulse{70%{box-shadow:0 0 0 10px #4ade8000}100%{box-shadow:0 0 0 0 #4ade8000}}' +
    '@media (max-width:760px){#demoBar{flex-wrap:wrap;white-space:normal;border-radius:20px}}@media (prefers-reduced-motion:reduce){#demoBar{animation:none;transform:translateX(-50%)}#demoBar .pt{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div'); bar.id = 'demoBar';
    bar.innerHTML = '<span class="pt"></span><span><b>Demonstração</b> com dados fictícios. Mexa à vontade.</span>' +
      '<button type="button" id="demoReset">Recomeçar</button>' +
      '<a href="https://wa.me/5541999173763?text=' + encodeURIComponent('Olá! Vi a demonstração do CRM e quero isso no meu negócio.') + '" target="_blank" rel="noopener">Quero no meu negócio</a>';
    document.body.appendChild(bar);
    document.getElementById('demoReset').onclick = function () { localStorage.removeItem(CHAVE); location.reload(); };
  });
})();
