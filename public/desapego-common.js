/**
 * Helpers compartilhados: categorias, busca e tamanho de página da vitrine / indicar / marcevel.
 *
 * Após mudar categorias ou lógica aqui, incremente o ?v= no <script src> deste arquivo
 * em index.html, indicar.html, marcevel.html e dashboard.html (hoje ?v=11; evita cache antigo).
 */
(function (global) {
    var PAGE_SIZE = 10;
    var DEFAULT_CATEGORY = 'Outros';

    /**
     * Ordem na vitrine (intercalação), chips e selects: nome → índice numérico.
     * Use decimais para encaixar categorias novas (ex.: 25 entre 20 e 30) sem renumar o resto.
     */
    var CATEGORY_ORDER_INDEX = {
        'Móveis': 10,
        'Eletrodomésticos': 20,
        'Bebidas': 30,
        'Eletrônicos': 40,
        'Bebês': 50,
        'Equipamentos de Som': 60,
        'Esportes e lazer': 70,
        'Cozinha': 80,
        'Decoração': 90,
        'Ferramentas': 100,
        'Roupas e calçados': 110,
        'Banheiro': 120,
        'Livros e mídia': 130,
        'Outros': 900
    };

    /** Lista canônica na ordem de CATEGORY_ORDER_INDEX (admin, match de URL/colar, etc.). */
    var CATEGORY_OPTIONS = Object.keys(CATEGORY_ORDER_INDEX).sort(function (a, b) {
        var da = CATEGORY_ORDER_INDEX[a];
        var db = CATEGORY_ORDER_INDEX[b];
        if (da !== db) return da - db;
        return String(a).localeCompare(String(b), 'pt-BR');
    });

    /** Número de ordenação; categorias fora da tabela (legado) vão ao fim. */
    function categoryDisplaySortKey(name) {
        var t = String(name || '').trim();
        if (Object.prototype.hasOwnProperty.call(CATEGORY_ORDER_INDEX, t)) {
            return CATEGORY_ORDER_INDEX[t];
        }
        return Number.POSITIVE_INFINITY;
    }

    /** Desconhecidas (legado) depois de todas as cadastradas; desempate alfabético. */
    function compareCategoryDisplayOrder(a, b) {
        var ra = categoryDisplaySortKey(a);
        var rb = categoryDisplaySortKey(b);
        if (ra !== rb) return ra - rb;
        return String(a).localeCompare(String(b), 'pt-BR');
    }

    function normalizeCategory(ad) {
        var c = ad && ad.category != null ? String(ad.category).trim() : '';
        if (!c) return DEFAULT_CATEGORY;
        return c;
    }

    function adSearchHaystack(ad) {
        return [ad.title, ad.description, normalizeCategory(ad)]
            .map(function (x) {
                return String(x || '').toLowerCase();
            })
            .join(' ');
    }

    function adMatchesQuery(ad, q) {
        var t = String(q || '').trim().toLowerCase();
        if (!t) return true;
        return adSearchHaystack(ad).indexOf(t) !== -1;
    }

    function uniqueCategoriesFromAds(ads) {
        var set = {};
        for (var i = 0; i < ads.length; i++) {
            set[normalizeCategory(ads[i])] = true;
        }
        return Object.keys(set).sort(compareCategoryDisplayOrder);
    }

    var VITRINE_INTERLEAVE_PER_CATEGORY = 2;

    function isDestaqueAd(ad) {
        if (!ad) return false;
        var v = ad.destaque;
        if (v === true || v === 1) return true;
        if (typeof v === 'string') {
            var t = v.trim().toLowerCase();
            return t === 'true' || t === '1' || t === 'yes';
        }
        return false;
    }

    function prioridadeNumAd(ad) {
        var n = Number(ad && ad.prioridade);
        return isFinite(n) ? n : 0;
    }

    /** Destaque → prioridade → data (ordena no lugar). Usado na vitrine e no admin “como vitrine”. */
    function sortAdsLikePublicVitrineBase(list) {
        if (!list || !list.length) return;
        list.sort(function (a, b) {
            var da = isDestaqueAd(a) ? 1 : 0;
            var db = isDestaqueAd(b) ? 1 : 0;
            if (db !== da) return db - da;
            var pa = prioridadeNumAd(a);
            var pb = prioridadeNumAd(b);
            if (pb !== pa) return pb - pa;
            return (b.timestamp || 0) - (a.timestamp || 0);
        });
    }

    /**
     * Rodadas de até N itens por categoria (ordem entre categorias = CATEGORY_ORDER_INDEX).
     * A lista de entrada deve já estar ordenada por sortAdsLikePublicVitrineBase dentro de cada categoria.
     */
    function interleaveAdsByCategoryRoundRobin(filteredList, perRound) {
        var n = Math.max(1, Math.floor(perRound) || VITRINE_INTERLEAVE_PER_CATEGORY);
        if (!filteredList || filteredList.length === 0) return filteredList ? filteredList.slice() : [];
        var buckets = Object.create(null);
        var catKeys = [];
        filteredList.forEach(function (ad) {
            var c = normalizeCategory(ad);
            if (!buckets[c]) {
                buckets[c] = [];
                catKeys.push(c);
            }
            buckets[c].push(ad);
        });
        catKeys.sort(compareCategoryDisplayOrder);
        var out = [];
        while (true) {
            var took = 0;
            var i;
            for (i = 0; i < catKeys.length; i++) {
                var b = buckets[catKeys[i]];
                var k;
                for (k = 0; k < n && b.length > 0; k++) {
                    out.push(b.shift());
                    took++;
                }
            }
            if (took === 0) break;
        }
        return out;
    }

    /** Modo “Todos” na vitrine: destaques intercalados, depois demais intercalados. */
    function buildVitrineDisplayOrderForTodos(filtered) {
        var featured = [];
        var nonFeatured = [];
        filtered.forEach(function (ad) {
            if (isDestaqueAd(ad)) featured.push(ad);
            else nonFeatured.push(ad);
        });
        return interleaveAdsByCategoryRoundRobin(featured, VITRINE_INTERLEAVE_PER_CATEGORY).concat(
            interleaveAdsByCategoryRoundRobin(nonFeatured, VITRINE_INTERLEAVE_PER_CATEGORY)
        );
    }

    /** Mesma ordem final da vitrine pública com “Todos”: base + intercalação. */
    function orderAdsAsPublicVitrineTodos(list) {
        var copy = list.slice();
        sortAdsLikePublicVitrineBase(copy);
        return buildVitrineDisplayOrderForTodos(copy);
    }

    /** Lê string de preço (BRL ou só dígitos) → centavos ou null. */
    function parseStoredPriceToCentavos(str) {
        if (str == null || String(str).trim() === '') return null;
        var s = String(str).trim().replace(/\s/g, '');
        if (!/\d/.test(s)) return null;
        s = s.replace(/^R\$\s*/i, '');
        var comma = s.lastIndexOf(',');
        if (comma >= 0) {
            var intPart = s.slice(0, comma).replace(/\./g, '').replace(/\D/g, '');
            var decPart = (s.slice(comma + 1).replace(/\D/g, '') + '00').slice(0, 2);
            return parseInt(intPart || '0', 10) * 100 + parseInt(decPart || '0', 10);
        }
        var only = s.replace(/\./g, '').replace(/\D/g, '');
        if (only === '') return null;
        if (/^\d+$/.test(only)) return parseInt(only, 10) * 100;
        return null;
    }

    /** Centavos → "R$ 1.234,56" */
    function formatBRLFromCentavos(centavos) {
        var c = Math.max(0, Math.floor(Number(centavos) || 0));
        if (c > 999999999999) c = 999999999999;
        var r = Math.floor(c / 100);
        var part = c % 100;
        return 'R$ ' + r.toLocaleString('pt-BR') + ',' + String(part).padStart(2, '0');
    }

    /** Desconto em % (0–100) a partir do anúncio; 0 = sem desconto. */
    function discountPercentNum(ad) {
        if (!ad || ad.discountPercent == null || ad.discountPercent === '') return 0;
        var n = parseInt(String(ad.discountPercent).trim(), 10);
        if (!isFinite(n) || n <= 0) return 0;
        return Math.min(100, n);
    }

    /** Preço efetivo em centavos (com desconto sobre ad.price). */
    function effectivePriceCentavos(ad) {
        var base = parseStoredPriceToCentavos(ad && ad.price);
        var d = discountPercentNum(ad);
        if (base == null || base <= 0) return null;
        if (d <= 0) return base;
        return Math.max(0, Math.round(base * (100 - d) / 100));
    }

    /** Texto único do preço “de vitrine” (já com desconto). */
    function formatPriceShort(ad) {
        if (!ad || ad.price == null || String(ad.price).trim() === '') return 'Sob consulta';
        var d = discountPercentNum(ad);
        if (d <= 0) return String(ad.price).trim();
        var ec = effectivePriceCentavos(ad);
        return ec != null ? formatBRLFromCentavos(ec) : String(ad.price).trim();
    }

    /** Linha para SEO / compartilhamento com contexto de desconto. */
    function formatPriceSeoLong(ad) {
        var s = formatPriceShort(ad);
        var d = discountPercentNum(ad);
        if (d <= 0) return s;
        var base = ad.price != null && String(ad.price).trim() !== '' ? String(ad.price).trim() : '';
        return s + ' · era ' + base + ' (−' + d + '%)';
    }

    /**
     * HTML do preço (preço atual + riscado + selo %). esc(s) deve escapar HTML.
     */
    function formatPriceBlockHtml(ad, esc) {
        if (!ad || ad.price == null || String(ad.price).trim() === '') {
            return '<span class="dz-p-sob">Sob consulta</span>';
        }
        var base = String(ad.price).trim();
        var d = discountPercentNum(ad);
        if (d <= 0) return '<span class="dz-p-cur">' + esc(base) + '</span>';
        var ec = effectivePriceCentavos(ad);
        if (ec == null) return '<span class="dz-p-cur">' + esc(base) + '</span>';
        return '<span class="dz-p-cur">' + esc(formatBRLFromCentavos(ec)) + '</span>' +
            ' <span class="dz-p-was">' + esc(base) + '</span>' +
            ' <span class="dz-p-off">−' + esc(String(d)) + '%</span>';
    }

    /** Lê ?cat= ou ?categoria= na URL atual (decode + trim). */
    function readCategoryQueryFromLocation() {
        if (typeof window === 'undefined' || !window.location) return '';
        try {
            var p = new URLSearchParams(window.location.search);
            var raw = p.get('cat');
            if (raw == null || raw === '') raw = p.get('categoria');
            if (raw == null || raw === '') return '';
            try {
                raw = decodeURIComponent(String(raw).replace(/\+/g, ' '));
            } catch (e) { /* manter raw */ }
            return String(raw).trim();
        } catch (e) {
            return '';
        }
    }

    /** Alinha o texto ao nome canônico em CATEGORY_OPTIONS (case-insensitive); senão devolve o texto (legado). */
    function resolveCategoryFilterValue(raw) {
        if (!raw) return '';
        var t = String(raw).trim();
        if (!t) return '';
        var i;
        for (i = 0; i < CATEGORY_OPTIONS.length; i++) {
            if (CATEGORY_OPTIONS[i] === t) return CATEGORY_OPTIONS[i];
        }
        var lower = t.toLowerCase();
        for (i = 0; i < CATEGORY_OPTIONS.length; i++) {
            if (CATEGORY_OPTIONS[i].toLowerCase() === lower) return CATEGORY_OPTIONS[i];
        }
        return t;
    }

    /**
     * Para colar no admin: alinha o texto a CATEGORY_OPTIONS (via resolveCategoryFilterValue).
     * Se não houver correspondência, devolve DEFAULT_CATEGORY e notFound: true.
     */
    function resolveCategoryFromPaste(raw) {
        var t = raw == null ? '' : String(raw).trim();
        if (!t) return { value: DEFAULT_CATEGORY, notFound: false };
        var resolved = resolveCategoryFilterValue(t);
        var i;
        for (i = 0; i < CATEGORY_OPTIONS.length; i++) {
            if (CATEGORY_OPTIONS[i] === resolved) {
                return { value: resolved, notFound: false };
            }
        }
        return { value: DEFAULT_CATEGORY, notFound: true, attempted: t };
    }

    /**
     * Caminho base do site público para links (termina em /), sem "index.html".
     * Ex.: /pasta/index.html → /pasta/ ; /pasta/marcevel.html → /pasta/
     */
    function publicSiteBasePathname() {
        if (typeof window === 'undefined' || !window.location) return '/';
        var path = window.location.pathname || '/';
        var suff = '/index.html';
        if (path.length >= suff.length && path.slice(-suff.length) === suff) {
            path = path.slice(0, -suff.length) + '/';
        } else if (/index\.html$/i.test(path)) {
            path = path.slice(0, -'index.html'.length);
            if (path === '') path = '/';
            else if (!path.endsWith('/')) path += '/';
        } else if (/\/[^/]+\.html$/i.test(path)) {
            path = path.replace(/\/[^/]+\.html$/i, '/');
        }
        if (path === '') path = '/';
        return path;
    }

    /** Atualiza ?cat= na barra de endereço (replaceState); remove se vazio. */
    function syncCategoryQueryToLocation(categoryFilter) {
        if (typeof window === 'undefined' || !window.history || !window.location) return;
        try {
            var u = new URL(window.location.href);
            var c = String(categoryFilter || '').trim();
            if (c) {
                u.searchParams.set('cat', c);
                u.searchParams.delete('categoria');
            } else {
                u.searchParams.delete('cat');
                u.searchParams.delete('categoria');
            }
            window.history.replaceState(null, '', u.toString());
        } catch (e) { /* ignore */ }
    }

    global.DezapegoList = {
        PAGE_SIZE: PAGE_SIZE,
        DEFAULT_CATEGORY: DEFAULT_CATEGORY,
        VITRINE_INTERLEAVE_PER_CATEGORY: VITRINE_INTERLEAVE_PER_CATEGORY,
        CATEGORY_ORDER_INDEX: CATEGORY_ORDER_INDEX,
        CATEGORY_OPTIONS: CATEGORY_OPTIONS,
        categoryDisplaySortKey: categoryDisplaySortKey,
        compareCategoryDisplayOrder: compareCategoryDisplayOrder,
        isDestaqueAd: isDestaqueAd,
        prioridadeNumAd: prioridadeNumAd,
        sortAdsLikePublicVitrineBase: sortAdsLikePublicVitrineBase,
        interleaveAdsByCategoryRoundRobin: interleaveAdsByCategoryRoundRobin,
        buildVitrineDisplayOrderForTodos: buildVitrineDisplayOrderForTodos,
        orderAdsAsPublicVitrineTodos: orderAdsAsPublicVitrineTodos,
        normalizeCategory: normalizeCategory,
        adMatchesQuery: adMatchesQuery,
        uniqueCategoriesFromAds: uniqueCategoriesFromAds,
        parseStoredPriceToCentavos: parseStoredPriceToCentavos,
        formatBRLFromCentavos: formatBRLFromCentavos,
        discountPercentNum: discountPercentNum,
        effectivePriceCentavos: effectivePriceCentavos,
        formatPriceShort: formatPriceShort,
        formatPriceSeoLong: formatPriceSeoLong,
        formatPriceBlockHtml: formatPriceBlockHtml,
        readCategoryQueryFromLocation: readCategoryQueryFromLocation,
        resolveCategoryFilterValue: resolveCategoryFilterValue,
        resolveCategoryFromPaste: resolveCategoryFromPaste,
        syncCategoryQueryToLocation: syncCategoryQueryToLocation,
        publicSiteBasePathname: publicSiteBasePathname
    };
})(typeof window !== 'undefined' ? window : this);
