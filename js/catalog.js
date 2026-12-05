/**
 * AURIC GEMS — Catalog Filtering, Sorting & Live Search Controller
 * Powers gemstones.html, jewelry.html, and sold.html
 */

window.AuricCatalog = (function () {
  function mount(opts) {
    const {
      items = [],
      category = 'all',
      statusFilter = 'available',
      filterByCategoryInsteadOfSpecies = false,
      gridId,
      filtersId,
      searchId,
      sortId,
      videoOnlyId,
      countId,
    } = opts;

    const baseItems = items.filter((item) => {
      const matchesStatus = statusFilter === 'all' ? true : (item.status || 'available') === statusFilter;
      const matchesCat = category === 'all' ? true : item.category === category;
      return matchesStatus && matchesCat;
    });

    let activeChip = 'all';
    let searchQuery = '';
    let sortBy = 'featured';
    let videoOnly = false;

    const gridEl = document.getElementById(gridId);
    const filtersEl = document.getElementById(filtersId);
    const searchEl = document.getElementById(searchId);
    const sortEl = document.getElementById(sortId);
    const videoEl = document.getElementById(videoOnlyId);
    const countEl = document.getElementById(countId);

    function buildChips() {
      if (!filtersEl) return;
      let chips = [];
      if (filterByCategoryInsteadOfSpecies) {
        chips = [
          { key: 'all', label: 'All Sold' },
          { key: 'gemstone', label: 'Sold Gemstones' },
          { key: 'jewelry', label: 'Sold Jewelry' },
        ];
      } else {
        const distinct = Array.from(new Set(baseItems.map((i) => i.species).filter(Boolean)));
        chips = [{ key: 'all', label: 'All' }, ...distinct.map((s) => ({ key: s, label: s }))];
      }

      filtersEl.innerHTML = chips
        .map(
          (c) => `
          <button type="button" data-chip="${AuricApp.escapeHTML(c.key)}" class="rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.14em] transition ${
            activeChip === c.key
              ? 'border-gold-300 bg-gold-400/20 text-gold-200 font-medium'
              : 'border-gold-400/20 bg-obsidian text-ash hover:border-gold-400/50 hover:text-ivory'
          }">
            ${AuricApp.escapeHTML(c.label)}
          </button>
        `
        )
        .join('');

      filtersEl.querySelectorAll('[data-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeChip = btn.getAttribute('data-chip');
          buildChips();
          render();
        });
      });
    }

    function render() {
      let list = baseItems.filter((item) => {
        if (activeChip !== 'all') {
          if (filterByCategoryInsteadOfSpecies) {
            if (item.category !== activeChip) return false;
          } else if (item.species !== activeChip) {
            return false;
          }
        }
        if (videoOnly && !(item.video && item.video.trim() !== '')) {
          return false;
        }
        if (searchQuery) {
          const hay = [
            item.id,
            item.title,
            item.subtitle,
            item.species,
            item.origin,
            item.cut,
            item.certification,
            item.metal,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(searchQuery)) return false;
        }
        return true;
      });

      list = [...list].sort((a, b) => {
        if (sortBy === 'carat-desc') return (Number(b.carat) || 0) - (Number(a.carat) || 0);
        if (sortBy === 'price-asc') return (Number(a.price) || 9e9) - (Number(b.price) || 9e9);
        if (sortBy === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });

      if (countEl) {
        const label = statusFilter === 'sold' ? 'Archived' : 'Available';
        countEl.textContent = `${list.length} ${list.length === 1 ? 'Piece' : 'Pieces'} ${label}`;
      }

      if (!gridEl) return;
      if (list.length === 0) {
        gridEl.innerHTML = `
          <div class="col-span-full rounded-3xl border border-gold-400/20 bg-onyx/70 p-12 text-center">
            <img src="assets/images/emblem.svg" alt="" class="mx-auto h-12 w-12 opacity-60" />
            <h3 class="mt-4 font-display text-xl text-ivory">No Matching Pieces Found</h3>
            <p class="mt-2 text-sm text-ash">Try clearing your filters, or reach out to our team for bespoke sourcing and custom cutting.</p>
            <a href="contact.html" class="btn-gold-outline mt-6 inline-flex rounded-full px-6 py-2.5 text-xs">Contact Concierge</a>
          </div>
        `;
        return;
      }

      gridEl.innerHTML = list.map(AuricApp.renderItemCard).join('');
    }

    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        render();
      });
    }
    if (sortEl) {
      sortEl.addEventListener('change', (e) => {
        sortBy = e.target.value;
        render();
      });
    }
    if (videoEl) {
      videoEl.addEventListener('change', (e) => {
        videoOnly = e.target.checked;
        render();
      });
    }

    buildChips();
    render();
  }

  return { mount };
})();
