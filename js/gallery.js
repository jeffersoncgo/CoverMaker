// Gallery UI: loads gallery.json and renders a gallery window.

async function fetchGalleryItems() {
  try {
    const res = await fetch('gallery/gallery.json');
    if (!res.ok) throw new Error('Failed to load gallery.json');
    return await res.json();
  } catch (err) {
    console.error('Error fetching gallery:', err);
    return [];
  }
}

// Keep gallery items in memory for search / filtering
let _galleryItemsCache = [];
let _galleryQuery = '';
let _galleryTypeFilter = 'all';

// Known types first, anything else alphabetically after them
const GALLERY_TYPE_ORDER = ['cover', 'poster'];

function galleryTypeOf(item) {
  return (item.type || 'other').toLowerCase();
}

function galleryTypeLabel(type) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function sortGalleryTypes(types) {
  const rank = t => {
    const i = GALLERY_TYPE_ORDER.indexOf(t);
    return i === -1 ? GALLERY_TYPE_ORDER.length : i;
  };
  return [...types].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function debounce(fn, wait) {
  let timer = null;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

function makeGalleryCard(item) {
  const el = document.createElement('div');
  el.className = `gallery-card gallery-card--${galleryTypeOf(item)}`;
  el.dataset.itemId = item.id || '';
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `${item.title || 'Gallery item'}${item.author ? ` by ${item.author}` : ''}`);

  const thumb = document.createElement('div');
  thumb.className = 'gallery-card-thumb';

  const img = document.createElement('img');
  img.className = 'preview';
  img.src = item.thumb || item.image || '';
  img.loading = 'lazy';
  img.alt = '';
  thumb.appendChild(img);

  const meta = document.createElement('div');
  meta.className = 'gallery-card-meta';

  const title = document.createElement('span');
  title.className = 'gallery-card-title';
  title.textContent = item.title || '';
  title.title = item.title || '';
  meta.appendChild(title);

  if (item.author) {
    const author = document.createElement('span');
    author.className = 'gallery-card-author';
    author.textContent = `by ${item.author}`;
    meta.appendChild(author);
  }

  el.appendChild(thumb);
  el.appendChild(meta);

  // Open modal on click / keyboard and handle selection
  const open = () => {
    document.querySelectorAll('.gallery-card.selected').forEach(card => card.classList.remove('selected'));
    el.classList.add('selected');
    openGalleryModal(item);
  };
  el.addEventListener('click', open);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });

  return el;
}

function openGalleryModal(item) {
  const modal = document.getElementById('galleryModal');
  if (!modal) return;
  modal.style.zIndex = Date.now(); // bring to front
  
  // Populate modal content
  const modalImg = modal.querySelector('.gallery-modal-image');
  const modalTitle = modal.querySelector('.gallery-modal-title');
  const modalDesc = modal.querySelector('.gallery-modal-description');
  const modalAuthor = modal.querySelector('.gallery-modal-author span');
  const modalAuthorLink = modal.querySelector('.gallery-modal-author a');
  const setupBtn = modal.querySelector('.gallery-modal-setup-btn');
  const projectBtn = modal.querySelector('.gallery-modal-project-btn');
  
  const modalType = modal.querySelector('.gallery-modal-type');
  if (modalType) modalType.textContent = galleryTypeLabel(galleryTypeOf(item));

  if (modalImg) {
    modalImg.src = item.image || '';
    modalImg.alt = item.title || '';
    modalImg.title = 'Click to open full image';
    modalImg.onclick = () => {
      if (item.image) window.open(item.image, '_blank');
    };
  }
  if (modalTitle) modalTitle.textContent = item.title || '';
  if (modalDesc) modalDesc.textContent = item.shortDescription || '';
  if (modalAuthor) modalAuthor.textContent = item.author || '';
  
  if (modalAuthorLink) {
    if (item.page) {
      modalAuthorLink.href = item.page;
      modalAuthorLink.style.display = 'inline-flex';
    } else {
      modalAuthorLink.style.display = 'none';
    }
  }
  
  // Setup button
  if (setupBtn) {
    setupBtn.onclick = async () => {
      try {
        setupBtn.disabled = true;
        closeGalleryModal();
        hideWindow('galleryBox');
        await useSetup(item.setup || item.project);
      } finally {
        setupBtn.disabled = false;
      }
    };
    setupBtn.disabled = !item.setup && !item.project;
  }
  
  // Project button
  if (projectBtn) {
    projectBtn.onclick = async () => {
      try {
        projectBtn.disabled = true;
        closeGalleryModal();
        hideWindow('galleryBox');
        await useFullProject(item.project);
      } finally {
        projectBtn.disabled = false;
      }
    };
    projectBtn.disabled = !item.project;
  }
  
  modal.style.display = 'flex';
}

