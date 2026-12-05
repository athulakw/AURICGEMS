/**
 * AURIC GEMS — Owner Vault Manager Controller (admin.html)
 * Add items with real Photos & Videos, toggle SOLD status, and export data.js
 */

(function () {
  let items = [];
  let config = {};
  let adminFilter = 'all';

  function showToast(msg) {
    const el = document.getElementById('admin-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 4500);
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  function renderList() {
    const container = document.getElementById('admin-items-list');
    const countEl = document.getElementById('admin-count');
    if (!container) return;

    const filtered = items.filter((item) => {
      if (adminFilter === 'all') return true;
      return (item.status || 'available') === adminFilter;
    });

    if (countEl) countEl.textContent = filtered.length;

    if (filtered.length === 0) {
      container.innerHTML = `<div class="rounded-2xl border border-gold-400/20 bg-onyx p-8 text-center text-sm text-ash">No items in this view.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((item) => {
        const isSold = item.status === 'sold';
        const thumb = (item.photos && item.photos[0]) || 'assets/images/gem-sapphire.jpg';
        const hasVid = Boolean(item.video && item.video.trim());
        return `
          <div class="flex flex-col gap-4 rounded-2xl border ${
            isSold ? 'border-gold-400/35 bg-onyx/60' : 'border-gold-400/20 bg-onyx'
          } p-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-center gap-4">
              <img src="${AuricApp.escapeHTML(thumb)}" alt="" class="h-20 w-20 shrink-0 rounded-xl border border-gold-400/25 object-cover ${isSold ? 'opacity-70' : ''}" />
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[10px] uppercase tracking-widest text-gold-300">${AuricApp.escapeHTML(item.id)}</span>
                  <span class="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    isSold
                      ? 'border border-gold-400/60 bg-gold-400/15 text-gold-200'
                      : 'border border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                  }">${isSold ? 'SOLD' : 'AVAILABLE'}</span>
                  ${hasVid ? '<span class="rounded-full border border-gold-400/30 px-2 py-0.5 text-[10px] text-gold-200">Video</span>' : ''}
                </div>
                <h3 class="mt-1 font-display text-base text-ivory">${AuricApp.escapeHTML(item.title)}</h3>
                <p class="text-xs text-ash">
                  ${AuricApp.escapeHTML(item.species)} · ${item.carat ? `${AuricApp.escapeHTML(item.carat)} ct` : '—'} · ${AuricApp.formatPrice(item.price)}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="AuricAdmin.toggleSold('${AuricApp.escapeHTML(item.id)}')" class="${
                isSold ? 'btn-gold-outline' : 'btn-gold'
              } rounded-full px-4 py-2 text-[11px]">
                ${isSold ? 'Restore Available' : 'Mark as SOLD'}
              </button>
              <button type="button" onclick="AuricApp.openModal('${AuricApp.escapeHTML(item.id)}')" class="rounded-full border border-gold-400/25 px-3.5 py-2 text-[11px] text-ivory hover:border-gold-300">
                Preview
              </button>
              <button type="button" onclick="AuricAdmin.deleteItem('${AuricApp.escapeHTML(item.id)}')" class="rounded-full border border-red-500/30 px-3.5 py-2 text-[11px] text-red-300 hover:bg-red-500/15">
                Delete
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  window.AuricAdmin = {
    async toggleSold(id) {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return;
      const item = items[idx];
      if (item.status === 'sold') {
        item.status = 'available';
        delete item.soldDate;
        showToast(`"${item.title}" restored to Available inventory.`);
      } else {
        item.status = 'sold';
        const now = new Date();
        item.soldDate = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        showToast(`"${item.title}" marked as SOLD and moved to the Sold Archive.`);
      }
      await window.AuricStorage.saveItems(items);
      await AuricApp.init('admin');
      renderList();
    },

    async deleteItem(id) {
      const target = items.find((i) => i.id === id);
      if (!target) return;
      items = items.filter((i) => i.id !== id);
      await window.AuricStorage.saveItems(items);
      await AuricApp.init('admin');
      renderList();
      showToast(`Removed "${target.title}".`);
    },
  };

  AuricApp.init('admin', (data) => {
    items = data.items;
    config = data.config;

    document.getElementById('cfg-wa').value = config.whatsappNumber || '';
    document.getElementById('cfg-phone').value = config.phoneDisplay || '';
    document.getElementById('cfg-email').value = config.email || '';

    renderList();

    // Filter tabs
    document.querySelectorAll('[data-admin-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminFilter = btn.getAttribute('data-admin-filter');
        document.querySelectorAll('[data-admin-filter]').forEach((b) => {
          b.className =
            b.getAttribute('data-admin-filter') === adminFilter
              ? 'admin-tab rounded-full border border-gold-300 bg-gold-400/20 px-4 py-1.5 text-xs text-gold-200'
              : 'admin-tab rounded-full border border-gold-400/25 px-4 py-1.5 text-xs text-ash';
        });
        renderList();
      });
    });

    // Add item form
    document.getElementById('add-item-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const category = document.getElementById('f-category').value;
      const status = document.getElementById('f-status').value;
      const title = document.getElementById('f-title').value.trim();
      const subtitle = document.getElementById('f-subtitle').value.trim();
      const species = document.getElementById('f-species').value.trim();
      const caratVal = document.getElementById('f-carat').value.trim();
      const dimensions = document.getElementById('f-dimensions').value.trim();
      const priceVal = document.getElementById('f-price').value.trim();
      const cut = document.getElementById('f-cut').value.trim();
      const origin = document.getElementById('f-origin').value.trim();
      const treatment = document.getElementById('f-treatment').value.trim();
      const certification = document.getElementById('f-cert').value.trim();
      const description = document.getElementById('f-desc').value.trim();

      const photoFiles = Array.from(document.getElementById('f-photo-files').files || []);
      const photoPathsRaw = document.getElementById('f-photo-paths').value.trim();
      const videoFile = document.getElementById('f-video-file').files[0];
      const videoPath = document.getElementById('f-video-path').value.trim();

      let photos = [];
      for (const pf of photoFiles) {
        photos.push(await readFileAsDataURL(pf));
      }
      if (photoPathsRaw) {
        photoPathsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((p) => photos.push(p));
      }
      if (photos.length === 0) {
        photos = [category === 'jewelry' ? 'assets/images/jewelry-ring.jpg' : 'assets/images/gem-sapphire.jpg'];
      }

      let video = videoPath;
      if (videoFile) {
        video = await readFileAsDataURL(videoFile);
      }

      const prefix = status === 'sold' ? 'AG-SLD' : category === 'jewelry' ? 'AG-JWL' : 'AG-GEM';
      const newId = `${prefix}-${String(Date.now()).slice(-4)}`;

      const newItem = {
        id: newId,
        category,
        status,
        featured: true,
        title,
        subtitle,
        species,
        carat: caratVal ? Number(caratVal) : null,
        dimensions,
        cut,
        origin,
        treatment,
        metal: category === 'jewelry' ? treatment : undefined,
        certification,
        price: priceVal ? Number(priceVal) : null,
        soldDate: status === 'sold' ? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : undefined,
        description,
        photos,
        video,
      };

      items.unshift(newItem);
      await window.AuricStorage.saveItems(items);
      await AuricApp.init('admin');
      renderList();
      e.target.reset();
      showToast(`Added "${title}" (${newId}) to the vault!`);
    });

    // Save config
    document.getElementById('config-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      config.whatsappNumber = document.getElementById('cfg-wa').value.trim();
      config.phoneDisplay = document.getElementById('cfg-phone').value.trim();
      config.email = document.getElementById('cfg-email').value.trim();
      await window.AuricStorage.saveConfig(config);
      await AuricApp.init('admin');
      showToast('Contact settings saved across all pages.');
    });

    // Export data.js
    document.getElementById('export-data-btn').addEventListener('click', () => {
      const content = window.AuricStorage.exportDataJS(items, config);
      const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'data.js';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded data.js — replace js/data.js in your website folder to publish these updates!');
    });

    // Reset defaults
    document.getElementById('reset-data-btn').addEventListener('click', async () => {
      items = await window.AuricStorage.resetItems();
      await AuricApp.init('admin');
      renderList();
      showToast('Vault restored to default showcase catalog.');
    });
  });
})();
