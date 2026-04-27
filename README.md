# Classificador de Produtos

Site simples (HTML/CSS/JS) para classificar produtos usando:

- **Base padrão**: categorias e palavras-chave iniciais.
- **Base enriquecida**: sinônimos, categorias extras e mapeamento manual.

## Como usar

1. Abra `index.html` no navegador.
2. Ajuste os JSONs de entrada:
   - Produtos
   - Base padrão
   - Base enriquecida
3. Clique em **Classificar produtos**.

## Lógica de classificação

1. Primeiro tenta `mapeamentoManual` da base enriquecida.
2. Se não houver mapeamento manual, aplica `sinonimos` no nome do produto.
3. Busca categoria por prioridade (menor valor = maior prioridade) em:
   - `categorias` da base padrão
   - `categoriasExtras` da base enriquecida
4. Se nada casar, marca como `Não classificado`.