function closeGalleryModal() {
  const modal = document.getElementById('galleryModal');
  if (modal) modal.style.display = 'none';
}

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('galleryModal');
    if (modal && modal.style.display !== 'none') {
      closeGalleryModal();
    }
  }
});

async function useFullProject(url) {
  if (!url) return toastMessage('No project URL specified', { position: 'bottomCenter', type: 'warning' });
  const loadingToast = toastMessage('Importing project...', { position: 'bottomCenter', type: 'loading', duration: 0 });
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Failed to fetch project zip');
    const blob = await resp.blob();
    const fileName = url.split('/').pop() || 'project.zip';
    const file = new File([blob], fileName, { type: blob.type || 'application/zip' });
    if (typeof importProjectFromZip === 'function') {
      hideWindow('galleryBox');
      await importProjectFromZip(file);
      // Close gallery window
      // Close loading toast and show success msg
      if (typeof closeToast === 'function') closeToast(loadingToast);
      toastMessage('Project imported successfully!', { position: 'bottomCenter', type: 'success' });
    } else {
      throw new Error('importProjectFromZip isn\'t available');
    }
  } catch (err) {
    console.error(err);
    if (typeof closeToast === 'function') closeToast(loadingToast);
    toastMessage('Failed to import project: ' + err.message, { position: 'bottomCenter', type: 'danger' });
  }
}

async function useSetup(url) {
  if (!url) return toastMessage('No setup URL specified', { position: 'bottomCenter', type: 'warning' });
  const loadingToast = toastMessage('Importing setup...', { position: 'bottomCenter', type: 'loading', duration: 0 });
  try {
    // If the url is a zip, try to extract project.json
    if (url.endsWith('.zip')) {
      if (typeof JSZip !== 'undefined') {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error('Failed to fetch zip');
        const blob = await resp.blob();
        const zip = new JSZip();
        const contents = await zip.loadAsync(blob);
        const projectFile = contents.file('project.json');
        if (projectFile) {
          const jsonText = await projectFile.async('string');
          const file = new File([jsonText], 'project.json', { type: 'application/json' });
          if (typeof importProjectFromJson === 'function') {
            hideWindow('galleryBox');
            await importProjectFromJson(file);
            if (typeof closeToast === 'function') closeToast(loadingToast);
            toastMessage('Setup imported successfully!', { position: 'bottomCenter', type: 'success' });
            return;
          }
        } else {
          // fallback: import the full project
          if (typeof closeToast === 'function') closeToast(loadingToast);
          await useFullProject(url);
          return;
        }
      } else {
        // no JSZip available, import full zip
        if (typeof closeToast === 'function') closeToast(loadingToast);
        await useFullProject(url);
        return;
      }
    }

    // If the url ends with .json or anything else, try fetching as JSON and import
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch setup JSON');
    const text = await res.text();
    const file = new File([text], 'project.json', { type: 'application/json' });
    if (typeof importProjectFromJson === 'function') {
      hideWindow('galleryBox');
      await importProjectFromJson(file, true); // true = setup only, ignore assets
      if (typeof closeToast === 'function') closeToast(loadingToast);
      toastMessage('Setup imported successfully!', { position: 'bottomCenter', type: 'success' });
      return;
    }

    throw new Error('importProjectFromJson is not available');
  } catch (err) {
    console.error(err);
    if (typeof closeToast === 'function') closeToast(loadingToast);
    toastMessage('Failed to import setup: ' + err.message, { position: 'bottomCenter', type: 'danger' });
  }
}

function renderGalleryItems(items, containerId) {
  const list = document.getElementById(containerId);
  if (!list) return;
  list.innerHTML = '';
  items.forEach(item => list.appendChild(makeGalleryCard(item)));
}

