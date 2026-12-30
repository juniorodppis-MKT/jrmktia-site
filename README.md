# jr•mkt IA – site

Site público da jr•mkt IA, publicado no GitHub Pages em https://jrmktia.com.br

- `index.html`: landing page
- `privacidade.html`: política de privacidade
- `diagnostico.html`: formulário de diagnóstico
- `formulario-whatsapp/`: ficha do WhatsApp Business para clientes (grava em `questionario_respostas` no Supabase, pela função `salvar_ficha_whatsapp`)
- `sementinha/`: página do projeto Sementinha, educação ambiental pelo WhatsApp
- `crm/`: CRM da jr•mkt IA com login (Supabase). `config.js` guarda só o endereço e a chave pública; a chave secreta nunca entra aqui. A biblioteca do Supabase fica fixada em `supabase-2.121.0.js`
- `demo-crm/`: demonstração do CRM com dados inventados
- `robots.txt`, `sitemap.xml`, `llms.txt`: leitura do site por buscadores e assistentes de IA. Ao mudar preços ou serviços no `index.html`, atualizar também o `llms.txt`
- `404.html`: página de endereço não encontrado
- `icone.svg`, `icone-180.png`, `icone-512.png`, `compartilhar.png`: ícone do site e imagem da prévia do link
