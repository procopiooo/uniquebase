# Novo site Uniquebase

Site estático (HTML, CSS e JS puros), completo: todas as páginas, estilos, scripts e imagens estão aqui. Todo o texto já vem no HTML, sem depender de JavaScript para aparecer.

## Como subir na Vercel
Suba o conteúdo desta pasta inteiro, como está. Não precisa de nenhum arquivo do site antigo.

- Pelo GitHub: no repositório do site, use Add file > Upload files, arraste todo o conteúdo desta pasta e confirme. Se a Vercel estiver ligada a esse repositório, ela publica sozinha.
- Pelo terminal: dentro desta pasta, rode `npx vercel link` (escolha o projeto) e depois `npx vercel --prod`.

O domínio usado nas URLs canônicas e no sitemap é https://www.uniquebase.com.br.

## URLs limpas
O `vercel.json` liga as URLs sem `.html` (`/solucoes`, `/contato`...), que são as mesmas do site atual, e redireciona `/portfolio` para `/clientes`. Os links internos já usam esse formato, então abra o site pela Vercel, não direto pelo arquivo.

## SEO e GEO
- Title, description, canonical, Open Graph e Twitter Cards em todas as páginas, com nicho e cidade.
- JSON-LD em todas as páginas: Organization/LocalBusiness, WebSite, WebPage e trilha de navegação. A home e Soluções trazem os três sistemas como SoftwareApplication, Serviços traz cada serviço como Service, e a home traz o FAQPage.
- Perguntas frequentes visíveis na página inicial.
- `robots.txt`, `sitemap.xml` e `llms.txt` na raiz.
- Depois do deploy, envie o sitemap no Google Search Console.

## Imagens
- `imagens/logo.png`: logo do topo e do rodapé.
- `imagens/clientes/`: fotos dos cases de sucesso.
- `imagens/portfolio/`: logos da página Clientes.
- `imagens/instagram.jpg`: print do Instagram no celular da página inicial.