async function renderGallery() {
  const items = await fetchGalleryItems();
  _galleryItemsCache = items; // cache for search
  renderGalleryFilters(items);
  applyGalleryFilters();
}

function renderGalleryFilters(items) {
  const container = document.getElementById('galleryFilters');
  if (!container) return;
  container.innerHTML = '';

  const counts = {};
  items.forEach(item => {
    const type = galleryTypeOf(item);
    counts[type] = (counts[type] || 0) + 1;
  });

  const options = [{ type: 'all', label: 'All', count: items.length }]
    .concat(sortGalleryTypes(Object.keys(counts)).map(type => ({ type, label: galleryTypeLabel(type), count: counts[type] })));

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-filter';
    btn.dataset.type = opt.type;
    btn.setAttribute('aria-pressed', String(opt.type === _galleryTypeFilter));
    btn.append(`${opt.label} `);
    const count = document.createElement('span');
    count.className = 'gallery-filter-count';
    count.textContent = opt.count;
    btn.appendChild(count);
    btn.addEventListener('click', () => {
      _galleryTypeFilter = opt.type;
      container.querySelectorAll('.gallery-filter').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      applyGalleryFilters();
    });
    container.appendChild(btn);
  });
}

function applyGalleryFilters() {
  const q = _galleryQuery;
  const filtered = (_galleryItemsCache || []).filter(item => {
    if (_galleryTypeFilter !== 'all' && galleryTypeOf(item) !== _galleryTypeFilter) return false;
    if (!q) return true;
    const title = (item.title || '').toLowerCase();
    const author = (item.author || '').toLowerCase();
    const desc = (item.shortDescription || '').toLowerCase();
    return title.includes(q) || author.includes(q) || desc.includes(q);
  });
  renderGroupedGallery(filtered);
}

function renderGroupedGallery(items) {
  const container = document.getElementById('galleryGroupsContainer');
  if (!container) return;

  // Clear existing groups (except no-results div)
  const noResults = document.getElementById('galleryNoResults');
  container.innerHTML = '';
  if (noResults) container.appendChild(noResults);

  if (!items || items.length === 0) {
    if (noResults) noResults.style.display = 'block';
    return;
  } else {
    if (noResults) noResults.style.display = 'none';
  }

  // Group items by type
  const groups = {};
  items.forEach(item => {
    const type = galleryTypeOf(item);
    if (!groups[type]) groups[type] = [];
    groups[type].push(item);
  });

  // Create DOM for each group
  sortGalleryTypes(Object.keys(groups)).forEach(type => {
    const groupItems = groups[type];
    const groupId = `galleryGroup-${type.replace(/\s+/g, '-')}`;

    const section = document.createElement('section');
    section.className = 'gallery-group';

    const header = document.createElement('h3');
    header.className = 'gallery-group-header';
    header.append(`${galleryTypeLabel(type)}s `);
    const count = document.createElement('span');
    count.className = 'gallery-group-count';
    count.textContent = groupItems.length;
    header.appendChild(count);

    const grid = document.createElement('div');
    grid.className = `gallery-grid gallery-grid--${type}`;
    grid.id = `${groupId}-list`;

    section.appendChild(header);
    section.appendChild(grid);
    container.insertBefore(section, noResults);

    // Render items
    renderGalleryItems(groupItems, `${groupId}-list`);
  });
}

// Wait until app.js has loaded (import functions may be defined there).
window.addEventListener('load', () => {
  renderGallery();
  // If the first load failed (offline, flaky network), retry when the gallery is opened
  document.getElementById('openGalleryBtn')?.addEventListener('click', () => {
    if (!_galleryItemsCache.length) renderGallery();
  });
  // Wire search input
  const searchInput = document.getElementById('gallerySearch');
  const clearBtn = document.getElementById('gallerySearchClear');
  if (searchInput) {
    const doSearch = debounce((e) => {
      _galleryQuery = (e.target?.value || '').trim().toLowerCase();
      applyGalleryFilters();
    }, 200);
    searchInput.addEventListener('input', doSearch);
  }
  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
      searchInput.focus();
    });
  }
});
