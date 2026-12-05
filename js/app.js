/**
 * AURIC GEMS — Shared Navigation, Footer, Card Renderer & Photo/Video Lightbox Modal
 */

window.AuricApp = (function () {
  let state = {
    items: [],
    config: window.AURIC_CONFIG || {},
    activeModalItem: null,
    activeMediaIndex: 0,
    showingVideo: false,
  };

  function formatPrice(price) {
    if (price === null || price === undefined || price === '') return 'Price Upon Request';
    const num = Number(price);
    if (Number.isNaN(num)) return String(price);
    const sym = state.config.currencySymbol || '$';
    return sym + num.toLocaleString('en-US');
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getWhatsAppUrl(message) {
    const num = String(state.config.whatsappNumber || '94770000000').replace(/[^\d]/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function isYouTubeOrVimeo(url) {
    if (!url) return false;
    return /youtube\.com|youtu\.be|vimeo\.com/i.test(url);
  }

  function toEmbedUrl(url) {
    if (!url) return '';
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
    const vmMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}?autoplay=1`;
    return url;
  }

  function renderHeader(activePage) {
    const host = document.getElementById('auric-header');
    if (!host) return;
    const soldCount = state.items.filter((i) => i.status === 'sold').length;
    const availCount = state.items.filter((i) => i.status !== 'sold').length;

    const links = [
      { id: 'home', href: 'index.html', label: 'Home' },
      { id: 'gemstones', href: 'gemstones.html', label: 'Gemstones' },
      { id: 'jewelry', href: 'jewelry.html', label: 'Jewelry' },
      { id: 'lapidary', href: 'lapidary.html', label: 'Lapidary' },
      { id: 'sold', href: 'sold.html', label: `Sold Archive`, badge: soldCount },
      { id: 'about', href: 'about.html', label: 'Heritage' },
      { id: 'contact', href: 'contact.html', label: 'Contact' },
    ];

    host.innerHTML = `
      <header class="sticky top-0 z-40 border-b border-gold-400/15 bg-obsidian/90 backdrop-blur-xl">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <a href="index.html" class="group flex items-center gap-3">
            <img src="assets/images/emblem.svg" alt="Auric Gems" class="h-11 w-11 transition-transform duration-300 group-hover:scale-105" />
            <div>
              <div class="font-display text-lg font-medium tracking-[0.2em] text-gold-metallic sm:text-xl">AURIC GEMS</div>
              <div class="font-display text-[9px] tracking-[0.28em] text-gold-300/80">SINCE ${escapeHTML(state.config.since || '2026')}</div>
            </div>
          </a>

          <nav class="hidden items-center gap-6 lg:flex">
            ${links
              .map(
                (l) => `
              <a href="${l.href}" class="nav-link inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] ${
                activePage === l.id ? 'active text-gold-200' : 'text-ivory/80 hover:text-gold-200'
              }">
                <span>${l.label}</span>
                ${
                  l.badge !== undefined
                    ? `<span class="rounded-full border border-gold-400/40 bg-gold-400/10 px-1.5 py-0.5 text-[10px] tabular-nums text-gold-200">${l.badge}</span>`
                    : ''
                }
              </a>
            `
              )
              .join('')}
          </nav>

          <div class="flex items-center gap-3">
            <a href="lapidary.html#commission" class="hidden rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.15em] text-gold-200 transition hover:border-gold-300 hover:bg-gold-400/20 sm:inline-flex">
              Custom Cut (${availCount} Live)
            </a>
            <button id="mobile-menu-btn" type="button" aria-label="Toggle Menu" class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gold-400/25 bg-onyx text-gold-200 lg:hidden">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        <div id="mobile-menu" class="hidden border-t border-gold-400/15 bg-onyx/98 px-6 py-5 lg:hidden">
          <div class="flex flex-col gap-3.5">
            ${links
              .map(
                (l) => `
              <a href="${l.href}" class="flex items-center justify-between border-b border-gold-400/10 pb-2.5 text-xs uppercase tracking-[0.18em] ${
                activePage === l.id ? 'text-gold-200 font-semibold' : 'text-ivory/85'
              }">
                <span>${l.label}</span>
                ${
                  l.badge !== undefined
                    ? `<span class="rounded-full border border-gold-400/40 px-2 py-0.5 text-[10px] text-gold-200">${l.badge}</span>`
                    : ''
                }
              </a>
            `
              )
              .join('')}
            <a href="admin.html" class="pt-1 text-xs uppercase tracking-[0.16em] text-gold-400/80">Vault Manager →</a>
          </div>
        </div>
      </header>
    `;

    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
      btn.addEventListener('click', () => menu.classList.toggle('hidden'));
    }
  }

  function renderFooter() {
    const host = document.getElementById('auric-footer');
    if (!host) return;
    const waGeneral = getWhatsAppUrl('Hello Auric Gems, I would like to inquire about your gemstones / lapidary services.');

    host.innerHTML = `
      <footer class="mt-20 border-t border-gold-400/20 bg-onyx">
        <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <img src="assets/images/emblem.svg" alt="Auric Gems" class="h-12 w-12" />
                <div>
                  <div class="font-display text-lg tracking-[0.2em] text-gold-metallic">AURIC GEMS</div>
                  <div class="font-display text-[10px] tracking-[0.25em] text-gold-300/75">SINCE ${escapeHTML(state.config.since || '2026')}</div>
                </div>
              </div>
              <p class="text-sm leading-relaxed text-ash">
                Fine natural gemstones, bespoke 18K gold jewelry, and precision in-house lapidary craftsmanship. Every piece is individually vetted for brilliance, provenance, and authenticity.
              </p>
            </div>

            <div>
              <h4 class="font-display text-xs uppercase tracking-[0.22em] text-gold-300">Collections</h4>
              <ul class="mt-4 space-y-2.5 text-sm text-ash">
                <li><a href="gemstones.html" class="transition hover:text-gold-200">Available Gemstones</a></li>
                <li><a href="jewelry.html" class="transition hover:text-gold-200">Fine Gold Jewelry</a></li>
                <li><a href="sold.html" class="transition hover:text-gold-200">Sold Archive</a></li>
                <li><a href="lapidary.html" class="transition hover:text-gold-200">Lapidary & Custom Cutting</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display text-xs uppercase tracking-[0.22em] text-gold-300">Atelier & Studio</h4>
              <ul class="mt-4 space-y-2.5 text-sm text-ash">
                <li><a href="about.html" class="transition hover:text-gold-200">Heritage & Certification</a></li>
                <li><a href="contact.html" class="transition hover:text-gold-200">Private Viewing & Contact</a></li>
                <li><a href="lapidary.html#commission" class="transition hover:text-gold-200">Request Lapidary Quote</a></li>
                <li><a href="admin.html" class="inline-flex items-center gap-1.5 text-gold-300/80 transition hover:text-gold-200">Vault Manager (Add / Mark Sold)</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display text-xs uppercase tracking-[0.22em] text-gold-300">Concierge</h4>
              <div class="mt-4 space-y-2.5 text-sm text-ash">
                <p>${escapeHTML(state.config.location || '')}</p>
                <p><a href="tel:${escapeHTML(state.config.phoneDisplay || '')}" class="hover:text-gold-200">${escapeHTML(state.config.phoneDisplay || '')}</a></p>
                <p><a href="mailto:${escapeHTML(state.config.email || '')}" class="hover:text-gold-200">${escapeHTML(state.config.email || '')}</a></p>
                <div class="pt-2">
                  <a href="${waGeneral}" target="_blank" rel="noopener" class="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px]">
                    <span>WhatsApp Concierge</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div class="divider-gold my-10"></div>

          <div class="flex flex-col items-center justify-between gap-4 text-xs text-ash/80 sm:flex-row">
            <p>© ${new Date().getFullYear()} AURIC GEMS · Precision Lapidary & Fine Jewels. All rights reserved.</p>
            <p class="font-display tracking-[0.18em] text-gold-400/70">CRAFTED IN OBSIDIAN & GOLD</p>
          </div>
        </div>
      </footer>
    `;
  }

  function renderItemCard(item) {
    const isSold = item.status === 'sold';
    const primaryImg = (item.photos && item.photos[0]) || 'assets/images/gem-sapphire.jpg';
    const photoCount = (item.photos && item.photos.length) || 0;
    const hasVideo = Boolean(item.video && item.video.trim() !== '');

    return `
      <article data-item-id="${escapeHTML(item.id)}" class="card-luxury group relative flex flex-col overflow-hidden rounded-2xl cursor-pointer" onclick="AuricApp.openModal('${escapeHTML(item.id)}')">
        <div class="relative aspect-square overflow-hidden bg-obsidian">
          <img src="${escapeHTML(primaryImg)}" alt="${escapeHTML(item.title)}" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105 ${isSold ? 'opacity-75 grayscale-[15%]' : ''}" />
          ${isSold ? '<div class="sold-overlay-veil pointer-events-none absolute inset-0"></div>' : ''}

          <!-- Top Badges -->
          <div class="absolute left-3 top-3 flex flex-wrap items-center gap-2">
            ${
              isSold
                ? `<span class="sold-ribbon rounded-full px-3.5 py-1 font-display text-[11px] font-semibold uppercase">SOLD</span>`
                : `<span class="inline-flex items-center gap-1.5 rounded-full border border-gold-400/45 bg-obsidian/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-200 backdrop-blur">
                    <span class="gold-pulse h-1.5 w-1.5 rounded-full bg-gold-300"></span> Available
                   </span>`
            }
          </div>

          <!-- Media Indicators (Photos + Video) -->
          <div class="absolute right-3 top-3 flex items-center gap-1.5">
            ${
              hasVideo
                ? `<span title="Video Reel Included" class="inline-flex items-center gap-1 rounded-full border border-gold-300/60 bg-obsidian/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-gold-200 backdrop-blur">
                    <svg class="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    Video
                   </span>`
                : ''
            }
            ${
              photoCount > 1
                ? `<span class="rounded-full border border-gold-400/30 bg-obsidian/85 px-2 py-1 text-[10px] text-ivory/85 backdrop-blur">${photoCount} Photos</span>`
                : ''
            }
          </div>

          <!-- Bottom Quick Info Bar -->
          <div class="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-obsidian via-obsidian/80 to-transparent px-4 pb-3 pt-8">
            <span class="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-300">${escapeHTML(item.species || item.category)}</span>
            <span class="tabular-nums text-xs font-medium text-ivory/90">${item.carat ? `${escapeHTML(item.carat)} ct` : ''}</span>
          </div>
        </div>

        <div class="flex flex-1 flex-col justify-between p-5">
          <div>
            <div class="flex items-start justify-between gap-3">
              <h3 class="font-display text-base font-medium tracking-wide text-ivory transition group-hover:text-gold-200">${escapeHTML(item.title)}</h3>
            </div>
            <p class="mt-1 text-xs text-ash">${escapeHTML(item.subtitle || '')}</p>

            <div class="mt-4 grid grid-cols-2 gap-2 border-t border-gold-400/12 pt-3 text-[11px] text-ash">
              <div><span class="text-gold-400/75">Origin:</span> ${escapeHTML(item.origin || '—')}</div>
              <div class="truncate"><span class="text-gold-400/75">Cert:</span> ${escapeHTML(item.certification || 'In-House')}</div>
            </div>
          </div>

          <div class="mt-5 flex items-center justify-between border-t border-gold-400/12 pt-4">
            ${
              isSold
                ? `<div>
                     <div class="text-[10px] uppercase tracking-[0.18em] text-gold-400/80">Archived Sale</div>
                     <div class="text-xs font-medium text-ivory/85">${escapeHTML(item.soldDate || 'Placed with Collector')}</div>
                   </div>
                   <span class="rounded-full border border-gold-400/35 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-200 transition group-hover:bg-gold-400/15">
                     View Archive
                   </span>`
                : `<div>
                     <div class="text-[10px] uppercase tracking-[0.16em] text-ash">Investment</div>
                     <div class="tabular-nums font-display text-base font-semibold text-gold-200">${formatPrice(item.price)}</div>
                   </div>
                   <span class="rounded-full border border-gold-400/40 bg-gold-400/10 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-200 transition group-hover:bg-gold-400 group-hover:text-obsidian">
                     Inspect Media
                   </span>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function ensureModalRoot() {
    if (document.getElementById('auric-detail-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'auric-detail-modal';
    modal.className = 'modal-backdrop fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-6 overflow-y-auto';
    modal.innerHTML = `
      <div id="auric-modal-panel" class="relative my-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-gold-400/30 bg-onyx shadow-gold-lg">
        <button id="auric-modal-close" type="button" aria-label="Close modal" class="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/35 bg-obsidian/90 text-gold-200 transition hover:bg-gold-400 hover:text-obsidian">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
        <div id="auric-modal-body" class="grid lg:grid-cols-12"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.getElementById('auric-modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
  }

  function openModal(itemId) {
    ensureModalRoot();
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;

    state.activeModalItem = item;
    state.activeMediaIndex = 0;
    state.showingVideo = false;
    renderModalContent();

    const modal = document.getElementById('auric-detail-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('auric-detail-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    const body = document.getElementById('auric-modal-body');
    if (body) body.innerHTML = '';
  }

  function renderModalContent() {
    const item = state.activeModalItem;
    const body = document.getElementById('auric-modal-body');
    if (!item || !body) return;

    const photos = item.photos && item.photos.length ? item.photos : ['assets/images/gem-sapphire.jpg'];
    const hasVideo = Boolean(item.video && item.video.trim() !== '');
    const isSold = item.status === 'sold';
    const currentPhoto = photos[state.activeMediaIndex] || photos[0];

    let stageHTML = '';
    if (state.showingVideo && hasVideo) {
      if (isYouTubeOrVimeo(item.video)) {
        stageHTML = `<iframe src="${escapeHTML(toEmbedUrl(item.video))}" class="h-full w-full" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      } else {
        stageHTML = `<video src="${escapeHTML(item.video)}" controls autoplay loop playsinline class="h-full w-full object-contain bg-black"></video>`;
      }
    } else if (state.showingVideo && !hasVideo) {
      // Interactive Light & Loupe Motion Studio Fallback when video is not attached yet
      stageHTML = `
        <div class="relative flex h-full w-full items-center justify-center overflow-hidden bg-obsidian">
          <img src="${escapeHTML(currentPhoto)}" alt="${escapeHTML(item.title)}" class="h-full w-full object-cover animate-[pulse_4s_ease-in-out_infinite] scale-110 transition-transform duration-1000" />
          <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(242,215,126,0.22),transparent_55%)]"></div>
          <div class="absolute bottom-4 left-4 right-4 rounded-xl border border-gold-400/30 bg-obsidian/85 p-3 text-center backdrop-blur">
            <p class="text-[11px] text-gold-200">Macro Video Clip Pending Upload</p>
            <p class="mt-0.5 text-[10px] text-ash">Request a live daylight/studio WhatsApp video of <span class="text-ivory">${escapeHTML(item.id)}</span> or attach an .mp4 in Vault Manager.</p>
          </div>
        </div>
      `;
    } else {
      stageHTML = `<img src="${escapeHTML(currentPhoto)}" alt="${escapeHTML(item.title)}" class="h-full w-full object-cover" />`;
    }

    const waText = isSold
      ? `Hello Auric Gems, I saw the SOLD piece "${item.title}" (${item.id}) in your Sold Archive and would like to commission a similar stone or jewelry piece.`
      : `Hello Auric Gems, I am interested in "${item.title}" (${item.id}, ${item.carat || ''} ct). Could you share availability, lab certification, and a live video?`;

    body.innerHTML = `
      <div class="flex flex-col bg-obsidian lg:col-span-6">
        <div class="relative aspect-square w-full overflow-hidden bg-black">
          ${stageHTML}
          ${
            isSold
              ? `<div class="sold-ribbon absolute left-4 top-4 rounded-full px-4 py-1.5 font-display text-xs font-semibold uppercase">SOLD</div>`
              : ''
          }
        </div>

        <!-- Thumbnails + Video Toggle Strip -->
        <div class="flex items-center gap-2.5 overflow-x-auto border-t border-gold-400/15 bg-onyx/90 p-3.5">
          ${photos
            .map(
              (src, idx) => `
            <button type="button" onclick="AuricApp.selectPhoto(${idx})" class="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border transition ${
              !state.showingVideo && state.activeMediaIndex === idx
                ? 'border-gold-300 ring-2 ring-gold-400/30'
                : 'border-gold-400/20 opacity-65 hover:opacity-100'
            }">
              <img src="${escapeHTML(src)}" alt="Photo ${idx + 1}" class="h-full w-full object-cover" />
            </button>
          `
            )
            .join('')}

          <button type="button" onclick="AuricApp.selectVideo()" class="inline-flex h-14 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium uppercase tracking-wider transition ${
            state.showingVideo
              ? 'border-gold-300 bg-gold-400/20 text-gold-200'
              : 'border-gold-400/25 bg-obsidian text-ash hover:border-gold-300 hover:text-gold-200'
          }">
            <svg class="h-4 w-4 text-gold-300" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <span>${hasVideo ? 'Play Video' : 'Video View'}</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
        <div>
          <div class="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.2em]">
            <span class="text-gold-300">${escapeHTML(item.id)}</span>
            <span class="text-gold-400/40">•</span>
            <span class="text-ash">${escapeHTML(item.category === 'jewelry' ? 'Fine Jewelry' : 'Loose Gemstone')}</span>
            ${
              isSold
                ? `<span class="rounded-full border border-gold-400/50 bg-gold-400/10 px-2.5 py-0.5 text-[10px] text-gold-200">SOLD ARCHIVE</span>`
                : `<span class="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] text-emerald-300">IN VAULT</span>`
            }
          </div>

          <h2 class="mt-3 font-display text-2xl font-medium tracking-wide text-ivory sm:text-3xl">${escapeHTML(item.title)}</h2>
          <p class="mt-1 font-editorial text-lg italic text-gold-200/90">${escapeHTML(item.subtitle || '')}</p>

          <div class="mt-5 flex items-baseline gap-4 border-y border-gold-400/15 py-4">
            ${
              isSold
                ? `<div>
                     <div class="text-[11px] uppercase tracking-[0.18em] text-gold-400/80">Status</div>
                     <div class="font-display text-xl text-gold-200">SOLD — ${escapeHTML(item.soldDate || 'Archived')}</div>
                     ${item.soldTo ? `<div class="mt-0.5 text-xs text-ash">${escapeHTML(item.soldTo)}</div>` : ''}
                   </div>`
                : `<div>
                     <div class="text-[11px] uppercase tracking-[0.18em] text-ash">Acquisition Price</div>
                     <div class="tabular-nums font-display text-2xl font-semibold text-gold-metallic">${formatPrice(item.price)}</div>
                   </div>`
            }
          </div>

          <p class="mt-5 text-sm leading-relaxed text-ash">${escapeHTML(item.description || '')}</p>

          <div class="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-gold-400/15 bg-obsidian/70 p-4 text-xs">
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Weight</span>
              <span class="tabular-nums font-medium text-ivory">${item.carat ? `${escapeHTML(item.carat)} Carats` : '—'}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Dimensions</span>
              <span class="tabular-nums font-medium text-ivory">${escapeHTML(item.dimensions || '—')}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Cut / Style</span>
              <span class="font-medium text-ivory">${escapeHTML(item.cut || '—')}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Origin</span>
              <span class="font-medium text-ivory">${escapeHTML(item.origin || '—')}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Treatment / Metal</span>
              <span class="font-medium text-ivory">${escapeHTML(item.metal || item.treatment || '—')}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-gold-400/75">Certification</span>
              <span class="font-medium text-ivory">${escapeHTML(item.certification || '—')}</span>
            </div>
          </div>
        </div>

        <div class="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href="${getWhatsAppUrl(waText)}" target="_blank" rel="noopener" class="btn-gold flex-1 rounded-full px-6 py-3.5 text-center text-xs">
            ${isSold ? 'Commission Similar Piece' : 'Inquire / Reserve via WhatsApp'}
          </a>
          <a href="contact.html?ref=${encodeURIComponent(item.id)}" class="btn-gold-outline rounded-full px-6 py-3.5 text-center text-xs">
            Private Inquiry Form
          </a>
        </div>
      </div>
    `;
  }

  function selectPhoto(idx) {
    state.activeMediaIndex = idx;
    state.showingVideo = false;
    renderModalContent();
  }

  function selectVideo() {
    state.showingVideo = true;
    renderModalContent();
  }

  async function init(activePage, onReady) {
    state.config = await window.AuricStorage.getConfig();
    state.items = await window.AuricStorage.getItems();
    renderHeader(activePage);
    renderFooter();
    if (typeof onReady === 'function') {
      onReady({ items: state.items, config: state.config });
    }
  }

  return {
    init,
    renderItemCard,
    openModal,
    closeModal,
    selectPhoto,
    selectVideo,
    formatPrice,
    escapeHTML,
    getWhatsAppUrl,
  };
})();
