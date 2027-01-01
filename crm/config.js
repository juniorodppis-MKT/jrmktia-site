/* =====================================================================
   Configuração deste CRM. É o ÚNICO arquivo que muda de um cliente
   para outro. Troque os valores abaixo e publique a pasta de novo.
   ===================================================================== */
window.APP_CONFIG = {
  // Supabase: Project Settings > API (ou "Connect") do projeto
  supabaseUrl: 'https://lpddrmhohllwnbcnzhrs.supabase.co',
  supabaseAnonKey: 'sb_publishable_8HNGmOFmL2uZNOss04A2Hw_KllOY_qO', // chave "anon" / "publishable" (pode ficar no site)

  // Marca que aparece na tela de login e como padrão no primeiro acesso.
  // Depois do primeiro login, o próprio cliente ajusta tudo em Ajustes.
  marca: {
    nome: 'jr•mkt IA',
    cor: '#0f172a',      // cor principal (topo e menu)
    destaque: '#15803d', // cor dos botões
    logoHtml: 'jr<i style="width:.3em;height:.3em;margin:0 -.2em;transform:translateY(.12em)"></i>mkt<b style="background:#15803d;color:#fff;font-size:.66em;letter-spacing:0;padding:.1em .34em;border-radius:.26em">IA</b>', // logo desenhada em texto na tela de login
    logo: ''             // opcional: endereço de uma imagem PNG/JPG, ex.: '/logo.png'
  },

  // Texto pequeno embaixo do login
  rodape: 'Sistema de agenda e clientes · suporte jr•mkt IA'
};
