# Grade de Campo · Figueira Branca

Página da grade mensal das saídas de campo, com o contador da carta 1 do Residencial Cambarah.

- `conteudo/site.html`: a página. Não é publicada direto; sai pela função `api/pagina.js`.
- `conteudo/cartas.html`: modelos das cartas do condomínio (Cambarah), em `/cartas`.
- `api/pagina.js`: serve as páginas. **Desde 29.12.2026 abre sem código.** Para voltar a exigir o código, crie na Vercel `EXIGIR_CODIGO=sim` (com `CODIGO` definido); aí ela confere o código e grava um cookie por 1 ano.
- `api/cambarah.js`: contador da carta 1 do Cambarah em Vercel Blob (`cambarah/<pessoa>/<momento>.json`; vale o mais recente de cada pessoa; o total é a soma).
- `api/escolas.js`: lê e grava o controle das cartas em Vercel Blob (`escolas/<id>/<momento>.json`, um arquivo por gravação; vale o mais recente).

Na Vercel: Framework = Other, Output Directory = `public`, variável `CODIGO` em Production, e um Blob store conectado ao projeto (injeta `BLOB_READ_WRITE_TOKEN`).
Link para os irmãos: `21r.link/grade-figueira`
