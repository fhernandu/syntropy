const productsInput = document.getElementById('productsInput');
const standardBaseInput = document.getElementById('standardBaseInput');
const enrichedBaseInput = document.getElementById('enrichedBaseInput');
const resultOutput = document.getElementById('resultOutput');
const classifyBtn = document.getElementById('classifyBtn');
const resetBtn = document.getElementById('resetBtn');

const examples = {
  products: [
    { id: 1, nome: 'Arroz Integral 1kg' },
    { id: 2, nome: 'Notebook Gamer RTX' },
    { id: 3, nome: 'Sabonete líquido lavanda' },
    { id: 4, nome: 'Azeite Extra Virgem 500ml' },
    { id: 5, nome: 'Cadeira ergonômica escritório' }
  ],
  standardBase: {
    categorias: [
      { nome: 'Alimentos', palavrasChave: ['arroz', 'azeite', 'feijão', 'macarrão'], prioridade: 1 },
      { nome: 'Eletrônicos', palavrasChave: ['notebook', 'smartphone', 'tv', 'monitor'], prioridade: 2 },
      { nome: 'Higiene', palavrasChave: ['sabonete', 'shampoo', 'creme dental'], prioridade: 3 },
      { nome: 'Móveis', palavrasChave: ['cadeira', 'mesa', 'armário'], prioridade: 4 }
    ]
  },
  enrichedBase: {
    sinonimos: {
      'laptop': 'notebook',
      'extra virgem': 'azeite',
      'liquido': 'líquido'
    },
    categoriasExtras: [
      { nome: 'Perfumaria', palavrasChave: ['lavanda', 'perfume', 'colônia'], prioridade: 2 }
    ],
    mapeamentoManual: {
      'cadeira ergonômica escritório': 'Móveis'
    }
  }
};

const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const fillExamples = () => {
  productsInput.value = JSON.stringify(examples.products, null, 2);
  standardBaseInput.value = JSON.stringify(examples.standardBase, null, 2);
  enrichedBaseInput.value = JSON.stringify(examples.enrichedBase, null, 2);
  resultOutput.textContent = 'Clique em "Classificar produtos".';
};

const parseJson = (raw, fieldName) => {
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`JSON inválido em: ${fieldName}`);
  }
};

const buildCategoryRules = (standardBase, enrichedBase) => {
  const fromStandard = standardBase.categorias || [];
  const fromEnriched = enrichedBase.categoriasExtras || [];

  return [...fromStandard, ...fromEnriched]
    .map((category) => ({
      ...category,
      nome: category.nome,
      prioridade: category.prioridade ?? 999,
      palavrasChaveNormalizadas: (category.palavrasChave || []).map(normalize)
    }))
    .sort((a, b) => a.prioridade - b.prioridade);
};

const applySynonyms = (normalizedText, synonyms = {}) => {
  let text = normalizedText;
  for (const [source, target] of Object.entries(synonyms)) {
    const sourceNorm = normalize(source);
    const targetNorm = normalize(target);
    text = text.replaceAll(sourceNorm, targetNorm);
  }
  return text;
};

const classify = () => {
  const products = parseJson(productsInput.value, 'Produtos (entrada)');
  const standardBase = parseJson(standardBaseInput.value, 'Base padrão');
  const enrichedBase = parseJson(enrichedBaseInput.value, 'Base enriquecida');

  const rules = buildCategoryRules(standardBase, enrichedBase);
  const synonyms = enrichedBase.sinonimos || {};
  const manualMap = Object.fromEntries(
    Object.entries(enrichedBase.mapeamentoManual || {}).map(([name, category]) => [
      normalize(name),
      category
    ])
  );

  return products.map((product) => {
    const originalName = product.nome || '';
    const normalizedName = normalize(originalName);

    if (manualMap[normalizedName]) {
      return {
        ...product,
        categoria: manualMap[normalizedName],
        origemClassificacao: 'mapeamentoManual'
      };
    }

    const enrichedName = applySynonyms(normalizedName, synonyms);
    const matchedCategory = rules.find((rule) =>
      rule.palavrasChaveNormalizadas.some((keyword) => enrichedName.includes(keyword))
    );

    return {
      ...product,
      categoria: matchedCategory?.nome || 'Não classificado',
      origemClassificacao: matchedCategory ? 'regras' : 'sem_correspondencia'
    };
  });
};

classifyBtn.addEventListener('click', () => {
  try {
    const result = classify();
    resultOutput.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    resultOutput.textContent = String(error.message || error);
  }
});

resetBtn.addEventListener('click', fillExamples);

fillExamples();
