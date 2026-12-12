(function () {
  'use strict';

  var STORAGE_KEY = 'macaron_pricing_v1';
  var MP = window.MacaronPricing;
  var state = loadState();
  var breakdownChart = null;
  var toastTimer = null;

  var els = {
    orderPills: Array.prototype.slice.call(document.querySelectorAll('.order-pill')),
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

    modeTabs: Array.prototype.slice.call(document.querySelectorAll('.mode-tab')),
    panelModoA: document.getElementById('panel-modo-a'),
    panelModoB: document.getElementById('panel-modo-b'),
    sliderMargem: document.getElementById('slider-margem'),
    labelMargem: document.getElementById('label-margem'),
    inputPrecoManual: document.getElementById('input-preco-manual'),
    priceSuggestions: document.getElementById('price-suggestions'),
    sliderPerda: document.getElementById('slider-perda'),
    labelPerda: document.getElementById('label-perda'),
    payPills: Array.prototype.slice.call(document.querySelectorAll('.pay-pill')),
    sliderTaxa: document.getElementById('slider-taxa'),
    labelTaxa: document.getElementById('label-taxa'),

    btnCopyWhatsapp: document.getElementById('btn-copy-whatsapp'),
    btnOpenWhatsapp: document.getElementById('btn-open-whatsapp'),
    toast: document.getElementById('toast'),

    btnOpenSheet: document.getElementById('btn-open-sheet'),
    settingsDot: document.getElementById('settings-dot'),
    sheetBackdrop: document.getElementById('sheet-backdrop'),
    settingsSheet: document.getElementById('settings-sheet'),
    btnCloseSheet: document.getElementById('btn-close-sheet'),
    btnSaveSheet: document.getElementById('btn-save-sheet'),
    btnResetDefaults: document.getElementById('btn-reset-defaults'),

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
    noteGlpKg: document.getElementById('note-glp-kg')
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

  function buildPriceSuggestions(result) {
    // Offer 3 rounded values near the suggested 55% margin price for quick Modo B testing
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

  function renderChart(result) {
    var slices = result.slices;
    var barMax = Math.max(result.barTotal, 0.01);

    if (typeof window.Chart !== 'undefined') {
      els.chartCanvas.hidden = false;
      els.fallbackBar.hidden = true;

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

      if (!breakdownChart) {
        breakdownChart = new window.Chart(els.chartCanvas.getContext('2d'), {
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
                    return slice.label + ': ' + MP.formatBRL(slice.value) + ' (' + MP.formatPct(slice.pctOfPrice) + ')';
                  }
                }
              }
            }
          }
        });
      } else {
        breakdownChart.data.datasets = datasets;
        breakdownChart.options.scales.x.max = barMax;
        breakdownChart.options.plugins.tooltip.callbacks.label = function (ctx) {
          var slice = slices[ctx.datasetIndex];
          if (!slice) return '';
          return slice.label + ': ' + MP.formatBRL(slice.value) + ' (' + MP.formatPct(slice.pctOfPrice) + ')';
        };
        breakdownChart.update('none');
      }
    } else {
      // Offline CSS fallback stacked bar
      els.chartCanvas.hidden = true;
      els.fallbackBar.hidden = false;
      els.fallbackBar.innerHTML = '';
      slices.forEach(function (s) {
        var seg = document.createElement('div');
        seg.className = 'fallback-segment';
        seg.style.width = s.pctOfBar.toFixed(2) + '%';
        seg.style.backgroundColor = s.color;
        els.fallbackBar.appendChild(seg);
      });
    }

    // Legend list below the chart
    els.chartLegend.innerHTML = '';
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
      valSpan.textContent = MP.formatBRL(s.value);
      var pctSpan = document.createElement('span');
      pctSpan.className = 'legend-pct';
      pctSpan.textContent = MP.formatPct(s.pctOfPrice);
      right.appendChild(valSpan);
      right.appendChild(pctSpan);

      li.appendChild(left);
      li.appendChild(right);
      els.chartLegend.appendChild(li);
    });
  }

  function render() {
    var result = MP.calculatePricing(state);
    var cfg = result.config;

    // Order selection pills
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

    // Summary KPI cards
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

    // Routine note on chart
    var fornadasText = cfg.fornadasSeguidas === 1 ? '1 fornada' : cfg.fornadasSeguidas + ' fornadas';
    var routineParts = [fornadasText, cfg.perdaPct + '% perda'];
    if (cfg.maoDeObraPedido > 0) {
      routineParts.push('+' + MP.formatBRL(cfg.maoDeObraPedido) + ' mão de obra');
    }
    els.chartRoutineNote.textContent = routineParts.join(' · ');

    // Mode tabs & controls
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
      buildPriceSuggestions(result);
    }

    els.sliderPerda.value = String(cfg.perdaPct);
    els.labelPerda.textContent = cfg.perdaPct + '%';

    els.sliderTaxa.value = String(cfg.taxaCartaoPct);
    els.labelTaxa.textContent = MP.formatPct(cfg.taxaCartaoPct);
    els.payPills.forEach(function (btn) {
      var val = Number(btn.dataset.taxa);
      btn.classList.toggle('is-active', Math.abs(cfg.taxaCartaoPct - val) < 0.05);
    });

    // Settings badge & sheet helper notes
    els.settingsDot.hidden = !MP.hasCustomSettings(cfg);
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

    // WhatsApp link
    var quote = MP.buildWhatsAppQuote(result);
    els.btnOpenWhatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(quote);

    // Chart & list legend
    renderChart(result);
  }

  function updateAndRender() {
    state = MP.sanitizeConfig(state);
    saveState();
    render();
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
    els.sheetBackdrop.hidden = false;
    els.settingsSheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    els.sheetBackdrop.hidden = true;
    els.settingsSheet.hidden = true;
    document.body.style.overflow = '';
  }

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
    // Order type pills
    els.orderPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.orderType = btn.dataset.order;
        if (state.mode === 'preco') {
          // Keep manual price sensible when switching order size if needed
          var suggested = MP.calculatePricing(Object.assign({}, state, { mode: 'margem' })).precoFinal;
          state.precoManual = Number(suggested.toFixed(2));
          els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
        }
        updateAndRender();
      });
    });

    // Custom quantity chips & stepper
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

    // Mode switch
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

    // Sliders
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

    // Modo B manual price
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

    // Payment quick pills
    els.payPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.taxaCartaoPct = Number(btn.dataset.taxa);
        updateAndRender();
      });
    });

    // Copy WhatsApp quote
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
      if (e.key === 'Escape' && !els.settingsSheet.hidden) {
        closeSheet();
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
    bindCurrencyField(els.inputKwh, function (val) {
      state.kwhTarifa = val;
    });
    bindCurrencyField(els.inputP13, function (val) {
      state.botijaoP13 = val;
    });

    els.btnResetDefaults.addEventListener('click', function () {
      state = MP.sanitizeConfig(MP.DEFAULT_CONFIG);
      syncSheetInputsFromState();
      els.inputPrecoManual.value = formatInputNumber(state.precoManual, 2);
      updateAndRender();
      showToast('Valores padrão de Brasília-DF restaurados.');
    });
  }

  bindEvents();
  syncSheetInputsFromState();
  render();
})();
