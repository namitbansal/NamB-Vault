import { getItemType, listItemTypes } from '../items/registry.js';
import { copyText } from '../services/clipboard.js';
import {
  collectionStats,
  favoriteItems,
  filterItems,
  recentItems,
} from '../services/searchService.js';
import {
  deleteItem,
  getVault,
  listCollections,
  listItems,
  lockVault,
  upsertCollection,
  upsertItem,
} from '../services/vaultService.js';
import { getSyncState, onSyncState, scheduleAutoSync } from '../sync/syncService.js';
import { loadSettings } from '../storage/settingsStore.js';
import { COPY } from '../ui/copy.js';
import { icon } from '../ui/icons.js';
import { toast } from '../ui/toast.js';
import { openGeneratorModal } from './generator.js';
import { openItemEditor } from './itemEditor.js';
import { openSettingsModal } from './settings.js';

/**
 * Main unlocked application shell.
 */
export async function renderAppShell(root, { onLock }) {
  let query = { q: '', type: '', collectionId: '', favoritesOnly: false, sort: 'recent' };
  let selectedId = null;
  let sidebarOpen = false;
  let showDetail = false;

  const mount = async () => {
    const vault = await getVault();
    if (!vault) {
      onLock();
      return;
    }
    const items = await listItems();
    const collections = await listCollections();
    const settings = await loadSettings();
    const sync = getSyncState();
    const filtered = filterItems(items, query, collections);
    const selected = filtered.find((i) => i.id === selectedId) || items.find((i) => i.id === selectedId) || null;
    const stats = collectionStats(items, collections);
    const recent = recentItems(items, 6);
    const favorites = favoriteItems(items).slice(0, 6);

    root.innerHTML = `
      <div class="app-shell">
        ${sidebarOpen ? '<div class="backdrop" data-close-sidebar></div>' : ''}
        <aside class="sidebar ${sidebarOpen ? 'is-open' : ''}" aria-label="Navigation">
          <div class="sidebar__brand">
            <span class="brand-mark__logo" style="width:32px;height:32px;display:grid;place-items:center;border-radius:10px;background:var(--accent-soft);color:var(--accent)">${icon('shield')}</span>
            ${COPY.brand}
          </div>
          <button class="nav-btn ${!query.collectionId && !query.favoritesOnly && !query.type ? 'is-active' : ''}" data-nav="all">${icon('search')} All items</button>
          <button class="nav-btn ${query.favoritesOnly ? 'is-active' : ''}" data-nav="favorites">${icon('star')} Favorites</button>
          <button class="nav-btn" data-nav="dashboard">${icon('sparkles')} Dashboard</button>
          <div class="nav-section">Collections</div>
          ${stats
            .map(
              (c) => `
            <button class="nav-btn ${query.collectionId === c.id ? 'is-active' : ''}" data-collection="${c.id}">
              ${icon('folder')} <span style="flex:1">${escapeHtml(c.name)}</span>
              <span class="chip">${c.count}</span>
            </button>`,
            )
            .join('')}
          <button class="nav-btn" data-nav="new-collection">${icon('plus')} New collection</button>
          <div class="nav-section">Types</div>
          ${listItemTypes()
            .slice(0, 8)
            .map(
              (t) => `
            <button class="nav-btn ${query.type === t.id ? 'is-active' : ''}" data-type="${t.id}">
              ${icon(t.icon)} ${t.label}
            </button>`,
            )
            .join('')}
          <div class="sidebar__footer">
            <div class="chip chip--${syncChip(sync.status)}" title="${escapeAttr(sync.message)}">${icon('refresh')} ${escapeHtml(sync.message)}</div>
            <button class="nav-btn" data-nav="generator">${icon('key-round')} Generator</button>
            <button class="nav-btn" data-nav="settings">${icon('settings')} Settings</button>
            <button class="nav-btn" data-nav="lock">${icon('lock')} Lock</button>
          </div>
        </aside>
        <section class="main">
          <header class="topbar">
            <button class="btn btn--icon mobile-bar" type="button" data-nav="menu" aria-label="Menu">${icon('menu')}</button>
            <label class="search">
              ${icon('search')}
              <input type="search" placeholder="Search your Digital Memory…" value="${escapeAttr(query.q)}" data-search />
            </label>
            <button class="btn btn--primary" type="button" data-nav="new">${icon('plus')} New</button>
          </header>
          <div class="content ${showDetail ? 'show-detail' : ''}" data-view="list">
            ${renderListOrDashboard({
              view: root.dataset.view || 'list',
              filtered,
              selected,
              recent,
              favorites,
              items,
              settings,
              sync,
            })}
          </div>
        </section>
      </div>
    `;

    bind(root);
  };

  function renderListOrDashboard(ctx) {
    if (root.dataset.view === 'dashboard') {
      return `
        <div class="dashboard" style="grid-column:1/-1">
          <div>
            <h2 style="margin:0 0 4px;letter-spacing:-0.02em">${COPY.headline}</h2>
            <p style="margin:0;color:var(--text-secondary)">${COPY.support}</p>
          </div>
          <div class="dash-grid">
            <div class="dash-tile"><h3>Items</h3><strong>${ctx.items.length}</strong></div>
            <div class="dash-tile"><h3>Favorites</h3><strong>${ctx.favorites.length}</strong></div>
            <div class="dash-tile"><h3>Storage</h3><strong style="font-size:1rem">${labelMode(ctx.settings.storageMode)}</strong></div>
            <div class="dash-tile"><h3>Sync</h3><strong style="font-size:1rem">${escapeHtml(ctx.sync.message)}</strong></div>
          </div>
          <div>
            <h3 style="margin:0 0 8px">Recent</h3>
            ${ctx.recent.map((i) => itemRow(i, false)).join('') || '<p class="empty">Nothing yet — create your first item.</p>'}
          </div>
          <div>
            <h3 style="margin:0 0 8px">Favorites</h3>
            ${ctx.favorites.map((i) => itemRow(i, false)).join('') || '<p class="empty">Star items to see them here.</p>'}
          </div>
        </div>`;
    }

    return `
      <div class="list-pane" role="list">
        ${
          ctx.filtered.length
            ? ctx.filtered.map((i) => itemRow(i, i.id === ctx.selected?.id)).join('')
            : '<div class="empty">No items match. Try another search or create a new one.</div>'
        }
      </div>
      <div class="detail-pane">
        ${ctx.selected ? renderDetail(ctx.selected) : '<div class="empty">Select an item to view details.</div>'}
      </div>`;
  }

  function itemRow(item, active) {
    const t = getItemType(item.type);
    return `
      <button class="list-item ${active ? 'is-active' : ''}" data-item="${item.id}" role="listitem">
        <span class="list-item__icon">${icon(t.icon)}</span>
        <span>
          <div class="list-item__title">${escapeHtml(item.title)}${item.favorite ? ' ★' : ''}</div>
          <div class="list-item__meta">${escapeHtml(t.label)}${item.description ? ' · ' + escapeHtml(item.description) : ''}</div>
        </span>
      </button>`;
  }

  function renderDetail(item) {
    const t = getItemType(item.type);
    return `
      <div class="detail-header">
        <div>
          <div class="chip">${icon(t.icon)} ${escapeHtml(t.label)}</div>
          <h2>${escapeHtml(item.title)}</h2>
          <p style="margin:0;color:var(--text-secondary)">${escapeHtml(item.description || '')}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn--ghost mobile-bar" data-act="back-list">Back</button>
          <button class="btn btn--ghost" data-act="edit">Edit</button>
          <button class="btn btn--ghost" data-act="toggle-fav">${item.favorite ? 'Unfavorite' : 'Favorite'}</button>
          <button class="btn btn--danger" data-act="delete">Delete</button>
        </div>
      </div>
      <div>
        ${t.fields
          .map((f) => {
            const val = item.fields?.[f.name] || '';
            if (!val) return '';
            const secret = f.type === 'password' || f.type === 'multiline-secret';
            return `
              <div class="field">
                <label>${escapeHtml(f.label)}</label>
                <div class="input-row">
                  <input class="${f.monospaced || secret ? 'secret-value' : ''}" type="${secret ? 'password' : 'text'}" value="${escapeAttr(val)}" readonly data-reveal />
                  ${f.copyable !== false ? `<button type="button" class="btn btn--ghost" data-copy="${escapeAttr(val)}">${icon('copy')} Copy</button>` : ''}
                </div>
              </div>`;
          })
          .join('')}
        ${(item.tags || []).length ? `<div style="margin-top:12px">${item.tags.map((tag) => `<span class="chip">#${escapeHtml(tag)}</span>`).join(' ')}</div>` : ''}
        <p style="margin-top:20px;color:var(--text-muted);font-size:0.8rem">Updated ${escapeHtml(item.updatedAt || '')}</p>
      </div>`;
  }

  function bind(el) {
    el.querySelector('[data-close-sidebar]')?.addEventListener('click', () => {
      sidebarOpen = false;
      mount();
    });

    el.querySelector('[data-search]')?.addEventListener('input', (e) => {
      query.q = e.target.value;
      root.dataset.view = 'list';
      debounceMount();
    });

    el.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nav = btn.dataset.nav;
        if (nav === 'menu') {
          sidebarOpen = !sidebarOpen;
          mount();
          return;
        }
        if (nav === 'lock') {
          lockVault();
          onLock();
          return;
        }
        if (nav === 'settings') {
          openSettingsModal(document.body, {
            onLock: () => {
              lockVault();
              onLock();
            },
            onImported: () => {
              lockVault();
              onLock();
            },
          });
          return;
        }
        if (nav === 'generator') {
          openGeneratorModal(document.body);
          return;
        }
        if (nav === 'new') {
          await createItem();
          return;
        }
        if (nav === 'new-collection') {
          const name = prompt('Collection name');
          if (name?.trim()) {
            await upsertCollection({ name: name.trim() });
            scheduleAutoSync();
            toast('Collection created');
            await mount();
          }
          return;
        }
        if (nav === 'dashboard') {
          root.dataset.view = 'dashboard';
          query.collectionId = '';
          query.favoritesOnly = false;
          query.type = '';
          showDetail = false;
          sidebarOpen = false;
          await mount();
          return;
        }
        if (nav === 'all') {
          root.dataset.view = 'list';
          query = { ...query, collectionId: '', favoritesOnly: false, type: '' };
          sidebarOpen = false;
          await mount();
          return;
        }
        if (nav === 'favorites') {
          root.dataset.view = 'list';
          query = { ...query, favoritesOnly: true, collectionId: '', type: '' };
          sidebarOpen = false;
          await mount();
        }
      });
    });

    el.querySelectorAll('[data-collection]').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.dataset.view = 'list';
        query = { ...query, collectionId: btn.dataset.collection, favoritesOnly: false, type: '' };
        sidebarOpen = false;
        mount();
      });
    });

    el.querySelectorAll('[data-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.dataset.view = 'list';
        query = { ...query, type: btn.dataset.type, favoritesOnly: false, collectionId: '' };
        sidebarOpen = false;
        mount();
      });
    });

    el.querySelectorAll('[data-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.item;
        showDetail = true;
        root.dataset.view = 'list';
        mount();
      });
    });

    el.querySelector('[data-act="back-list"]')?.addEventListener('click', () => {
      showDetail = false;
      mount();
    });

    el.querySelector('[data-act="edit"]')?.addEventListener('click', async () => {
      const items = await listItems();
      const item = items.find((i) => i.id === selectedId);
      const collections = await listCollections();
      const edited = await openItemEditor(document.body, { item, collections });
      if (!edited) return;
      await upsertItem(edited);
      scheduleAutoSync();
      toast('Item saved');
      await mount();
    });

    el.querySelector('[data-act="toggle-fav"]')?.addEventListener('click', async () => {
      const items = await listItems();
      const item = items.find((i) => i.id === selectedId);
      if (!item) return;
      await upsertItem({ ...item, favorite: !item.favorite });
      scheduleAutoSync();
      await mount();
    });

    el.querySelector('[data-act="delete"]')?.addEventListener('click', async () => {
      if (!confirm('Delete this item? This cannot be undone.')) return;
      await deleteItem(selectedId);
      selectedId = null;
      showDetail = false;
      scheduleAutoSync();
      toast('Item deleted');
      await mount();
    });

    el.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await copyText(btn.dataset.copy);
        toast('Copied — clipboard will clear automatically');
      });
    });

    el.querySelectorAll('input[data-reveal][type="password"]').forEach((input) => {
      input.addEventListener('dblclick', () => {
        input.type = input.type === 'password' ? 'text' : 'password';
      });
    });
  }

  async function createItem() {
    const collections = await listCollections();
    const created = await openItemEditor(document.body, { collections });
    if (!created) return;
    const item = await upsertItem(created);
    selectedId = item.id;
    showDetail = true;
    root.dataset.view = 'list';
    scheduleAutoSync();
    toast('Item created');
    await mount();
  }

  let debounceTimer;
  function debounceMount() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(mount, 120);
  }

  const unsub = onSyncState(() => {
    const chip = root.querySelector('.sidebar__footer .chip');
    if (!chip) return;
    const sync = getSyncState();
    chip.className = `chip chip--${syncChip(sync.status)}`;
    chip.innerHTML = `${icon('refresh')} ${escapeHtml(sync.message)}`;
  });

  root.dataset.view = 'dashboard';
  await mount();

  return () => unsub();
}

function syncChip(status) {
  if (status === 'ok') return 'ok';
  if (status === 'error' || status === 'conflict') return 'err';
  if (status === 'syncing') return 'warn';
  return '';
}

function labelMode(mode) {
  if (mode === 'hybrid') return 'Hybrid';
  if (mode === 'drive') return 'Drive';
  return 'Device';
}

function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeAttr(s) {
  return escapeHtml(s).replaceAll("'", '&#39;');
}
