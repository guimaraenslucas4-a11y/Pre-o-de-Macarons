(function () {
  'use strict';

  var STORAGE_KEY = 'macaron_pricing_v1';
  var CAKE_STORAGE_KEY = 'cake_pricing_v1';
  var TAB_STORAGE_KEY = 'app_active_tab_v1';

  var MP = window.MacaronPricing;
  var CP = window.CakePricing;

  var state = loadState();
  var cakeState = loadCakeState(state.kwhTarifa);
  var activeTab = loadActiveTab();

  var breakdownChart = null;
  var cakeBreakdownChart = null;
  var toastTimer = null;
  var cakeItemsExpanded = false;

  var modalState = {
    editingId: null,
    pricingType: 'receita',
    category: 'ingrediente',
    scope: 'ambos',
    unit: 'g'
  };

  var els = {
    // Top tabs & header
    brandSubtitle: document.getElementById('brand-subtitle'),
    appTabBtns: Array.prototype.slice.call(document.querySelectorAll('.app-tab')),
    tabPanelMacarons: document.getElementById('tab-panel-macarons'),
    tabPanelBolo: document.getElementById('tab-panel-bolo'),

    // Macarons
    orderPills: Array.prototype.slice.call(document.querySelectorAll('.order-pill[data-order]')),
    customQtyPanel: document.getElementById('custom-qty-panel'),
    customPillSub: document.getElementById('custom-pill-sub'),
    qtyChips: Array.prototype.slice.call(document.querySelectorAll('.qty-chips .chip-btn[data-qty]')),
    inputCustomQty: document.getElementById('input-custom-qty'),
    btnQtyMinus: document.getElementById('btn-qty-minus'),
    btnQtyPlus: document.getElementById('btn-qty-plus'),

    valPreco: document.getElementById('val-preco'),
    subPreco: document.getElementById('sub-preco'),
    badgePagamento: document.getElementById('badge-pagamento'),
    valGasto: document.getElementById('val-gasto'),
    subGasto: document.getElementById('sub-gasto'),
    cardLucro: document.getElementById('card-lucro'),
    valLucro: document.getElementById('val-lucro'),
    subLucro: document.getElementById('sub-lucro'),

    chartRoutineNote: document.getElementById('chart-routine-note'),
    lossWarning: document.getElementById('loss-warning'),
    chartCanvas: document.getElementById('breakdown-chart'),
    fallbackBar: document.getElementById('fallback-bar'),
    chartLegend: document.getElementById('chart-legend'),

    modeTabs: Array.prototype.slice.call(document.querySelectorAll('.mode-tab[data-mode]')),
    panelModoA: document.getElementById('panel-modo-a'),
    panelModoB: document.getElementById('panel-modo-b'),
    sliderMargem: document.getElementById('slider-margem'),
    labelMargem: document.getElementById('label-margem'),
    inputPrecoManual: document.getElementById('input-preco-manual'),
    priceSuggestions: document.getElementById('price-suggestions'),
    sliderPerda: document.getElementById('slider-perda'),
    labelPerda: document.getElementById('label-perda'),
    payPills: Array.prototype.slice.call(document.querySelectorAll('.pay-pill[data-taxa]')),
    sliderTaxa: document.getElementById('slider-taxa'),
    labelTaxa: document.getElementById('label-taxa'),

    btnCopyWhatsapp: document.getElementById('btn-copy-whatsapp'),
    btnOpenWhatsapp: document.getElementById('btn-open-whatsapp'),
    toast: document.getElementById('toast'),

    // Settings bottom sheet
    btnOpenSheet: document.getElementById('btn-open-sheet'),
    settingsDot: document.getElementById('settings-dot'),
    sheetBackdrop: document.getElementById('sheet-backdrop'),
    settingsSheet: document.getElementById('settings-sheet'),
    btnCloseSheet: document.getElementById('btn-close-sheet'),
    btnSaveSheet: document.getElementById('btn-save-sheet'),
    btnResetDefaults: document.getElementById('btn-reset-defaults'),
    sheetTabSections: Array.prototype.slice.call(document.querySelectorAll('[data-sheet-tab]')),
    cakeNoteEnergySheet: document.getElementById('cake-note-energy-sheet'),

    batchPills: Array.prototype.slice.call(document.querySelectorAll('.batch-pill')),
    noteUtilLote: document.getElementById('note-util-lote'),
    inputMaoObra: document.getElementById('input-mao-obra'),
    maoChips: Array.prototype.slice.call(document.querySelectorAll('.mao-chip')),
    toggleEmbDupla: document.getElementById('toggle-emb-dupla'),
    inputIngUnit: document.getElementById('input-ing-unit'),
    noteIngLote: document.getElementById('note-ing-lote'),
    inputEmbAvulsa: document.getElementById('input-emb-avulsa'),
    inputCustoTorre: document.getElementById('input-custo-torre'),
    noteTorreUnit: document.getElementById('note-torre-unit'),
    inputKwh: document.getElementById('input-kwh'),
    inputP13: document.getElementById('input-p13'),
    noteGlpKg: document.getElementById('note-glp-kg'),

    // Bolo & Kit Festa
    cakeOrderPills: Array.prototype.slice.call(document.querySelectorAll('.cake-order-pill')),
    btnCakeQtyMinus: document.getElementById('btn-cake-qty-minus'),
    btnCakeQtyPlus: document.getElementById('btn-cake-qty-plus'),
    inputCakeQty: document.getElementById('input-cake-qty'),
    cakeQtyUnit: document.getElementById('cake-qty-unit'),

    cakeBadgePagamento: document.getElementById('cake-badge-pagamento'),
    cakeValPreco: document.getElementById('cake-val-preco'),
    cakeSubPreco: document.getElementById('cake-sub-preco'),
    cakeValGasto: document.getElementById('cake-val-gasto'),
    cakeSubGasto: document.getElementById('cake-sub-gasto'),
    cakeCardLucro: document.getElementById('cake-card-lucro'),
    cakeValLucro: document.getElementById('cake-val-lucro'),
    cakeSubLucro: document.getElementById('cake-sub-lucro'),

    cakeChartNote: document.getElementById('cake-chart-note'),
    cakeLossWarning: document.getElementById('cake-loss-warning'),
    cakeChartCanvas: document.getElementById('cake-breakdown-chart'),
    cakeFallbackBar: document.getElementById('cake-fallback-bar'),
    cakeChartLegend: document.getElementById('cake-chart-legend'),

    cakeModeTabs: Array.prototype.slice.call(document.querySelectorAll('.cake-mode-tab')),
    cakePanelModoA: document.getElementById('cake-panel-modo-a'),
    cakePanelModoB: document.getElementById('cake-panel-modo-b'),
    cakeSliderMargem: document.getElementById('cake-slider-margem'),
    cakeLabelMargem: document.getElementById('cake-label-margem'),
    cakeInputPrecoManual: document.getElementById('cake-input-preco-manual'),
    cakePriceSuggestions: document.getElementById('cake-price-suggestions'),

    cakeSliderInvisiveis: document.getElementById('cake-slider-invisiveis'),
    cakeLabelInvisiveis: document.getElementById('cake-label-invisiveis'),
    cakeInvChips: Array.prototype.slice.call(document.querySelectorAll('.cake-inv-chip')),
    cakeInputMaoObra: document.getElementById('cake-input-mao-obra'),
    cakeMaoChips: Array.prototype.slice.call(document.querySelectorAll('.cake-mao-chip')),
    cakePayPills: Array.prototype.slice.call(document.querySelectorAll('.cake-pay-pill')),
    cakeSliderTaxa: document.getElementById('cake-slider-taxa'),
    cakeLabelTaxa: document.getElementById('cake-label-taxa'),

    cakeItemsSummary: document.getElementById('cake-items-summary'),
    btnToggleCakeItems: document.getElementById('btn-toggle-cake-items'),
    btnAddCakeItem: document.getElementById('btn-add-cake-item'),
    cakeItemsBody: document.getElementById('cake-items-body'),
    cakeItemsList: document.getElementById('cake-items-list'),
    btnResetCakeRecipe: document.getElementById('btn-reset-cake-recipe'),

    cakeWaFormatBtns: Array.prototype.slice.call(document.querySelectorAll('.wa-format-btn')),
    btnCakeCopyWhatsapp: document.getElementById('btn-cake-copy-whatsapp'),
    btnCakeOpenWhatsapp: document.getElementById('btn-cake-open-whatsapp'),

    // Item Modal
    itemModalBackdrop: document.getElementById('item-modal-backdrop'),
    cakeItemModal: document.getElementById('cake-item-modal'),
    itemModalTitle: document.getElementById('item-modal-title'),
    btnCloseItemModal: document.getElementById('btn-close-item-modal'),
    btnCancelItemModal: document.getElementById('btn-cancel-item-modal'),
    cakeItemForm: document.getElementById('cake-item-form'),
    itemModeTabs: Array.prototype.slice.call(document.querySelectorAll('.item-mode-tab')),
    itemInputName: document.getElementById('item-input-name'),
    itemCatPills: Array.prototype.slice.call(document.querySelectorAll('.item-cat-pill')),
    itemScopePills: Array.prototype.slice.call(document.querySelectorAll('.item-scope-pill')),
    itemReceitaFields: document.getElementById('item-receita-fields'),
    itemFixoFields: document.getElementById('item-fixo-fields'),
    itemInputPackPrice: document.getElementById('item-input-pack-price'),
    itemInputPackSize: document.getElementById('item-input-pack-size'),
    itemUnitPills: Array.prototype.slice.call(document.querySelectorAll('.item-unit-pill')),
    itemInputUsedQty: document.getElementById('item-input-used-qty'),
    itemUsedUnitLabel: document.getElementById('item-used-unit-label'),
    itemInputFixedPrice: document.getElementById('item-input-fixed-price'),
    itemModalPreview: document.getElementById('item-modal-preview'),
    itemModalError: document.getElementById('item-modal-error')
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return MP.sanitizeConfig(JSON.parse(raw));
      }
    } catch (err) {
      // Ignore storage access failures in private browsing
    }
    return MP.sanitizeConfig(MP.DEFAULT_CONFIG);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota/storage errors
    }
  }

  function loadCakeState(sharedKwh) {
    try {
      var raw = localStorage.getItem(CAKE_STORAGE_KEY);
      if (raw) {
        var parsed = CP.sanitizeConfig(JSON.parse(raw));
        if (Number.isFinite(sharedKwh)) {
          parsed.kwhTarifa = sharedKwh;
        }
        return parsed;
      }
    } catch (err) {
      // Ignore storage access failures
    }
    var def = CP.sanitizeConfig(CP.DEFAULT_CONFIG);
    if (Number.isFinite(sharedKwh)) {
      def.kwhTarifa = sharedKwh;
    }
    return def;
  }

  function saveCakeState() {
    try {
      localStorage.setItem(CAKE_STORAGE_KEY, JSON.stringify(cakeState));
    } catch (err) {
      // Ignore quota/storage errors
    }
  }

  function loadActiveTab() {
    try {
      var saved = localStorage.getItem(TAB_STORAGE_KEY);
      if (saved === 'bolo') return 'bolo';
    } catch (err) {
      // Ignore
    }
    return 'macarons';
  }

  function saveActiveTab() {
    try {
      localStorage.setItem(TAB_STORAGE_KEY, activeTab);
    } catch (err) {
      // Ignore
    }
  }

  function formatInputNumber(val, decimals) {
    return Number(val).toFixed(decimals).replace('.', ',');
  }

  function syncSheetInputsFromState() {
    els.inputMaoObra.value = formatInputNumber(state.maoDeObraPedido, 2);
    els.toggleEmbDupla.checked = state.embalagemDupla;
    els.inputIngUnit.value = formatInputNumber(state.ingUnit, 2);
    els.inputEmbAvulsa.value = formatInputNumber(state.embAvulsa, 2);
    els.inputCustoTorre.value = formatInputNumber(state.custoTorre, 2);
    els.inputKwh.value = formatInputNumber(state.kwhTarifa, 4);
    els.inputP13.value = formatInputNumber(state.botijaoP13, 2);
  }

  function syncSheetVisibilityForActiveTab() {
    els.sheetTabSections.forEach(function (el) {
      el.hidden = el.dataset.sheetTab !== activeTab;
    });
    var cakeEnergyCost = CP.ENERGY_SPECS.totalKwh * cakeState.kwhTarifa;
    els.cakeNoteEnergySheet.textContent =
      'Energia Bolo/Kit (' + CP.formatQtyValue(CP.ENERGY_SPECS.totalKwh) + ' kWh): ' +
      CP.formatBRL(cakeEnergyCost) + ' por pedido';
  }

  function updateSettingsDot() {
    if (activeTab === 'bolo') {
      els.settingsDot.hidden = !CP.hasCustomSettings(cakeState);
    } else {
      els.settingsDot.hidden = !MP.hasCustomSettings(state);
    }
  }

  // Shared horizontal stacked chart + legend renderer
  function renderStackedChart(canvasEl, fallbackEl, legendEl, existingChart, result, formatMoney, formatPercent) {
    var slices = result.slices;
    var barMax = Math.max(result.barTotal, 0.01);
    var chartRef = existingChart;

    if (typeof window.Chart !== 'undefined') {
      canvasEl.hidden = false;
      fallbackEl.hidden = true;

      var datasets = slices.map(function (s, idx) {
        var radius = 0;
        if (slices.length === 1) {
          radius = 8;
        } else if (idx === 0) {
          radius = { topLeft: 8, bottomLeft: 8, topRight: 0, bottomRight: 0 };
        } else if (idx === slices.length - 1) {
          radius = { topLeft: 0, bottomLeft: 0, topRight: 8, bottomRight: 8 };
        }

        return {
          label: s.label,
          data: [Number(s.barValue.toFixed(2))],
          backgroundColor: s.color,
          borderWidth: 0,
          borderRadius: radius,
          borderSkipped: false,
          barThickness: 28
        };
      });

      if (!chartRef) {
        chartRef = new window.Chart(canvasEl.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['Divisão'],
            datasets: datasets
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            layout: { padding: 0 },
            scales: {
              x: {
                stacked: true,
                display: false,
                min: 0,
                max: barMax
              },
              y: {
                stacked: true,
                display: false
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (ctx) {
                    var slice = slices[ctx.datasetIndex];
                    if (!slice) return '';
                    return slice.label + ': ' + formatMoney(slice.value) + ' (' + formatPercent(slice.pctOfPrice) + ')';
                  }
                }
              }
            }
          }
        });
      } else {
        chartRef.data.datasets = datasets;
        chartRef.options.scales.x.max = barMax;
        chartRef.options.plugins.tooltip.callbacks.label = function (ctx) {
          var slice = slices[ctx.datasetIndex];
          if (!slice) return '';
          return slice.label + ': ' + formatMoney(slice.value) + ' (' + formatPercent(slice.pctOfPrice) + ')';
        };
        chartRef.update('none');
      }
    } else {
      canvasEl.hidden = true;
      fallbackEl.hidden = false;
      fallbackEl.innerHTML = '';
      slices.forEach(function (s) {
        var seg = document.createElement('div');
        seg.className = 'fallback-segment';
        seg.style.width = s.pctOfBar.toFixed(2) + '%';
        seg.style.backgroundColor = s.color;
        fallbackEl.appendChild(seg);
      });
    }

    legendEl.innerHTML = '';
    slices.forEach(function (s) {
      var li = document.createElement('li');
      li.className = 'legend-item';

      var left = document.createElement('div');
      left.className = 'legend-left';
      var swatch = document.createElement('span');
      swatch.className = 'legend-swatch';
      swatch.style.backgroundColor = s.color;
      var name = document.createElement('span');
      name.className = 'legend-name';
      name.textContent = s.label;
      left.appendChild(swatch);
      left.appendChild(name);

      var right = document.createElement('div');
      right.className = 'legend-right tabular';
      var valSpan = document.createElement('span');
      valSpan.className = 'legend-val';
      valSpan.textContent = formatMoney(s.value);
      var pctSpan = document.createElement('span');
      pctSpan.className = 'legend-pct';
      pctSpan.textContent = formatPercent(s.pctOfPrice);
      right.appendChild(valSpan);
      right.appendChild(pctSpan);

      li.appendChild(left);
      li.appendChild(right);
      legendEl.appendChild(li);
    });

    return chartRef;
  }

  // ==================== MACARONS ====================

  function buildPriceSuggestions() {
    var suggestedCfg = Object.assign({}, state, { mode: 'margem' });
    var suggested = MP.calculatePricing(suggestedCfg).precoFinal;
    var step = suggested < 20 ? 0.5 : (suggested < 100 ? 5 : 10);
    var base = Math.round(suggested / step) * step;
    var candidates = [base - step, base, base + step].filter(function (v) {
      return v > 0;
    });

    els.priceSuggestions.innerHTML = '';
    candidates.forEach(function (val) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      if (Math.abs(state.precoManual - val) < 0.01) {
        btn.classList.add('is-selected');
      }
      btn.textContent = MP.formatBRL(val);
      btn.addEventListener('click', function () {
        state.precoManual = val;
        els.inputPrecoManual.value = formatInputNumber(val, 2);
        updateAndRender();
      });
      els.priceSuggestions.appendChild(btn);
    });
  }

  function render() {
    var result = MP.calculatePricing(state);
    var cfg = result.config;

    els.orderPills.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.order === cfg.orderType);
    });
    els.customPillSub.textContent = cfg.customQty + ' un';
    els.customQtyPanel.hidden = cfg.orderType !== 'custom';
    if (document.activeElement !== els.inputCustomQty) {
      els.inputCustomQty.value = String(cfg.customQty);
    }
    els.qtyChips.forEach(function (chip) {
      chip.classList.toggle('is-selected', Number(chip.dataset.qty) === cfg.customQty);
    });

    els.badgePagamento.textContent = MP.getPaymentLabel(cfg.taxaCartaoPct);
    els.valPreco.textContent = MP.formatBRL(result.precoFinal);
    if (result.qtd === 1) {
      els.subPreco.textContent = '1 macaron pronto para entregar';
    } else {
      els.subPreco.textContent = result.qtd + ' un · ' + MP.formatBRL(result.precoUnitario) + ' por macaron';
    }

    els.valGasto.textContent = MP.formatBRL(result.custoDiretoPedido);
    if (result.qtd === 1) {
      els.subGasto.textContent = 'Ingredientes + luz/gás + emb.';
    } else {
      els.subGasto.textContent = MP.formatBRL(result.custoUnitario) + ' / un';
    }

    els.valLucro.textContent = MP.formatBRL(result.lucroLivre);
    els.subLucro.textContent = MP.formatPct(result.margemRealPct) + ' livre';
    els.cardLucro.classList.toggle('is-negative', result.lucroLivre <= 0);
    els.lossWarning.hidden = result.lucroLivre > 0;

    var fornadasText = cfg.fornadasSeguidas === 1 ? '1 fornada' : cfg.fornadasSeguidas + ' fornadas';
    var routineParts = [fornadasText, cfg.perdaPct + '% perda'];
    if (cfg.maoDeObraPedido > 0) {
      routineParts.push('+' + MP.formatBRL(cfg.maoDeObraPedido) + ' mão de obra');
    }
    els.chartRoutineNote.textContent = routineParts.join(' · ');

    var isModoA = cfg.mode === 'margem';
    els.modeTabs.forEach(function (tab) {
      var active = tab.dataset.mode === cfg.mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.panelModoA.hidden = !isModoA;
    els.panelModoB.hidden = isModoA;

    els.sliderMargem.value = String(cfg.margemPct);
    els.labelMargem.textContent = cfg.margemPct + '%';

    if (!isModoA) {
      buildPriceSuggestions();
    }

    els.sliderPerda.value = String(cfg.perdaPct);
    els.labelPerda.textContent = cfg.perdaPct + '%';

    els.sliderTaxa.value = String(cfg.taxaCartaoPct);
    els.labelTaxa.textContent = MP.formatPct(cfg.taxaCartaoPct);
    els.payPills.forEach(function (btn) {
      var val = Number(btn.dataset.taxa);
      btn.classList.toggle('is-active', Math.abs(cfg.taxaCartaoPct - val) < 0.05);
    });

    els.batchPills.forEach(function (btn) {
      btn.classList.toggle('is-active', Number(btn.dataset.fornadas) === cfg.fornadasSeguidas);
    });
    els.noteUtilLote.textContent =
      'Luz e gás: ' + MP.formatBRL(result.utilLote30) + ' por receita de 30 un (' + MP.formatBRL4(result.utilUnit) + '/un)';
    els.noteIngLote.textContent = 'Receita de 30 un: ' + MP.formatBRL(cfg.ingUnit * 30);
    els.noteTorreUnit.textContent = 'Equivale a ' + MP.formatBRL(cfg.custoTorre / 40) + '/un';
    els.noteGlpKg.textContent = 'Gás GLP: ' + MP.formatBRL(result.glpKg) + '/kg';

    els.maoChips.forEach(function (chip) {
      chip.classList.toggle('is-selected', Math.abs(Number(chip.dataset.mao) - cfg.maoDeObraPedido) < 0.01);
    });

    var quote = MP.buildWhatsAppQuote(result);
    els.btnOpenWhatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(quote);

    if (activeTab === 'macarons') {
      updateSettingsDot();
      breakdownChart = renderStackedChart(
        els.chartCanvas,
        els.fallbackBar,
        els.chartLegend,
        breakdownChart,
        result,
        MP.formatBRL,
        MP.formatPct
      );
    }
  }

  function updateAndRender() {
    state = MP.sanitizeConfig(state);
    saveState();
    render();
  }

  // ==================== BOLO & KIT FESTA ====================

  function buildCakePriceSuggestions() {
    var suggestedCfg = Object.assign({}, cakeState, { mode: 'margem' });
    var suggested = CP.calculatePricing(suggestedCfg).precoFinal;
    var candidates;

    if (cakeState.orderType === 'bolo' && cakeState.qty === 1 && suggested >= 65 && suggested <= 105) {
      candidates = [75, 85, 90, 95];
    } else if (cakeState.orderType === 'kit' && cakeState.qty === 1 && suggested >= 115 && suggested <= 165) {
      candidates = [125, 140, 145, 150];
    } else {
      var step = suggested < 100 ? 5 : 10;
      var base = Math.round(suggested / step) * step;
      candidates = [base - step * 2, base - step, base, base + step].filter(function (v) {
        return v > 0;
      });
    }

    els.cakePriceSuggestions.innerHTML = '';
    candidates.forEach(function (val) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      if (Math.abs(cakeState.precoManual - val) < 0.01) {
        btn.classList.add('is-selected');
      }
      btn.textContent = CP.formatBRL(val);
      btn.addEventListener('click', function () {
        cakeState.precoManual = val;
        els.cakeInputPrecoManual.value = formatInputNumber(val, 2);
        updateAndRenderCake();
      });
      els.cakePriceSuggestions.appendChild(btn);
    });
  }

  function findCakeItemById(id) {
    for (var i = 0; i < cakeState.items.length; i += 1) {
      if (cakeState.items[i].id === id) return cakeState.items[i];
    }
    return null;
  }

  function renderCakeItems(result) {
    var cfg = result.config;
    var qty = result.qty;
    var applicable = result.applicableItems;
    var activeCount = result.activeItems.length;
    var itemsSubtotal = result.ingTotal + result.matTotal + result.addTotal;

    els.cakeItemsSummary.textContent =
      activeCount + (activeCount === 1 ? ' item ativo · ' : ' itens ativos · ') +
      CP.formatBRL(itemsSubtotal) + ' + energia ' + CP.formatBRL(result.energyTotal);

    els.cakeItemsBody.hidden = !cakeItemsExpanded;
    els.btnToggleCakeItems.textContent = cakeItemsExpanded ? 'Ocultar' : 'Ver itens';
    els.btnToggleCakeItems.setAttribute('aria-expanded', cakeItemsExpanded ? 'true' : 'false');

    els.cakeItemsList.innerHTML = '';

    var groups = [
      { key: 'ingrediente', title: 'Ingredientes', total: result.ingTotal },
      { key: 'material', title: 'Materiais e embalagens', total: result.matTotal },
      { key: 'adicional', title: 'Adicionais do pedido', total: result.addTotal }
    ];

    groups.forEach(function (grp) {
      var groupItems = applicable.filter(function (it) {
        return it.category === grp.key;
      });
      if (groupItems.length === 0) return;

      var groupEl = document.createElement('div');
      groupEl.className = 'items-group';

      var headEl = document.createElement('div');
      headEl.className = 'items-group-head';
      var titleEl = document.createElement('h3');
      titleEl.className = 'items-group-title';
      titleEl.textContent = grp.title;
      var totalEl = document.createElement('span');
      totalEl.className = 'items-group-total tabular';
      totalEl.textContent = CP.formatBRL(grp.total);
      headEl.appendChild(titleEl);
      headEl.appendChild(totalEl);
      groupEl.appendChild(headEl);

      var rowsEl = document.createElement('div');
      rowsEl.className = 'items-group-rows';

      groupItems.forEach(function (item) {
        var rowEl = document.createElement('div');
        rowEl.className = 'item-row' + (item.enabled ? '' : ' is-disabled');

        var topEl = document.createElement('div');
        topEl.className = 'item-row-top';

        var checkLabel = document.createElement('label');
        checkLabel.className = 'item-check-label';

        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'item-checkbox';
        checkbox.checked = item.enabled;
        checkbox.addEventListener('change', function () {
          var target = findCakeItemById(item.id);
          if (target) {
            target.enabled = checkbox.checked;
            updateAndRenderCake();
          }
        });

        var mainEl = document.createElement('div');
        mainEl.className = 'item-main';
        var itemTitle = document.createElement('span');
        itemTitle.className = 'item-title';
        itemTitle.textContent = item.name;
        var itemDetail = document.createElement('span');
        itemDetail.className = 'item-detail';
        itemDetail.textContent = CP.formatItemDescription(item);
        mainEl.appendChild(itemTitle);
        mainEl.appendChild(itemDetail);

        checkLabel.appendChild(checkbox);
        checkLabel.appendChild(mainEl);

        var rightEl = document.createElement('div');
        rightEl.className = 'item-right';

        var costSpan = document.createElement('span');
        costSpan.className = 'item-cost tabular';
        costSpan.textContent = CP.formatBRL(CP.getItemUnitCost(item) * qty);

        var actionsEl = document.createElement('div');
        actionsEl.className = 'item-actions';

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'item-btn';
        editBtn.textContent = 'Editar';
        editBtn.addEventListener('click', function () {
          openItemModal(item);
        });
        actionsEl.appendChild(editBtn);

        if (!item.isDefault) {
          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'item-btn item-btn-danger';
          delBtn.textContent = 'Excluir';
          delBtn.addEventListener('click', function () {
            cakeState.items = cakeState.items.filter(function (it) {
              return it.id !== item.id;
            });
            updateAndRenderCake();
            showToast('Item removido.');
          });
          actionsEl.appendChild(delBtn);
        }

        rightEl.appendChild(costSpan);
        rightEl.appendChild(actionsEl);

        topEl.appendChild(checkLabel);
        topEl.appendChild(rightEl);
        rowEl.appendChild(topEl);

        if (item.isGranulado) {
          var docesCount = item.docesCount || 25;
          var currentPerDoce = item.usedQty / docesCount;
          var pickerEl = document.createElement('div');
          pickerEl.className = 'granulado-picker';

          var pickerLabel = document.createElement('span');
          pickerLabel.className = 'granulado-label';
          pickerLabel.textContent = 'Granulado por doce:';
          pickerEl.appendChild(pickerLabel);

          [3, 3.5, 4, 4.5, 5].forEach(function (grams) {
            var gBtn = document.createElement('button');
            gBtn.type = 'button';
            gBtn.className = 'granulado-chip';
            if (Math.abs(currentPerDoce - grams) < 0.05) {
              gBtn.classList.add('is-selected');
            }
            gBtn.textContent = String(grams).replace('.', ',') + ' g';
            gBtn.addEventListener('click', function () {
              var target = findCakeItemById(item.id);
              if (target) {
                target.usedQty = grams * docesCount;
                updateAndRenderCake();
              }
            });
            pickerEl.appendChild(gBtn);
          });

          rowEl.appendChild(pickerEl);
        }

        rowsEl.appendChild(rowEl);
      });

      groupEl.appendChild(rowsEl);
      els.cakeItemsList.appendChild(groupEl);
    });

    // Energia elétrica fixa (sempre obrigatória no Bolo e no Kit)
    var energyGroup = document.createElement('div');
    energyGroup.className = 'items-group';

    var energyHead = document.createElement('div');
    energyHead.className = 'items-group-head';
    var energyTitle = document.createElement('h3');
    energyTitle.className = 'items-group-title';
    energyTitle.textContent = 'Energia elétrica obrigatória';
    var energyTotalEl = document.createElement('span');
    energyTotalEl.className = 'items-group-total tabular';
    energyTotalEl.textContent = CP.formatBRL(result.energyTotal);
    energyHead.appendChild(energyTitle);
    energyHead.appendChild(energyTotalEl);
    energyGroup.appendChild(energyHead);

    var energyRow = document.createElement('div');
    energyRow.className = 'energy-info-row';
    var energyLeft = document.createElement('div');
    energyLeft.className = 'item-main';
    var energyName = document.createElement('span');
    energyName.className = 'item-title';
    energyName.textContent = 'Forno Best (45 min) + Freezer Consul (1 h)';
    var energyDetail = document.createElement('span');
    energyDetail.className = 'item-detail';
    energyDetail.textContent =
      '1,50 + 0,15 = 1,65 kWh × ' + CP.formatBRL(cfg.kwhTarifa) + '/kWh' +
      (qty > 1 ? ' × ' + qty + ' un' : '');
    energyLeft.appendChild(energyName);
    energyLeft.appendChild(energyDetail);

    var energyCost = document.createElement('span');
    energyCost.className = 'item-cost tabular';
    energyCost.textContent = CP.formatBRL(result.energyTotal);
    energyRow.appendChild(energyLeft);
    energyRow.appendChild(energyCost);
    energyGroup.appendChild(energyRow);

    els.cakeItemsList.appendChild(energyGroup);
  }

  function renderCake() {
    var result = CP.calculatePricing(cakeState);
    var cfg = result.config;

    els.cakeOrderPills.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.cakeOrder === cfg.orderType);
    });

    if (document.activeElement !== els.inputCakeQty) {
      els.inputCakeQty.value = String(cfg.qty);
    }
    if (cfg.orderType === 'kit') {
      els.cakeQtyUnit.textContent = cfg.qty === 1 ? 'kit' : 'kits';
    } else {
      els.cakeQtyUnit.textContent = cfg.qty === 1 ? 'bolo' : 'bolos';
    }

    els.cakeBadgePagamento.textContent = CP.getPaymentLabel(cfg.taxaCartaoPct);
    els.cakeValPreco.textContent = CP.formatBRL(result.precoFinal);

    var pedidoDesc = cfg.orderType === 'kit'
      ? 'Kit Festa (Bolo 10 pessoas + 25 doces)'
      : 'Bolo Massa Branca (10 pessoas)';
    if (cfg.qty === 1) {
      els.cakeSubPreco.textContent = pedidoDesc;
    } else {
      els.cakeSubPreco.textContent =
        cfg.qty + '× ' + (cfg.orderType === 'kit' ? 'Kit Festa' : 'Bolo') +
        ' · ' + CP.formatBRL(result.precoPorUnidade) + ' / un';
    }

    els.cakeValGasto.textContent = CP.formatBRL(result.custoTotalPedido);
    if (cfg.qty === 1) {
      var gastoParts = ['Ingredientes + emb. + luz'];
      if (cfg.custosInvisiveisPct > 0) {
        gastoParts.push('+' + cfg.custosInvisiveisPct + '% invis.');
      }
      if (cfg.maoDeObraPedido > 0) {
        gastoParts.push('+' + CP.formatBRL(cfg.maoDeObraPedido) + ' mão de obra');
      }
      els.cakeSubGasto.textContent = gastoParts.join(' ');
    } else {
      els.cakeSubGasto.textContent = CP.formatBRL(result.custoPorUnidade) + ' / un';
    }

    els.cakeValLucro.textContent = CP.formatBRL(result.lucroLivre);
    els.cakeSubLucro.textContent = CP.formatPct(result.margemRealPct) + ' livre';
    els.cakeCardLucro.classList.toggle('is-negative', result.lucroLivre <= 0);
    els.cakeLossWarning.hidden = result.lucroLivre > 0;

    var noteParts = ['Forno + Freezer (1,65 kWh)'];
    if (cfg.custosInvisiveisPct > 0) {
      noteParts.push('+' + cfg.custosInvisiveisPct + '% invisíveis');
    }
    if (cfg.maoDeObraPedido > 0) {
      noteParts.push('+' + CP.formatBRL(cfg.maoDeObraPedido) + ' mão de obra');
    }
    els.cakeChartNote.textContent = noteParts.join(' · ');

    var isModoA = cfg.mode === 'margem';
    els.cakeModeTabs.forEach(function (tab) {
      var active = tab.dataset.cakeMode === cfg.mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.cakePanelModoA.hidden = !isModoA;
    els.cakePanelModoB.hidden = isModoA;

    els.cakeSliderMargem.value = String(cfg.margemPct);
    els.cakeLabelMargem.textContent = cfg.margemPct + '%';

    if (!isModoA) {
      buildCakePriceSuggestions();
    }

    els.cakeSliderInvisiveis.value = String(cfg.custosInvisiveisPct);
    els.cakeLabelInvisiveis.textContent = cfg.custosInvisiveisPct + '%';
    els.cakeInvChips.forEach(function (chip) {
      chip.classList.toggle('is-selected', Number(chip.dataset.inv) === cfg.custosInvisiveisPct);
    });

    if (document.activeElement !== els.cakeInputMaoObra) {
      els.cakeInputMaoObra.value = formatInputNumber(cfg.maoDeObraPedido, 2);
    }
    els.cakeMaoChips.forEach(function (chip) {
      chip.classList.toggle('is-selected', Math.abs(Number(chip.dataset.cakeMao) - cfg.maoDeObraPedido) < 0.01);
    });

    els.cakeSliderTaxa.value = String(cfg.taxaCartaoPct);
    els.cakeLabelTaxa.textContent = CP.formatPct(cfg.taxaCartaoPct);
    els.cakePayPills.forEach(function (btn) {
      var val = Number(btn.dataset.cakeTaxa);
      btn.classList.toggle('is-active', Math.abs(cfg.taxaCartaoPct - val) < 0.05);
    });

    els.cakeWaFormatBtns.forEach(function (btn) {
      var active = btn.dataset.waFormat === cfg.whatsappFormat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    var quote = CP.buildWhatsAppQuote(result);
    els.btnCakeOpenWhatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(quote);

    renderCakeItems(result);
    syncSheetVisibilityForActiveTab();

    if (activeTab === 'bolo') {
      updateSettingsDot();
      cakeBreakdownChart = renderStackedChart(
        els.cakeChartCanvas,
        els.cakeFallbackBar,
        els.cakeChartLegend,
        cakeBreakdownChart,
        result,
        CP.formatBRL,
        CP.formatPct
      );
    }
  }

  function updateAndRenderCake() {
    cakeState = CP.sanitizeConfig(cakeState);
    saveCakeState();
    renderCake();
  }

  // ==================== TABS & SHARED UI ====================

  function setActiveTab(nextTab) {
    activeTab = nextTab === 'bolo' ? 'bolo' : 'macarons';
    saveActiveTab();

    els.appTabBtns.forEach(function (btn) {
      var isAct = btn.dataset.appTab === activeTab;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    els.tabPanelMacarons.hidden = activeTab !== 'macarons';
    els.tabPanelBolo.hidden = activeTab !== 'bolo';

    els.brandSubtitle.textContent = activeTab === 'bolo'
      ? 'Bolo & Kit Festa · Brasília-DF'
      : 'Macarons · Brasília-DF';

    syncSheetVisibilityForActiveTab();
    updateSettingsDot();

    if (activeTab === 'bolo') {
      renderCake();
      if (cakeBreakdownChart) {
        cakeBreakdownChart.resize();
      }
    } else {
      render();
      if (breakdownChart) {
        breakdownChart.resize();
      }
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.hidden = true;
    }, 2600);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }
  }

  function openSheet() {
    syncSheetInputsFromState();
    syncSheetVisibilityForActiveTab();
    els.sheetBackdrop.hidden = false;
    els.settingsSheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    els.sheetBackdrop.hidden = true;
    els.settingsSheet.hidden = true;
    document.body.style.overflow = '';
  }

  // ==================== ITEM MODAL (BOLO & KIT) ====================

  function syncItemModalModeUI() {
    var isReceita = modalState.pricingType === 'receita';
    els.itemModeTabs.forEach(function (tab) {
      var active = tab.dataset.itemMode === modalState.pricingType;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.itemReceitaFields.hidden = !isReceita;
    els.itemFixoFields.hidden = isReceita;

    els.itemCatPills.forEach(function (pill) {
      pill.classList.toggle('is-active', pill.dataset.itemCat === modalState.category);
    });
    els.itemScopePills.forEach(function (pill) {
      pill.classList.toggle('is-active', pill.dataset.itemScope === modalState.scope);
    });
    els.itemUnitPills.forEach(function (pill) {
      pill.classList.toggle('is-active', pill.dataset.itemUnit === modalState.unit);
    });
    els.itemUsedUnitLabel.textContent = modalState.unit;

    updateItemModalPreview();
  }

  function updateItemModalPreview() {
    if (modalState.pricingType === 'receita') {
      var packPrice = MP.parseBRNumber(els.itemInputPackPrice.value);
      var packSize = MP.parseBRNumber(els.itemInputPackSize.value);
      var usedQty = MP.parseBRNumber(els.itemInputUsedQty.value);
      if (Number.isFinite(packPrice) && packPrice >= 0 &&
          Number.isFinite(packSize) && packSize > 0 &&
          Number.isFinite(usedQty) && usedQty >= 0) {
        var cost = (usedQty / packSize) * packPrice;
        els.itemModalPreview.textContent = 'Custo calculado na receita: ' + CP.formatBRL(cost);
      } else {
        els.itemModalPreview.textContent = 'Custo calculado na receita: R$ 0,00';
      }
    } else {
      var fixedPrice = MP.parseBRNumber(els.itemInputFixedPrice.value);
      var safeFixed = Number.isFinite(fixedPrice) && fixedPrice >= 0 ? fixedPrice : 0;
      els.itemModalPreview.textContent = 'Custo fixo por pedido: ' + CP.formatBRL(safeFixed);
    }
  }

  function openItemModal(item) {
    els.itemModalError.hidden = true;
    els.itemModalError.textContent = '';

    if (item) {
      modalState.editingId = item.id;
      modalState.pricingType = item.pricingType;
      modalState.category = item.category;
      modalState.scope = item.scope;
      modalState.unit = item.unit || 'g';

      els.itemModalTitle.textContent = 'Editar item';
      els.itemInputName.value = item.name;
      els.itemInputPackPrice.value = formatInputNumber(item.packPrice || 0, 2);
      els.itemInputPackSize.value = String(item.packSize || 1).replace('.', ',');
      els.itemInputUsedQty.value = String(item.usedQty || 0).replace('.', ',');
      els.itemInputFixedPrice.value = formatInputNumber(item.fixedPrice || 0, 2);
    } else {
      modalState.editingId = null;
      modalState.pricingType = 'receita';
      modalState.category = 'ingrediente';
      modalState.scope = 'ambos';
      modalState.unit = 'g';

      els.itemModalTitle.textContent = 'Adicionar ingrediente ou item';
      els.itemInputName.value = '';
      els.itemInputPackPrice.value = '';
      els.itemInputPackSize.value = '';
      els.itemInputUsedQty.value = '';
      els.itemInputFixedPrice.value = '';
    }

    syncItemModalModeUI();
    els.itemModalBackdrop.hidden = false;
    els.cakeItemModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.itemInputName.focus();
  }

  function closeItemModal() {
    els.itemModalBackdrop.hidden = true;
    els.cakeItemModal.hidden = true;
    if (els.settingsSheet.hidden) {
      document.body.style.overflow = '';
    }
  }

  function showItemModalError(msg) {
    els.itemModalError.textContent = msg;
    els.itemModalError.hidden = false;
  }

  function handleSaveItemModal(e) {
    e.preventDefault();
    var name = els.itemInputName.value.trim();
    if (!name) {
      showItemModalError('Digite o nome do ingrediente ou item.');
      els.itemInputName.focus();
      return;
    }

    var packPrice = 0;
    var packSize = 1;
    var usedQty = 1;
    var fixedPrice = 0;

    if (modalState.pricingType === 'receita') {
      packPrice = MP.parseBRNumber(els.itemInputPackPrice.value);
      packSize = MP.parseBRNumber(els.itemInputPackSize.value);
      usedQty = MP.parseBRNumber(els.itemInputUsedQty.value);

      if (!Number.isFinite(packPrice) || packPrice < 0) {
        showItemModalError('Informe o preço do pacote em reais.');
        els.itemInputPackPrice.focus();
        return;
      }
      if (!Number.isFinite(packSize) || packSize <= 0) {
        showItemModalError('Informe o tamanho do pacote (maior que zero).');
        els.itemInputPackSize.focus();
        return;
      }
      if (!Number.isFinite(usedQty) || usedQty < 0) {
        showItemModalError('Informe a quantidade usada na receita.');
        els.itemInputUsedQty.focus();
        return;
      }
    } else {
      fixedPrice = MP.parseBRNumber(els.itemInputFixedPrice.value);
      if (!Number.isFinite(fixedPrice) || fixedPrice < 0) {
        showItemModalError('Informe o valor fechado em reais.');
        els.itemInputFixedPrice.focus();
        return;
      }
    }

    if (modalState.editingId) {
      var existing = cakeState.items.filter(function (it) {
        return it.id === modalState.editingId;
      })[0];
      if (existing) {
        existing.name = name;
        existing.category = modalState.category;
        existing.scope = modalState.scope;
        existing.pricingType = modalState.pricingType;
        existing.unit = modalState.unit;
        existing.packPrice = packPrice;
        existing.packSize = packSize;
        existing.usedQty = usedQty;
        existing.fixedPrice = fixedPrice;
      }
      showToast('Item atualizado!');
    } else {
      var newItem = CP.sanitizeItem({
        id: 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        name: name,
        category: modalState.category,
        scope: modalState.scope,
        pricingType: modalState.pricingType,
        unit: modalState.unit,
        packPrice: packPrice,
        packSize: packSize,
        usedQty: usedQty,
        fixedPrice: fixedPrice,
        enabled: true,
        isDefault: false
      });
      cakeState.items.push(newItem);
      showToast('Item adicionado ao pedido!');
    }

    cakeItemsExpanded = true;
    closeItemModal();
    updateAndRenderCake();
  }

  // ==================== EVENTS ====================

  function bindCurrencyField(inputEl, onValidValue) {
    inputEl.addEventListener('input', function () {
      var parsed = MP.parseBRNumber(inputEl.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        onValidValue(parsed);
        updateAndRender();
      }
    });
    inputEl.addEventListener('blur', function () {
      var parsed = MP.parseBRNumber(inputEl.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        syncSheetInputsFromState();
      }
    });
  }

  function bindEvents() {
    // Top tabs
    els.appTabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveTab(btn.dataset.appTab);
      });
    });

    // Macarons order type pills
    els.orderPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.orderType = btn.dataset.order;
        if (state.mode === 'preco') {
          var suggested = MP.calculatePricing(Object.assign({}, state, { mode: 'margem' })).precoFinal;
          state.precoManual = Number(suggested.toFixed(2));
          els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
        }
        updateAndRender();
      });
    });

    // Macarons custom quantity chips & stepper
    els.qtyChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.customQty = Number(chip.dataset.qty);
        els.inputCustomQty.value = String(state.customQty);
        updateAndRender();
      });
    });

    els.btnQtyMinus.addEventListener('click', function () {
      state.customQty = Math.max(1, state.customQty - 1);
      els.inputCustomQty.value = String(state.customQty);
      updateAndRender();
    });

    els.btnQtyPlus.addEventListener('click', function () {
      state.customQty = Math.min(500, state.customQty + 1);
      els.inputCustomQty.value = String(state.customQty);
      updateAndRender();
    });

    els.inputCustomQty.addEventListener('input', function () {
      var qty = parseInt(els.inputCustomQty.value, 10);
      if (Number.isFinite(qty) && qty >= 1) {
        state.customQty = Math.min(500, qty);
        updateAndRender();
      }
    });

    els.inputCustomQty.addEventListener('blur', function () {
      var qty = parseInt(els.inputCustomQty.value, 10);
      if (!Number.isFinite(qty) || qty < 1) {
        els.inputCustomQty.value = String(state.customQty);
      }
    });

    // Macarons mode switch
    els.modeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var nextMode = tab.dataset.mode;
        if (nextMode === state.mode) return;
        if (nextMode === 'preco') {
          var currentPrice = MP.calculatePricing(state).precoFinal;
          state.precoManual = Number(currentPrice.toFixed(2));
          els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
        }
        state.mode = nextMode;
        updateAndRender();
      });
    });

    // Macarons sliders
    els.sliderMargem.addEventListener('input', function () {
      state.margemPct = Number(els.sliderMargem.value);
      updateAndRender();
    });

    els.sliderPerda.addEventListener('input', function () {
      state.perdaPct = Number(els.sliderPerda.value);
      updateAndRender();
    });

    els.sliderTaxa.addEventListener('input', function () {
      state.taxaCartaoPct = Number(els.sliderTaxa.value);
      updateAndRender();
    });

    // Macarons Modo B manual price
    els.inputPrecoManual.addEventListener('input', function () {
      var parsed = MP.parseBRNumber(els.inputPrecoManual.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        state.precoManual = parsed;
        updateAndRender();
      }
    });
    els.inputPrecoManual.addEventListener('blur', function () {
      var parsed = MP.parseBRNumber(els.inputPrecoManual.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
      }
    });

    // Macarons payment pills
    els.payPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.taxaCartaoPct = Number(btn.dataset.taxa);
        updateAndRender();
      });
    });

    // Macarons Copy WhatsApp
    els.btnCopyWhatsapp.addEventListener('click', function () {
      var result = MP.calculatePricing(state);
      var quote = MP.buildWhatsAppQuote(result);
      copyToClipboard(quote).then(function () {
        showToast('Orçamento copiado! Agora é só colar no WhatsApp.');
      });
    });

    // Bottom sheet controls
    els.btnOpenSheet.addEventListener('click', openSheet);
    els.btnCloseSheet.addEventListener('click', closeSheet);
    els.btnSaveSheet.addEventListener('click', closeSheet);
    els.sheetBackdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!els.cakeItemModal.hidden) {
          closeItemModal();
        } else if (!els.settingsSheet.hidden) {
          closeSheet();
        }
      }
    });

    els.batchPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.fornadasSeguidas = Number(btn.dataset.fornadas);
        updateAndRender();
      });
    });

    els.maoChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.maoDeObraPedido = Number(chip.dataset.mao);
        els.inputMaoObra.value = formatInputNumber(state.maoDeObraPedido, 2);
        updateAndRender();
      });
    });

    els.toggleEmbDupla.addEventListener('change', function () {
      state.embalagemDupla = els.toggleEmbDupla.checked;
      updateAndRender();
    });

    bindCurrencyField(els.inputMaoObra, function (val) {
      state.maoDeObraPedido = val;
    });
    bindCurrencyField(els.inputIngUnit, function (val) {
      state.ingUnit = val;
    });
    bindCurrencyField(els.inputEmbAvulsa, function (val) {
      state.embAvulsa = val;
    });
    bindCurrencyField(els.inputCustoTorre, function (val) {
      state.custoTorre = val;
    });

    // Shared kWh tariff input updates BOTH Macarons and Bolo & Kit Festa
    els.inputKwh.addEventListener('input', function () {
      var parsed = MP.parseBRNumber(els.inputKwh.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        state.kwhTarifa = parsed;
        cakeState.kwhTarifa = parsed;
        updateAndRender();
        updateAndRenderCake();
      }
    });
    els.inputKwh.addEventListener('blur', function () {
      var parsed = MP.parseBRNumber(els.inputKwh.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        syncSheetInputsFromState();
      }
    });

    bindCurrencyField(els.inputP13, function (val) {
      state.botijaoP13 = val;
    });

    els.btnResetDefaults.addEventListener('click', function () {
      if (activeTab === 'bolo') {
        cakeState = CP.sanitizeConfig(CP.DEFAULT_CONFIG);
        state.kwhTarifa = cakeState.kwhTarifa;
        saveState();
        syncSheetInputsFromState();
        els.cakeInputPrecoManual.value = formatInputNumber(cakeState.precoManual, 2);
        els.cakeInputMaoObra.value = formatInputNumber(cakeState.maoDeObraPedido, 2);
        updateAndRender();
        updateAndRenderCake();
        showToast('Valores padrão de Bolo & Kit Festa restaurados.');
      } else {
        state = MP.sanitizeConfig(MP.DEFAULT_CONFIG);
        cakeState.kwhTarifa = state.kwhTarifa;
        saveCakeState();
        syncSheetInputsFromState();
        els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
        updateAndRender();
        updateAndRenderCake();
        showToast('Valores padrão de Brasília-DF restaurados.');
      }
    });

    // ==================== BOLO & KIT FESTA EVENTS ====================

    els.cakeOrderPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        cakeState.orderType = btn.dataset.cakeOrder;
        if (cakeState.mode === 'preco') {
          var suggested = CP.calculatePricing(Object.assign({}, cakeState, { mode: 'margem' })).precoFinal;
          cakeState.precoManual = Number(suggested.toFixed(2));
          els.cakeInputPrecoManual.value = formatInputNumber(cakeState.precoManual, 2);
        }
        updateAndRenderCake();
      });
    });

    els.btnCakeQtyMinus.addEventListener('click', function () {
      cakeState.qty = Math.max(1, cakeState.qty - 1);
      els.inputCakeQty.value = String(cakeState.qty);
      updateAndRenderCake();
    });

    els.btnCakeQtyPlus.addEventListener('click', function () {
      cakeState.qty = Math.min(50, cakeState.qty + 1);
      els.inputCakeQty.value = String(cakeState.qty);
      updateAndRenderCake();
    });

    els.inputCakeQty.addEventListener('input', function () {
      var qty = parseInt(els.inputCakeQty.value, 10);
      if (Number.isFinite(qty) && qty >= 1) {
        cakeState.qty = Math.min(50, qty);
        updateAndRenderCake();
      }
    });

    els.inputCakeQty.addEventListener('blur', function () {
      var qty = parseInt(els.inputCakeQty.value, 10);
      if (!Number.isFinite(qty) || qty < 1) {
        els.inputCakeQty.value = String(cakeState.qty);
      }
    });

    els.cakeModeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var nextMode = tab.dataset.cakeMode;
        if (nextMode === cakeState.mode) return;
        if (nextMode === 'preco') {
          var currentPrice = CP.calculatePricing(cakeState).precoFinal;
          cakeState.precoManual = Number(currentPrice.toFixed(2));
          els.cakeInputPrecoManual.value = formatInputNumber(cakeState.precoManual, 2);
        }
        cakeState.mode = nextMode;
        updateAndRenderCake();
      });
    });

    els.cakeSliderMargem.addEventListener('input', function () {
      cakeState.margemPct = Number(els.cakeSliderMargem.value);
      updateAndRenderCake();
    });

    els.cakeInputPrecoManual.addEventListener('input', function () {
      var parsed = MP.parseBRNumber(els.cakeInputPrecoManual.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        cakeState.precoManual = parsed;
        updateAndRenderCake();
      }
    });
    els.cakeInputPrecoManual.addEventListener('blur', function () {
      var parsed = MP.parseBRNumber(els.cakeInputPrecoManual.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        els.cakeInputPrecoManual.value = formatInputNumber(cakeState.precoManual, 2);
      }
    });

    els.cakeSliderInvisiveis.addEventListener('input', function () {
      cakeState.custosInvisiveisPct = Number(els.cakeSliderInvisiveis.value);
      updateAndRenderCake();
    });

    els.cakeInvChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        cakeState.custosInvisiveisPct = Number(chip.dataset.inv);
        updateAndRenderCake();
      });
    });

    els.cakeInputMaoObra.addEventListener('input', function () {
      var parsed = MP.parseBRNumber(els.cakeInputMaoObra.value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        cakeState.maoDeObraPedido = parsed;
        updateAndRenderCake();
      }
    });
    els.cakeInputMaoObra.addEventListener('blur', function () {
      var parsed = MP.parseBRNumber(els.cakeInputMaoObra.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        els.cakeInputMaoObra.value = formatInputNumber(cakeState.maoDeObraPedido, 2);
      }
    });

    els.cakeMaoChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        cakeState.maoDeObraPedido = Number(chip.dataset.cakeMao);
        els.cakeInputMaoObra.value = formatInputNumber(cakeState.maoDeObraPedido, 2);
        updateAndRenderCake();
      });
    });

    els.cakePayPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        cakeState.taxaCartaoPct = Number(btn.dataset.cakeTaxa);
        updateAndRenderCake();
      });
    });

    els.cakeSliderTaxa.addEventListener('input', function () {
      cakeState.taxaCartaoPct = Number(els.cakeSliderTaxa.value);
      updateAndRenderCake();
    });

    // Ingredients & items section
    els.btnToggleCakeItems.addEventListener('click', function () {
      cakeItemsExpanded = !cakeItemsExpanded;
      renderCakeItems(CP.calculatePricing(cakeState));
    });

    els.btnAddCakeItem.addEventListener('click', function () {
      openItemModal(null);
    });

    els.btnResetCakeRecipe.addEventListener('click', function () {
      cakeState.items = CP.cloneDefaultItems();
      updateAndRenderCake();
      showToast('Receita padrão restaurada!');
    });

    // WhatsApp format & copy
    els.cakeWaFormatBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        cakeState.whatsappFormat = btn.dataset.waFormat;
        updateAndRenderCake();
      });
    });

    els.btnCakeCopyWhatsapp.addEventListener('click', function () {
      var result = CP.calculatePricing(cakeState);
      var quote = CP.buildWhatsAppQuote(result);
      copyToClipboard(quote).then(function () {
        showToast('Orçamento copiado! Agora é só colar no WhatsApp.');
      });
    });

    // Item Modal events
    els.btnCloseItemModal.addEventListener('click', closeItemModal);
    els.btnCancelItemModal.addEventListener('click', closeItemModal);
    els.itemModalBackdrop.addEventListener('click', closeItemModal);
    els.cakeItemForm.addEventListener('submit', handleSaveItemModal);

    els.itemModeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        modalState.pricingType = tab.dataset.itemMode;
        if (modalState.pricingType === 'receita' && modalState.category === 'adicional') {
          modalState.category = 'ingrediente';
        }
        syncItemModalModeUI();
      });
    });

    els.itemCatPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        modalState.category = pill.dataset.itemCat;
        syncItemModalModeUI();
      });
    });

    els.itemScopePills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        modalState.scope = pill.dataset.itemScope;
        syncItemModalModeUI();
      });
    });

    els.itemUnitPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        modalState.unit = pill.dataset.itemUnit;
        syncItemModalModeUI();
      });
    });

    [
      els.itemInputPackPrice,
      els.itemInputPackSize,
      els.itemInputUsedQty,
      els.itemInputFixedPrice
    ].forEach(function (inp) {
      inp.addEventListener('input', updateItemModalPreview);
    });
  }

  bindEvents();
  syncSheetInputsFromState();
  els.cakeInputPrecoManual.value = formatInputNumber(cakeState.precoManual, 2);
  els.cakeInputMaoObra.value = formatInputNumber(cakeState.maoDeObraPedido, 2);
  setActiveTab(activeTab);
})();
