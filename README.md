# MyFood 🍅🪐

App de cardápio semanal, estoque de casa e lista de compras, feito a partir do plano alimentar da nutricionista e pensado para **quem mora sozinho e não quer desperdiçar comida**.

## Como usar no iPhone
1. Abra o link do GitHub Pages no **Safari**.
2. Toque em **Compartilhar → Adicionar à Tela de Início**.
3. O app abre em tela cheia, com ícone próprio, e funciona mesmo sem internet.

## Como funciona
- **Estoque**: o que tem em casa, com quantidade aproximada (pacote cheio, ½, unidades) e validade estimada.
- **Cardápio**: 7 dias seguindo o plano. Usa primeiro o que está em casa e o que estraga rápido. Marmita a cada 2 dias, feijão uma vez por semana (congelado em porções) e rodízio de alimentos entre as semanas.
- **Lista**: só o que falta, arredondado para embalagens reais. Compra grande no domingo e hortifruti na quarta, com as folhas e frutas frágeis.
- **Comi!**: desconta do estoque sozinho.
- **Ajustes**: dias de compra, quanto dura a marmita, pessoas, jantares leves, lanches e meta de água.

## Alimentos da casa e opções da casa
- **Novo alimento**: no Estoque, toque em **+** e escolha **Ler print** (print do Desrotulando ou foto da tabela nutricional) ou **Código de barras** (consulta a base aberta Open Food Facts). Também dá para digitar os dados ou partir de um modelo (requeijão, queijos, manteiga, mate, biscoito, macarrão).
- A leitura do print (OCR com Tesseract.js) e do código (zxing-wasm) roda **no próprio celular**. As bibliotecas, ~10 MB, ficam em `vendor/` e só são baixadas no primeiro uso.
- **Opções da casa**: trocas para café, lanche, jantar ou ceia, com limite de vezes por semana. Aparecem com o selo **"fora do plano"** até você marcar "liberado pela nutri" e mostram a comparação de calorias e proteína com a refeição do plano.
- Os valores nutricionais dos alimentos do plano são **aproximados** (tabela TACO e rótulos comuns).

## Dados e backup
Os dados ficam no navegador (localStorage). Em **Ajustes → Backup no GitHub**, cole um *fine-grained token* com permissão **Contents: Read and write** só neste repositório. O app salva `backup/myfood.json` no branch `backup`. Também dá para exportar e importar um arquivo JSON.

> Atenção: se o repositório for público, o arquivo de backup também fica público. Para manter os dados privados, crie um repositório privado só para o backup e informe o nome dele no campo *Repositório*.

## Estrutura
Sem dependências e sem etapa de build: `index.html`, `css/`, `js/` (data, engine, store, icons, app), `sw.js` (offline) e `manifest.webmanifest`.
Fontes: Righteous e Nunito (SIL Open Font License).
