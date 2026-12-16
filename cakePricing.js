(function (root) {
  'use strict';

  var ENERGY_SPECS = Object.freeze({
    ovenMinutes: 45,
    ovenWatts: 2000,
    ovenKwh: 1.50,
    freezerHours: 1,
    freezerWatts: 150,
    freezerKwh: 0.15,
    totalKwh: 1.65
  });

  var DEFAULT_ITEMS_DATA = [
    // Bolo base (aplica em Bolo e Kit Festa)
    {
      id: 'bolo_ovos',
      name: 'Ovos',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 15.99,
      packSize: 30,
      unit: 'un',
      usedQty: 3,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_farinha',
      name: 'Farinha de trigo',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 3.99,
      packSize: 1000,
      unit: 'g',
      usedQty: 150,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_acucar',
      name: 'Açúcar',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 10.00,
      packSize: 2000,
      unit: 'g',
      usedQty: 100,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_fermento',
      name: 'Fermento em pó',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 5.00,
      packSize: 100,
      unit: 'g',
      usedQty: 10,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_chantilly',
      name: 'Chantilly',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 23.00,
      packSize: 1000,
      unit: 'ml',
      usedQty: 200,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_leite_cond',
      name: 'Leite condensado (bolo)',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 6.00,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_creme_leite',
      name: 'Creme de leite (bolo)',
      category: 'ingrediente',
      scope: 'ambos',
      pricingType: 'receita',
      packPrice: 2.60,
      packSize: 1,
      unit: 'un',
      usedQty: 2,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_prato',
      name: 'Prato de isopor',
      category: 'material',
      scope: 'ambos',
      pricingType: 'fixo',
      packPrice: 0,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 1.00,
      enabled: true,
      isDefault: true
    },
    {
      id: 'bolo_caixa',
      name: 'Caixa de transporte do bolo',
      category: 'material',
      scope: 'ambos',
      pricingType: 'fixo',
      packPrice: 0,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 3.00,
      enabled: true,
      isDefault: true
    },
    // Adicionais do Kit Festa (somados apenas no Kit Festa)
    {
      id: 'kit_leite_cond',
      name: 'Leite condensado (25 brigadeiros)',
      category: 'ingrediente',
      scope: 'kit',
      pricingType: 'receita',
      packPrice: 6.00,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'kit_creme_leite',
      name: 'Creme de leite (25 brigadeiros)',
      category: 'ingrediente',
      scope: 'kit',
      pricingType: 'receita',
      packPrice: 2.80,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'kit_granulado',
      name: 'Granulado (25 brigadeiros)',
      category: 'ingrediente',
      scope: 'kit',
      pricingType: 'receita',
      packPrice: 18.00,
      packSize: 500,
      unit: 'g',
      usedQty: 100,
      fixedPrice: 0,
      enabled: true,
      isDefault: true,
      isGranulado: true,
      docesCount: 25
    },
    {
      id: 'kit_forminha_papel',
      name: 'Forminhas de papel (25 un)',
      category: 'material',
      scope: 'kit',
      pricingType: 'receita',
      packPrice: 2.00,
      packSize: 100,
      unit: 'un',
      usedQty: 25,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'kit_forma_petala',
      name: 'Forma pétala (25 un)',
      category: 'material',
      scope: 'kit',
      pricingType: 'receita',
      packPrice: 3.50,
      packSize: 50,
      unit: 'un',
      usedQty: 25,
      fixedPrice: 0,
      enabled: true,
      isDefault: true
    },
    {
      id: 'kit_caixa',
      name: 'Caixa exclusiva do Kit Festa',
      category: 'material',
      scope: 'kit',
      pricingType: 'fixo',
      packPrice: 0,
      packSize: 1,
      unit: 'un',
      usedQty: 1,
      fixedPrice: 2.50,
      enabled: true,
      isDefault: true
    }
  ];

  var BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  var NUM_1_FORMATTER = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  var NUM_DEC_FORMATTER = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function cloneItem(item) {
    return Object.assign({}, item);
  }

  function cloneDefaultItems() {
    return DEFAULT_ITEMS_DATA.map(cloneItem);
  }

  var DEFAULT_CONFIG = Object.freeze({
    orderType: 'bolo',
    qty: 1,
    mode: 'margem',
    margemPct: 71,
    precoManual: 85.00,
    custosInvisiveisPct: 0,
    maoDeObraPedido: 0,
    taxaCartaoPct: 0,
    kwhTarifa: 1.0541,
    whatsappFormat: 'cliente',
    items: cloneDefaultItems()
  });

  function sanitizeItem(raw, fallbackIndex) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var category = src.category === 'material' || src.category === 'adicional' ? src.category : 'ingrediente';
    var scope = src.scope === 'bolo' || src.scope === 'kit' ? src.scope : 'ambos';
    var pricingType = src.pricingType === 'fixo' ? 'fixo' : 'receita';
    var unit = src.unit === 'ml' || src.unit === 'un' ? src.unit : 'g';

    var clean = {
      id: typeof src.id === 'string' && src.id.trim() ? src.id.trim() : ('item_' + (fallbackIndex || 0)),
      name: typeof src.name === 'string' && src.name.trim() ? src.name.trim() : 'Item sem nome',
      category: category,
      scope: scope,
      pricingType: pricingType,
      packPrice: Math.max(0, Number.isFinite(Number(src.packPrice)) ? Number(src.packPrice) : 0),
      packSize: Math.max(0.01, Number.isFinite(Number(src.packSize)) && Number(src.packSize) > 0 ? Number(src.packSize) : 1),
      unit: unit,
      usedQty: Math.max(0, Number.isFinite(Number(src.usedQty)) ? Number(src.usedQty) : 0),
      fixedPrice: Math.max(0, Number.isFinite(Number(src.fixedPrice)) ? Number(src.fixedPrice) : 0),
      enabled: src.enabled !== false,
      isDefault: Boolean(src.isDefault)
    };

    if (src.isGranulado || clean.id === 'kit_granulado') {
      clean.isGranulado = true;
      clean.docesCount = Number.isFinite(Number(src.docesCount)) && Number(src.docesCount) > 0 ? Number(src.docesCount) : 25;
    }

    return clean;
  }

  function sanitizeConfig(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var orderType = src.orderType === 'kit' ? 'kit' : 'bolo';
    var mode = src.mode === 'preco' ? 'preco' : 'margem';
    var whatsappFormat = src.whatsappFormat === 'interno' ? 'interno' : 'cliente';

    var items;
    if (Array.isArray(src.items) && src.items.length > 0) {
      items = src.items.map(function (it, idx) {
        return sanitizeItem(it, idx);
      });
    } else {
      items = cloneDefaultItems();
    }

    return {
      orderType: orderType,
      qty: clamp(Math.round(Number(src.qty) || DEFAULT_CONFIG.qty), 1, 50),
      mode: mode,
      margemPct: clamp(Number.isFinite(Number(src.margemPct)) ? Number(src.margemPct) : DEFAULT_CONFIG.margemPct, 30, 80),
      precoManual: Math.max(0, Number.isFinite(Number(src.precoManual)) ? Number(src.precoManual) : DEFAULT_CONFIG.precoManual),
      custosInvisiveisPct: clamp(Number.isFinite(Number(src.custosInvisiveisPct)) ? Number(src.custosInvisiveisPct) : DEFAULT_CONFIG.custosInvisiveisPct, 0, 25),
      maoDeObraPedido: Math.max(0, Number.isFinite(Number(src.maoDeObraPedido)) ? Number(src.maoDeObraPedido) : DEFAULT_CONFIG.maoDeObraPedido),
      taxaCartaoPct: clamp(Number.isFinite(Number(src.taxaCartaoPct)) ? Number(src.taxaCartaoPct) : DEFAULT_CONFIG.taxaCartaoPct, 0, 10),
      kwhTarifa: Math.max(0, Number.isFinite(Number(src.kwhTarifa)) ? Number(src.kwhTarifa) : DEFAULT_CONFIG.kwhTarifa),
      whatsappFormat: whatsappFormat,
      items: items
    };
  }

  function getItemUnitCost(item) {
    if (!item) return 0;
    if (item.pricingType === 'receita') {
      var packSize = Number(item.packSize);
      var usedQty = Number(item.usedQty);
      var packPrice = Number(item.packPrice);
      if (!Number.isFinite(packSize) || packSize <= 0) return 0;
      return Math.max(0, (usedQty / packSize) * packPrice);
    }
    return Math.max(0, Number(item.fixedPrice) || 0);
  }

  function isItemApplicable(item, orderType) {
    if (!item) return false;
    if (orderType === 'kit') {
      return item.scope === 'kit' || item.scope === 'ambos';
    }
    return item.scope === 'bolo' || item.scope === 'ambos';
  }

  function calculateCakePricing(rawConfig) {
    var cfg = sanitizeConfig(rawConfig);
    var qty = cfg.qty;

    var applicableItems = cfg.items.filter(function (item) {
      return isItemApplicable(item, cfg.orderType);
    });

    var activeItems = applicableItems.filter(function (item) {
      return item.enabled;
    });

    var ingUnitSum = 0;
    var matUnitSum = 0;
    var addUnitSum = 0;

    activeItems.forEach(function (item) {
      var cost = getItemUnitCost(item);
      if (item.category === 'ingrediente') {
        ingUnitSum += cost;
      } else if (item.category === 'material') {
        matUnitSum += cost;
      } else {
        addUnitSum += cost;
      }
    });

    var ingTotal = ingUnitSum * qty;
    var matTotal = matUnitSum * qty;
    var addTotal = addUnitSum * qty;

    var ovenEnergyUnit = ENERGY_SPECS.ovenKwh * cfg.kwhTarifa;
    var freezerEnergyUnit = ENERGY_SPECS.freezerKwh * cfg.kwhTarifa;
    var energyUnit = ovenEnergyUnit + freezerEnergyUnit;

    var ovenEnergyTotal = ovenEnergyUnit * qty;
    var freezerEnergyTotal = freezerEnergyUnit * qty;
    var energyTotal = energyUnit * qty;

    var custoBaseProducao = ingTotal + matTotal + addTotal + energyTotal;
    var custosInvisiveisValor = custoBaseProducao * (cfg.custosInvisiveisPct / 100);
    var maoDeObra = cfg.maoDeObraPedido;

    var custoTotalPedido = custoBaseProducao + custosInvisiveisValor + maoDeObra;
    var custoPorUnidade = qty > 0 ? custoTotalPedido / qty : 0;

    var precoFinal = 0;
    if (cfg.mode === 'margem') {
      var denom = Math.max(0.05, 1 - cfg.margemPct / 100 - cfg.taxaCartaoPct / 100);
      precoFinal = custoTotalPedido / denom;
    } else {
      precoFinal = cfg.precoManual;
    }

    var valorTaxa = precoFinal * (cfg.taxaCartaoPct / 100);
    var lucroLivre = precoFinal - custoTotalPedido - valorTaxa;
    var margemRealPct = precoFinal > 0 ? (lucroLivre / precoFinal) * 100 : 0;
    var precoPorUnidade = qty > 0 ? precoFinal / qty : 0;

    var slices = [
      { key: 'ing', label: 'Ingredientes', value: ingTotal, color: '#E07A5F' },
      { key: 'mat', label: 'Materiais e embalagens', value: matTotal, color: '#7B8CDE' }
    ];

    if (addTotal > 0.004) {
      slices.push({ key: 'add', label: 'Extras e adicionais', value: addTotal, color: '#D98C5F' });
    }

    slices.push({ key: 'energy', label: 'Energia (Forno + Freezer)', value: energyTotal, color: '#F2B84B' });

    if (custosInvisiveisValor > 0.004) {
      slices.push({
        key: 'inv',
        label: 'Custos invisíveis (' + cfg.custosInvisiveisPct + '%)',
        value: custosInvisiveisValor,
        color: '#9E8FB2'
      });
    }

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
      qty: qty,
      applicableItems: applicableItems,
      activeItems: activeItems,
      ingTotal: ingTotal,
      matTotal: matTotal,
      addTotal: addTotal,
      ovenEnergyTotal: ovenEnergyTotal,
      freezerEnergyTotal: freezerEnergyTotal,
      energyTotal: energyTotal,
      custoBaseProducao: custoBaseProducao,
      custosInvisiveisValor: custosInvisiveisValor,
      maoDeObra: maoDeObra,
      custoTotalPedido: custoTotalPedido,
      custoPorUnidade: custoPorUnidade,
      precoFinal: precoFinal,
      precoPorUnidade: precoPorUnidade,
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

  function formatPct(val) {
    var safe = Number.isFinite(val) ? val : 0;
    return NUM_1_FORMATTER.format(safe) + '%';
  }

  function formatQtyValue(val) {
    return NUM_DEC_FORMATTER.format(Number.isFinite(val) ? val : 0);
  }

  function formatItemDescription(item) {
    if (item.pricingType === 'receita') {
      var usedStr = formatQtyValue(item.usedQty) + ' ' + item.unit;
      var packStr = formatQtyValue(item.packSize) + ' ' + item.unit;
      if (item.isGranulado) {
        var doces = item.docesCount || 25;
        var perDoce = item.usedQty / doces;
        return formatQtyValue(perDoce) + ' g/doce (' + usedStr + ' de ' + packStr + ' = ' + formatBRL(item.packPrice) + ')';
      }
      return 'Usa ' + usedStr + ' (pct ' + packStr + ' = ' + formatBRL(item.packPrice) + ')';
    }
    return 'Valor fechado';
  }

  function getPaymentLabel(taxaPct) {
    if (taxaPct <= 0) return 'no Pix';
    if (Math.abs(taxaPct - 2) < 0.05) return 'no cartão de débito';
    if (Math.abs(taxaPct - 4) < 0.05) return 'no cartão de crédito';
    return 'no cartão';
  }

  function getPaymentName(taxaPct) {
    if (taxaPct <= 0) return 'Pix';
    if (Math.abs(taxaPct - 2) < 0.05) return 'Cartão de débito';
    if (Math.abs(taxaPct - 4) < 0.05) return 'Cartão de crédito';
    return 'Cartão (' + formatPct(taxaPct) + ')';
  }

  function allocateCents(totalCents, components) {
    if (components.length === 0) return [];
    if (totalCents <= 0) {
      return components.map(function () { return 0; });
    }

    var baseSum = components.reduce(function (acc, c) {
      return acc + Math.max(0, c.baseCost);
    }, 0);

    var centsList;
    if (baseSum <= 0) {
      var equalShare = Math.floor(totalCents / components.length);
      centsList = components.map(function () { return equalShare; });
    } else {
      centsList = components.map(function (c) {
        return Math.round((Math.max(0, c.baseCost) / baseSum) * totalCents);
      });
    }

    var allocatedSum = centsList.reduce(function (acc, v) { return acc + v; }, 0);
    var diff = totalCents - allocatedSum;

    if (diff !== 0) {
      var maxIdx = 0;
      for (var i = 1; i < components.length; i += 1) {
        if (components[i].baseCost > components[maxIdx].baseCost) {
          maxIdx = i;
        }
      }
      centsList[maxIdx] = Math.max(0, centsList[maxIdx] + diff);
    }

    return centsList;
  }

  function buildCakeClientQuote(result) {
    var cfg = result.config;
    var qty = result.qty;
    var qtyPrefix = qty > 1 ? qty + '× ' : '';

    var boloDefaultCost = 0;
    var kitDefaultCost = 0;
    var customItems = [];

    result.activeItems.forEach(function (item) {
      var totalItemCost = getItemUnitCost(item) * qty;
      if (!item.isDefault) {
        customItems.push({ item: item, cost: totalItemCost });
      } else if (item.scope === 'kit') {
        kitDefaultCost += totalItemCost;
      } else {
        boloDefaultCost += totalItemCost;
      }
    });

    var components = [];
    var hasBoloDefault = result.activeItems.some(function (it) {
      return it.isDefault && it.scope !== 'kit';
    });

    if (hasBoloDefault || boloDefaultCost > 0 || result.energyTotal > 0) {
      components.push({
        title: qtyPrefix + 'Bolo Massa Branca (10 pessoas)',
        subtitle: 'Recheio e cobertura de chantilly, no prato e caixa de transporte',
        baseCost: boloDefaultCost + result.energyTotal
      });
    }

    if (cfg.orderType === 'kit') {
      var hasKitDefault = result.activeItems.some(function (it) {
        return it.isDefault && it.scope === 'kit';
      });
      if (hasKitDefault || kitDefaultCost > 0) {
        var granuladoItem = result.activeItems.filter(function (it) {
          return it.id === 'kit_granulado';
        })[0];
        var doceDetail = 'Em forminhas pétala e caixa exclusiva do Kit Festa';
        if (granuladoItem) {
          var gPerDoce = granuladoItem.usedQty / (granuladoItem.docesCount || 25);
          doceDetail = 'Com granulado (' + formatQtyValue(gPerDoce) + ' g/doce), forminhas pétala e caixa exclusiva';
        }
        components.push({
          title: qtyPrefix + '25 Brigadeiros artesanais (15 g)',
          subtitle: doceDetail,
          baseCost: kitDefaultCost
        });
      }
    }

    customItems.forEach(function (entry) {
      var detail = entry.item.pricingType === 'receita'
        ? formatQtyValue(entry.item.usedQty * qty) + ' ' + entry.item.unit
        : '';
      components.push({
        title: qtyPrefix + entry.item.name,
        subtitle: detail,
        baseCost: entry.cost
      });
    });

    var totalCents = Math.max(0, Math.round(result.precoFinal * 100));
    var allocatedCents = allocateCents(totalCents, components);

    var lines = [
      'Olá! 😊 Segue o seu orçamento com carinho:',
      ''
    ];

    components.forEach(function (comp, idx) {
      var priceStr = formatBRL(allocatedCents[idx] / 100);
      lines.push('🍰 *' + comp.title + '* — ' + priceStr);
      if (comp.subtitle) {
        lines.push('   _' + comp.subtitle + '_');
      }
    });

    lines.push('');
    lines.push('💳 *Forma de pagamento:* ' + getPaymentName(cfg.taxaCartaoPct));
    lines.push('✨ *Total Geral:* ' + formatBRL(totalCents / 100));
    lines.push('');
    lines.push('Qualquer dúvida ou detalhe para personalizar, estou à disposição!');

    return lines.join('\n');
  }

  function buildCakeInternalQuote(result) {
    var cfg = result.config;
    var qty = result.qty;
    var pedidoNome = cfg.orderType === 'kit'
      ? 'Kit Festa (Bolo 10 pessoas + 25 brigadeiros)'
      : 'Bolo Massa Branca (10 pessoas)';

    var lines = [
      '📋 *RESUMO INTERNO DE CUSTOS*',
      'Pedido: *' + (qty > 1 ? qty + '× ' : '') + pedidoNome + '*',
      ''
    ];

    var ingredientes = result.activeItems.filter(function (i) { return i.category === 'ingrediente'; });
    var materiais = result.activeItems.filter(function (i) { return i.category === 'material'; });
    var adicionais = result.activeItems.filter(function (i) { return i.category === 'adicional'; });

    if (ingredientes.length > 0) {
      lines.push('*Ingredientes:*');
      ingredientes.forEach(function (item) {
        var c = getItemUnitCost(item) * qty;
        lines.push('• ' + item.name + ' (' + formatItemDescription(item) + '): ' + formatBRL(c));
      });
      lines.push('Subtotal ingredientes: ' + formatBRL(result.ingTotal));
      lines.push('');
    }

    if (materiais.length > 0) {
      lines.push('*Materiais e embalagens:*');
      materiais.forEach(function (item) {
        var c = getItemUnitCost(item) * qty;
        lines.push('• ' + item.name + ': ' + formatBRL(c));
      });
      lines.push('Subtotal materiais: ' + formatBRL(result.matTotal));
      lines.push('');
    }

    if (adicionais.length > 0) {
      lines.push('*Adicionais / extras:*');
      adicionais.forEach(function (item) {
        var c = getItemUnitCost(item) * qty;
        lines.push('• ' + item.name + ': ' + formatBRL(c));
      });
      lines.push('Subtotal extras: ' + formatBRL(result.addTotal));
      lines.push('');
    }

    lines.push('*Energia elétrica (tarifa ' + formatBRL(cfg.kwhTarifa) + '/kWh):*');
    lines.push('• Forno elétrico Best (45 min · 2.000 W · 1,50 kWh): ' + formatBRL(result.ovenEnergyTotal));
    lines.push('• Freezer Consul 540 L (1 h · 150 W · 0,15 kWh): ' + formatBRL(result.freezerEnergyTotal));
    lines.push('Total energia: ' + formatBRL(result.energyTotal));

    if (result.custosInvisiveisValor > 0.004) {
      lines.push('• Custos invisíveis (' + cfg.custosInvisiveisPct + '%): ' + formatBRL(result.custosInvisiveisValor));
    }
    if (result.maoDeObra > 0.004) {
      lines.push('• Mão de obra fixa: ' + formatBRL(result.maoDeObra));
    }

    lines.push('');
    lines.push('💸 *Custo total do pedido:* ' + formatBRL(result.custoTotalPedido));
    if (cfg.taxaCartaoPct > 0) {
      lines.push('🏦 *Taxa da maquininha (' + formatPct(cfg.taxaCartaoPct) + '):* ' + formatBRL(result.valorTaxa));
    }
    lines.push('🏷️ *Preço para cobrar (' + getPaymentLabel(cfg.taxaCartaoPct) + '):* ' + formatBRL(result.precoFinal));
    lines.push('💚 *Quanto sobra livre:* ' + formatBRL(result.lucroLivre) + ' (' + formatPct(result.margemRealPct) + ')');

    return lines.join('\n');
  }

  function buildCakeWhatsAppQuote(result) {
    if (result && result.config && result.config.whatsappFormat === 'interno') {
      return buildCakeInternalQuote(result);
    }
    return buildCakeClientQuote(result);
  }

  function hasCustomSettings(cfg) {
    if (Math.abs(cfg.kwhTarifa - DEFAULT_CONFIG.kwhTarifa) > 0.0001) return true;
    if (cfg.custosInvisiveisPct !== DEFAULT_CONFIG.custosInvisiveisPct) return true;
    if (Math.abs(cfg.maoDeObraPedido - DEFAULT_CONFIG.maoDeObraPedido) > 0.001) return true;

    if (!Array.isArray(cfg.items) || cfg.items.length !== DEFAULT_ITEMS_DATA.length) {
      return true;
    }

    for (var i = 0; i < DEFAULT_ITEMS_DATA.length; i += 1) {
      var def = DEFAULT_ITEMS_DATA[i];
      var cur = cfg.items[i];
      if (!cur || cur.id !== def.id || !cur.enabled || cur.name !== def.name) return true;
      if (cur.category !== def.category || cur.scope !== def.scope || cur.pricingType !== def.pricingType) return true;
      if (Math.abs(cur.packPrice - def.packPrice) > 0.001) return true;
      if (Math.abs(cur.packSize - def.packSize) > 0.001) return true;
      if (Math.abs(cur.usedQty - def.usedQty) > 0.001) return true;
      if (Math.abs(cur.fixedPrice - def.fixedPrice) > 0.001) return true;
    }

    return false;
  }

  root.CakePricing = {
    ENERGY_SPECS: ENERGY_SPECS,
    DEFAULT_ITEMS: DEFAULT_ITEMS_DATA,
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    cloneDefaultItems: cloneDefaultItems,
    sanitizeItem: sanitizeItem,
    sanitizeConfig: sanitizeConfig,
    getItemUnitCost: getItemUnitCost,
    isItemApplicable: isItemApplicable,
    calculatePricing: calculateCakePricing,
    formatBRL: formatBRL,
    formatPct: formatPct,
    formatQtyValue: formatQtyValue,
    formatItemDescription: formatItemDescription,
    getPaymentLabel: getPaymentLabel,
    buildClientQuote: buildCakeClientQuote,
    buildInternalQuote: buildCakeInternalQuote,
    buildWhatsAppQuote: buildCakeWhatsAppQuote,
    hasCustomSettings: hasCustomSettings
  };
})(typeof window !== 'undefined' ? window : globalThis);
