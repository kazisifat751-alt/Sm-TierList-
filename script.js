document.addEventListener('DOMContentLoaded', () => {
    // Initial Seed Data with Mace gamemode included
    const defaultData = [
        { id: 1, username: 'Steve', title: 'Master', points: 100, region: 'AS', mode: 'sword', tier: '1', subtier: 'LT' },
        { id: 2, username: 'sanatanisam', title: 'Combat Cadet', points: 44, region: 'AS', mode: 'mace', tier: '3', subtier: 'HT' },
        { id: 3, username: 'mcflamifled', title: 'Combat Cadet', points: 40, region: 'NA', mode: 'mace', tier: '3', subtier: 'LT' },
        { id: 4, username: 'xiots_', title: 'Duelist', points: 35, region: 'EU', mode: 'sword', tier: '2', subtier: 'HT' }
    ];

    let loadedData = JSON.parse(localStorage.getItem('sm_tierlist_players'));
    
    // Fallback if empty or fix missing IDs from previous saves
    let players = loadedData && loadedData.length > 0 ? loadedData : defaultData;
    players = players.map((p, idx) => ({
        ...p,
        id: p.id || Date.now() + idx
    }));

    // Save & Refresh Function
    const saveToStorage = () => {
        localStorage.setItem('sm_tierlist_players', JSON.stringify(players));
        renderAllViews();
    };

    // Remove Player Function
    window.removePlayer = function(id) {
        if (confirm('Are you sure you want to remove this player?')) {
            players = players.filter(p => p.id !== id);
            saveToStorage();
        }
    };

    // Build Columns for Gamemodes
    const gamemodes = ['mace', 'sword', 'ltms', 'vanilla', 'uhc', 'pot', 'nethop', 'smp'];
    gamemodes.forEach(mode => {
        const container = document.querySelector(`[data-mode-columns="${mode}"]`);
        if (container) {
            container.innerHTML = `
                <div class="tier-column" data-tier="1"><div class="tier-header tier-1-hdr"><span>Tier 1</span><span class="tier-count">0</span></div><div class="player-list"></div></div>
                <div class="tier-column" data-tier="2"><div class="tier-header tier-2-hdr"><span>Tier 2</span><span class="tier-count">0</span></div><div class="player-list"></div></div>
                <div class="tier-column" data-tier="3"><div class="tier-header tier-3-hdr"><span>🏆 Tier 3</span><span class="tier-count">0</span></div><div class="player-list"></div></div>
                <div class="tier-column" data-tier="4"><div class="tier-header tier-4-hdr"><span>Tier 4</span><span class="tier-count">0</span></div><div class="player-list"></div></div>
                <div class="tier-column" data-tier="5"><div class="tier-header tier-5-hdr"><span>Tier 5</span><span class="tier-count">0</span></div><div class="player-list"></div></div>
            `;
        }
    });

    // Render Data into Overall and Tier Views
    function renderAllViews() {
        const leaderboard = document.getElementById('leaderboard-container');
        leaderboard.innerHTML = '';

        document.querySelectorAll('.player-list').forEach(list => list.innerHTML = '');
        document.querySelectorAll('.tier-count').forEach(cnt => cnt.textContent = '0');

        players.sort((a, b) => b.points - a.points);

        players.forEach((p, index) => {
            const avatar48 = `https://mc-heads.net/avatar/${p.username}/48`;
            const avatar24 = `https://mc-heads.net/avatar/${p.username}/24`;

            // 1. Render Card with Delete Button
            const card = document.createElement('div');
            card.className = `player-card rank-${index + 1}`;
            card.innerHTML = `
                <div class="rank">#${index + 1}</div>
                <div class="avatar-wrapper">
                    <img src="${avatar48}" class="avatar" alt="${p.username}">
                </div>
                <div class="user-meta">
                    <span class="username">${p.username}</span>
                    <span class="title">🔷 ${p.title} <small class="pts">(${p.points} pts)</small></span>
                </div>
                <span class="region-tag">${p.region}</span>
                <div class="badges">
                    <span class="badge ${p.subtier.toLowerCase()}">${p.mode.toUpperCase()} <b>${p.subtier}${p.tier}</b></span>
                </div>
                <button class="btn-delete" onclick="removePlayer(${p.id})">🗑️ Delete</button>
            `;
            leaderboard.appendChild(card);

            // 2. Render Tier Item with Delete Button
            const targetList = document.querySelector(`[data-mode-columns="${p.mode}"] .tier-column[data-tier="${p.tier}"] .player-list`);
            if (targetList) {
                const tierItem = document.createElement('div');
                tierItem.className = 'tier-player-item';
                tierItem.innerHTML = `
                    <img src="${avatar24}" alt="${p.username}">
                    <span class="player-name">${p.username}</span>
                    <span class="sub-tag ${p.subtier.toLowerCase()}">${p.subtier}</span>
                    <button class="btn-delete" onclick="removePlayer(${p.id})">✕</button>
                `;
                targetList.appendChild(tierItem);

                const col = targetList.closest('.tier-column');
                const countBadge = col.querySelector('.tier-count');
                countBadge.textContent = parseInt(countBadge.textContent) + 1;
            }
        });
    }

    // Tabs Control
    const tabs = document.querySelectorAll('.tab-btn');
    const views = document.querySelectorAll('.mode-view');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));

            tab.classList.add('active');
            const targetMode = tab.getAttribute('data-mode');
            const targetView = document.getElementById(`view-${targetMode}`);
            if (targetView) targetView.classList.add('active');
        });
    });

    // Modal Operations
    const modal = document.getElementById('player-modal');
    const openBtn = document.getElementById('open-modal-btn');
    const closeBtn = document.getElementById('close-modal-btn');
    const closeX = document.getElementById('modal-close-x');
    const saveBtn = document.getElementById('save-player-btn');

    const closeModal = () => modal.classList.remove('active');
    const openModal = () => modal.classList.add('active');

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    closeX.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    // Save Player
    saveBtn.addEventListener('click', () => {
        const username = document.getElementById('input-username').value.trim();
        const title = document.getElementById('input-title').value.trim() || 'Cadet';
        const points = parseInt(document.getElementById('input-points').value.trim()) || 0;
        const region = document.getElementById('input-region').value.trim().toUpperCase() || 'N/A';
        const mode = document.getElementById('input-gamemode').value;
        const tier = document.getElementById('input-tier').value;
        const subtier = document.getElementById('input-subtier').value;

        if (!username) {
            alert('Please enter a valid Minecraft username!');
            return;
        }

        const newPlayer = {
            id: Date.now(),
            username, 
            title, 
            points, 
            region, 
            mode, 
            tier, 
            subtier 
        };

        players.push(newPlayer);
        saveToStorage();

        document.getElementById('input-username').value = '';
        document.getElementById('input-title').value = '';
        document.getElementById('input-points').value = '';
        document.getElementById('input-region').value = '';
        closeModal();
    });

    // Search Filter
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        document.querySelectorAll('.player-card').forEach(card => {
            const name = card.querySelector('.username').textContent.toLowerCase();
            card.style.display = name.includes(query) ? 'grid' : 'none';
        });
        document.querySelectorAll('.tier-player-item').forEach(item => {
            const name = item.querySelector('.player-name').textContent.toLowerCase();
            item.style.display = name.includes(query) ? 'flex' : 'none';
        });
    });

    // Initial Save to refresh storage with proper IDs
    saveToStorage();
});
