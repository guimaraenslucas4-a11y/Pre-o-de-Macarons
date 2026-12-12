(function (root) {
  'use strict';

  var DEFAULT_CONFIG = Object.freeze({
    ingUnit: 1.85,
    embAvulsa: 0.90,
    custoTorre: 36.00,
    kwhTarifa: 1.0541,
    botijaoP13: 106.36,
    fornadasSeguidas: 1,
    perdaPct: 10,
    margemPct: 55,
    taxaCartaoPct: 0,
    embalagemDupla: false,
    maoDeObraPedido: 0,
    orderType: 'torre',
    customQty: 12,
    mode: 'margem',
    precoManual: 265.33
  });

  var BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  var BRL_4_FORMATTER = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  });

  var NUM_FORMATTER = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function sanitizeConfig(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var orderType = src.orderType === 'unidade' || src.orderType === 'custom' ? src.orderType : 'torre';
    var mode = src.mode === 'preco' ? 'preco' : 'margem';

    return {
      ingUnit: Math.max(0, Number.isFinite(Number(src.ingUnit)) ? Number(src.ingUnit) : DEFAULT_CONFIG.ingUnit),
      embAvulsa: Math.max(0, Number.isFinite(Number(src.embAvulsa)) ? Number(src.embAvulsa) : DEFAULT_CONFIG.embAvulsa),
      custoTorre: Math.max(0, Number.isFinite(Number(src.custoTorre)) ? Number(src.custoTorre) : DEFAULT_CONFIG.custoTorre),
      kwhTarifa: Math.max(0, Number.isFinite(Number(src.kwhTarifa)) ? Number(src.kwhTarifa) : DEFAULT_CONFIG.kwhTarifa),
      botijaoP13: Math.max(0, Number.isFinite(Number(src.botijaoP13)) ? Number(src.botijaoP13) : DEFAULT_CONFIG.botijaoP13),
      fornadasSeguidas: clamp(Math.round(Number(src.fornadasSeguidas) || DEFAULT_CONFIG.fornadasSeguidas), 1, 4),
      perdaPct: clamp(Number.isFinite(Number(src.perdaPct)) ? Number(src.perdaPct) : DEFAULT_CONFIG.perdaPct, 0, 20),
      margemPct: clamp(Number.isFinite(Number(src.margemPct)) ? Number(src.margemPct) : DEFAULT_CONFIG.margemPct, 20, 65),
      taxaCartaoPct: clamp(Number.isFinite(Number(src.taxaCartaoPct)) ? Number(src.taxaCartaoPct) : DEFAULT_CONFIG.taxaCartaoPct, 0, 10),
      embalagemDupla: Boolean(src.embalagemDupla),
      maoDeObraPedido: Math.max(0, Number.isFinite(Number(src.maoDeObraPedido)) ? Number(src.maoDeObraPedido) : DEFAULT_CONFIG.maoDeObraPedido),
      orderType: orderType,
      customQty: clamp(Math.round(Number(src.customQty) || DEFAULT_CONFIG.customQty), 1, 500),
      mode: mode,
      precoManual: Math.max(0, Number.isFinite(Number(src.precoManual)) ? Number(src.precoManual) : DEFAULT_CONFIG.precoManual)
    };
  }

  function resolveQuantity(cfg) {
    if (cfg.orderType === 'torre') return 40;
    if (cfg.orderType === 'unidade') return 1;
    return cfg.customQty;
  }

  function calculatePricing(rawConfig) {
    var cfg = sanitizeConfig(rawConfig);
    var qtd = resolveQuantity(cfg);

    // Tarifas e equipamentos fixos (KitchenAid 300W + Progás 4 prateleiras + Fogão a gás)
    var glpKg = cfg.botijaoP13 / 13;
    var custoBatedeira30 = 0.300 * (7 / 60) * cfg.kwhTarifa;
    var custoFornoAssar30 = 0.25 * cfg.kwhTarifa;
    var custoFornoPre30 = 0.24 * cfg.kwhTarifa;
    var custoGas30 = 0.220 * (8 / 60) * glpKg;

    var utilLote30 = custoBatedeira30 + custoFornoAssar30 + custoGas30 + (custoFornoPre30 / cfg.fornadasSeguidas);
    var utilUnit = utilLote30 / 30;

    // Custo efetivo considerando perda de casquinhas (não incide sobre embalagem)
    var fatorPerda = 1 / (1 - cfg.perdaPct / 100);
    var ingEfetivo = cfg.ingUnit * fatorPerda;
    var utilEfetivo = utilUnit * fatorPerda;

    var embTorreUnit = cfg.custoTorre / 40;
    var embUnit = cfg.embalagemDupla
      ? (cfg.embAvulsa + embTorreUnit)
      : (cfg.orderType === 'torre' ? embTorreUnit : cfg.embAvulsa);

    var ingTotal = ingEfetivo * qtd;
    var utilTotal = utilEfetivo * qtd;
    var embTotal = embUnit * qtd;
    var maoDeObra = cfg.maoDeObraPedido;

    var custoDiretoPedido = ingTotal + utilTotal + embTotal + maoDeObra;
    var custoUnitario = qtd > 0 ? custoDiretoPedido / qtd : 0;

    var precoFinal = 0;
    var valorTaxa = 0;
    var lucroLivre = 0;
    var margemRealPct = 0;

    if (cfg.mode === 'margem') {
      var denom = Math.max(0.05, 1 - cfg.margemPct / 100 - cfg.taxaCartaoPct / 100);
      precoFinal = custoDiretoPedido / denom;
      valorTaxa = precoFinal * (cfg.taxaCartaoPct / 100);
      lucroLivre = precoFinal - custoDiretoPedido - valorTaxa;
      margemRealPct = precoFinal > 0 ? (lucroLivre / precoFinal) * 100 : 0;
    } else {
      precoFinal = cfg.precoManual;
      valorTaxa = precoFinal * (cfg.taxaCartaoPct / 100);
      lucroLivre = precoFinal - custoDiretoPedido - valorTaxa;
      margemRealPct = precoFinal > 0 ? (lucroLivre / precoFinal) * 100 : 0;
    }

    var precoUnitario = qtd > 0 ? precoFinal / qtd : 0;

    var embLabel = cfg.embalagemDupla
      ? 'Torre + embalagem'
      : (cfg.orderType === 'torre' ? 'Estrutura da torre' : 'Embalagem');

    var slices = [
      { key: 'ing', label: 'Ingredientes', value: ingTotal, color: '#E07A5F' },
      { key: 'util', label: 'Energia e gás', value: utilTotal, color: '#F2B84B' },
      { key: 'emb', label: embLabel, value: embTotal, color: '#7B8CDE' }
    ];

    if (maoDeObra > 0.004) {
      slices.push({ key: 'mao', label: 'Mão de obra', value: maoDeObra, color: '#A8759C' });
    }
    if (cfg.taxaCartaoPct > 0) {
      slices.push({ key: 'taxa', label: 'Taxa de pagamento', value: valorTaxa, color: '#C95D63' });
    }
    slices.push({
      key: 'lucro',
      label: 'Quanto sobra livre',
      value: lucroLivre,
      barValue: Math.max(0, lucroLivre),
      color: '#3D9970'
    });

    // Compute shares relative to precoFinal (or total positive bar when lucro < 0)
    var barTotal = slices.reduce(function (acc, s) {
      return acc + (typeof s.barValue === 'number' ? s.barValue : Math.max(0, s.value));
    }, 0);

    slices = slices.map(function (s) {
      var bv = typeof s.barValue === 'number' ? s.barValue : Math.max(0, s.value);
      var pctOfPrice = precoFinal > 0 ? (s.value / precoFinal) * 100 : 0;
      var pctOfBar = barTotal > 0 ? (bv / barTotal) * 100 : 0;
      return {
        key: s.key,
        label: s.label,
        value: s.value,
        barValue: bv,
        pctOfPrice: pctOfPrice,
        pctOfBar: pctOfBar,
        color: s.color
      };
    });

    return {
      config: cfg,
      qtd: qtd,
      glpKg: glpKg,
      custoBatedeira30: custoBatedeira30,
      custoFornoAssar30: custoFornoAssar30,
      custoFornoPre30: custoFornoPre30,
      custoGas30: custoGas30,
      utilLote30: utilLote30,
      utilUnit: utilUnit,
      prodUnitSemPerda: cfg.ingUnit + utilUnit,
      ingEfetivo: ingEfetivo,
      utilEfetivo: utilEfetivo,
      embUnit: embUnit,
      ingTotal: ingTotal,
      utilTotal: utilTotal,
      embTotal: embTotal,
      maoDeObra: maoDeObra,
      custoDiretoPedido: custoDiretoPedido,
      custoUnitario: custoUnitario,
      precoFinal: precoFinal,
      precoUnitario: precoUnitario,
      valorTaxa: valorTaxa,
      lucroLivre: lucroLivre,
      margemRealPct: margemRealPct,
      barTotal: barTotal,
      slices: slices
    };
  }

  function formatBRL(val) {
    return BRL_FORMATTER.format(Number.isFinite(val) ? val : 0);
  }

  function formatBRL4(val) {
    return BRL_4_FORMATTER.format(Number.isFinite(val) ? val : 0);
  }

  function formatPct(val) {
    var safe = Number.isFinite(val) ? val : 0;
    return NUM_FORMATTER.format(safe) + '%';
  }

  function parseBRNumber(str) {
    if (typeof str === 'number') return Number.isFinite(str) ? str : NaN;
    if (typeof str !== 'string') return NaN;
    var cleaned = str.trim().replace(/\s+/g, '');
    if (!cleaned) return NaN;
    // Handle both 1.234,56 and 1234.56 / 265,33
    if (cleaned.indexOf(',') !== -1) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    }
    var num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : NaN;
  }

  function getPaymentLabel(taxaPct) {
    if (taxaPct <= 0) return 'no Pix';
    if (Math.abs(taxaPct - 2) < 0.05) return 'no cartão de débito';
    if (Math.abs(taxaPct - 4) < 0.05) return 'no cartão de crédito';
    return 'no cartão';
  }

  function buildWhatsAppQuote(result) {
    var cfg = result.config;
    var qtd = result.qtd;
    var paymentText = getPaymentLabel(cfg.taxaCartaoPct);
    var lines = ['Olá! Segue o orçamento dos macarons:'];

    if (cfg.orderType === 'torre') {
      lines.push('• *Torre de Macarons (40 unidades)* — ' + formatBRL(result.precoFinal) + ' (' + paymentText + ')');
      lines.push('• Já inclui a estrutura da torre pronta para servir.');
    } else if (qtd === 1) {
      lines.push('• *1 macaron artesanal* — ' + formatBRL(result.precoFinal) + ' (' + paymentText + ')');
    } else {
      lines.push('• *' + qtd + ' macarons artesanais* — ' + formatBRL(result.precoFinal) + ' (' + paymentText + ')');
      lines.push('• Sai a ' + formatBRL(result.precoUnitario) + ' por unidade.');
    }

    lines.push('Qualquer dúvida ou escolha de sabores, estou por aqui!');
    return lines.join('\n');
  }

  function hasCustomSettings(cfg) {
    return (
      cfg.fornadasSeguidas !== DEFAULT_CONFIG.fornadasSeguidas ||
      Math.abs(cfg.maoDeObraPedido - DEFAULT_CONFIG.maoDeObraPedido) > 0.001 ||
      cfg.embalagemDupla !== DEFAULT_CONFIG.embalagemDupla ||
      Math.abs(cfg.ingUnit - DEFAULT_CONFIG.ingUnit) > 0.0001 ||
      Math.abs(cfg.embAvulsa - DEFAULT_CONFIG.embAvulsa) > 0.0001 ||
      Math.abs(cfg.custoTorre - DEFAULT_CONFIG.custoTorre) > 0.0001 ||
      Math.abs(cfg.kwhTarifa - DEFAULT_CONFIG.kwhTarifa) > 0.0001 ||
      Math.abs(cfg.botijaoP13 - DEFAULT_CONFIG.botijaoP13) > 0.0001
    );
  }

  root.MacaronPricing = {
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    sanitizeConfig: sanitizeConfig,
    calculatePricing: calculatePricing,
    formatBRL: formatBRL,
    formatBRL4: formatBRL4,
    formatPct: formatPct,
    parseBRNumber: parseBRNumber,
    getPaymentLabel: getPaymentLabel,
    buildWhatsAppQuote: buildWhatsAppQuote,
    hasCustomSettings: hasCustomSettings
  };
})(typeof window !== 'undefined' ? window : globalThis);
