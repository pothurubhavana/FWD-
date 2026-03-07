
/* ════════════════════════════════════════
   PAGE ROUTER
   Shows one page at a time by toggling
   the 'active' class.
════════════════════════════════════════ */
function showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + name).classList.add('active');
    window.scrollTo(0, 0);
}


/* ════════════════════════════════════════
   LOCATIONS DATA
   Grouped by city — city name & prefix
   written once instead of 35 times.
   flatMap() builds the flat LOCATIONS
   array used by the rest of the code.
════════════════════════════════════════ */
const CITY_DATA = [
    { prefix: 'hyd', city: 'Hyderabad', spots: [
        ['charminar',   'Charminar Parking Zone',              'Charminar, Old City, Hyderabad',             '🏛️', 30],
        ['hitech',      'Hitech City Mall Parking',            'Madhapur, Hitech City, Hyderabad',           '🛍️', 28],
        ['airport',     'Rajiv Gandhi Airport Parking',        'Shamshabad, Hyderabad',                      '✈️', 45],
        ['lumbini',     'Lumbini Park Parking',                'Secretariat Road, Hyderabad',                '🌳', 20],
        ['kims',        'KIMS Hospital Parking',               'Minister Road, Secunderabad',                '🏥', 17],
    ]},
    { prefix: 'mum', city: 'Mumbai', spots: [
        ['bkc',         'Bandra-Kurla Complex Parking',        'BKC, Bandra East, Mumbai',                   '🗼', 50],
        ['phoenix',     'Phoenix Palladium Parking',           'Lower Parel, Mumbai',                        '🛒', 40],
        ['airport',     'Chhatrapati Shivaji Airport Parking', 'Sahar, Andheri East, Mumbai',                '✈️', 60],
        ['marine',      'Marine Drive Parking Zone',           'Netaji Subhash Chandra Bose Road, Mumbai',   '🏖️', 25],
        ['cst',         'CST Station Parking',                 'Chhatrapati Shivaji Terminus, Fort, Mumbai', '🚂', 35],
    ]},
    { prefix: 'blr', city: 'Bangalore', spots: [
        ['ecity',       'Electronic City Parking Hub',         'Electronic City Phase 1, Bangalore',         '💻', 42],
        ['ub',          'UB City Mall Parking',                'Vittal Mallya Road, Bangalore',              '🛍️', 38],
        ['airport',     'Kempegowda Airport Parking',          'Devanahalli, Bangalore',                     '✈️', 55],
        ['cubbon',      'Cubbon Park Parking Zone',            'Kasturba Road, Bangalore',                   '🌺', 22],
        ['koramangala', 'Koramangala Business Hub',            'Koramangala 5th Block, Bangalore',           '🏢', 30],
    ]},
    { prefix: 'che', city: 'Chennai', spots: [
        ['marina',      'Marina Beach Parking Zone',           'Kamarajar Salai, Chennai',                   '🏖️', 30],
        ['express',     'Express Avenue Mall Parking',         'Whites Road, Royapettah, Chennai',           '🛍️', 35],
        ['airport',     'Chennai International Airport',       'Meenambakkam, Chennai',                      '✈️', 50],
        ['tnagar',      'T. Nagar Shopping District',          'Thyagaraya Road, T. Nagar, Chennai',         '🏛️', 28],
        ['apollo',      'Apollo Hospital Parking',             'Greams Road, Thousand Lights, Chennai',      '🏥', 20],
    ]},
    { prefix: 'del', city: 'Delhi', spots: [
        ['cp',          'Connaught Place Parking Complex',     'Connaught Place, New Delhi',                 '🏰', 45],
        ['citywalk',    'Select Citywalk Parking',             'Saket District Centre, New Delhi',           '🛍️', 40],
        ['airport',     'Indira Gandhi Airport Parking',       'IGI Airport, Palam, New Delhi',              '✈️', 65],
        ['lodhi',       'Lodhi Garden Parking Zone',           'Lodhi Road, New Delhi',                      '🌿', 20],
        ['aiims',       'AIIMS Hospital Parking',              'Ansari Nagar, New Delhi',                    '🏥', 30],
    ]},
    { prefix: 'pun', city: 'Pune', spots: [
        ['phoenix',     'Phoenix MarketCity Parking',          'Nagar Road, Viman Nagar, Pune',              '🛍️', 38],
        ['shaniwar',    'Shaniwar Wada Parking Zone',          'Shivajinagar, Pune',                         '🏰', 22],
        ['airport',     'Pune Airport Parking',                'Lohegaon, Pune',                             '✈️', 40],
        ['hinjewadi',   'Hinjewadi IT Park Parking',           'Hinjewadi Phase 1, Pune',                    '💻', 35],
        ['ruby',        'Ruby Hall Clinic Parking',            'Sassoon Road, Sangamvadi, Pune',             '🏥', 18],
    ]},
    { prefix: 'kol', city: 'Kolkata', spots: [
        ['howrah',      'Howrah Bridge Parking Zone',          'Strand Bank Road, Howrah, Kolkata',          '🌉', 25],
        ['southcity',   'South City Mall Parking',             'Prince Anwar Shah Road, South Kolkata',      '🛍️', 32],
        ['airport',     'Netaji Subhas Airport Parking',       'Dum Dum, Kolkata',                           '✈️', 48],
        ['victoria',    'Victoria Memorial Parking',           'Queens Way, Maidan, Kolkata',                '🌿', 20],
        ['saltlake',    'Salt Lake Sector V Parking',          'Sector V, Bidhannagar, Kolkata',             '🏢', 30],
    ]},
];

// Build flat array: [{ id, name, addr, city, emoji, total }, ...]
const LOCATIONS = CITY_DATA.flatMap(({ prefix, city, spots }) =>
    spots.map(([suffix, name, addr, emoji, total]) => ({
        id: `${prefix}_${suffix}`, name, addr, city, emoji, total
    }))
);


/* ════════════════════════════════════════
   APP STATE
════════════════════════════════════════ */
let currentUser     = null;  // logged-in user object
let currentLocation = null;  // location chosen in the modal
let activeCity      = 'all'; // active city filter


/* ════════════════════════════════════════
   STARTUP
   Auto-login if a saved session exists.
════════════════════════════════════════ */
(function init() {
    const session = localStorage.getItem('sp_session');
    if (session) {
        try {
            const { id } = JSON.parse(session);
            const users  = JSON.parse(localStorage.getItem('sp_users') || '[]');
            const user   = users.find(u => u.id === id);
            if (user) {
                currentUser = user;
                loadDashboard();
                showPage('dashboard');
                return;
            }
        } catch (e) { /* bad session data — fall through */ }
    }
    showPage('landing');
})();


/* ════════════════════════════════════════
   LOGIN / REGISTER
════════════════════════════════════════ */

// Toggle between the Login and Register forms
function switchTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('loginForm').style.display    = isLogin ? 'block' : 'none';
    document.getElementById('registerForm').style.display = isLogin ? 'none'  : 'block';
    document.getElementById('tabLoginBtn').classList.toggle('active',    isLogin);
    document.getElementById('tabRegisterBtn').classList.toggle('active', !isLogin);
    document.getElementById('formTitle').textContent    = isLogin ? 'Welcome Back'   : 'Create Account';
    document.getElementById('formSubtitle').textContent = isLogin
        ? 'Login to access your parking dashboard'
        : 'Register to start using SmartPark';
    hideAlert();
}

function showAlert(msg, type) {
    const box = document.getElementById('alertBox');
    box.textContent   = msg;
    box.className     = 'alert ' + type;
    box.style.display = 'block';
}
function hideAlert() {
    document.getElementById('alertBox').style.display = 'none';
}

// Live password strength meter while typing
function checkStrength(val) {
    const fill  = document.getElementById('strengthFill');
    let score   = 0;
    if (val.length >= 6)            score++;
    if (val.length >= 10)           score++;
    if (/[A-Z]/.test(val))          score++;
    if (/[0-9]/.test(val))          score++;
    if (/[^A-Za-z0-9]/.test(val))   score++;

    const colors = ['#ff4444', '#ff8800', '#ffcc00', '#88cc00', '#00cc44'];
    const widths = ['20%', '40%', '60%', '80%', '100%'];
    const i      = Math.min(score, 4);

    fill.style.width      = val.length ? widths[i] : '0';
    fill.style.background = val.length ? colors[i] : 'transparent';
}

// Read / write user list from localStorage
function getUsers()       { return JSON.parse(localStorage.getItem('sp_users') || '[]'); }
function saveUsers(users) { localStorage.setItem('sp_users', JSON.stringify(users)); }

function handleLogin() {
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) { showAlert('⚠ Please fill in all fields.', 'error'); return; }

    const user = getUsers().find(u => u.email === email && u.password === password);
    if (!user) { showAlert('❌ Invalid email or password.', 'error'); return; }

    // Save session so user stays logged in after page refresh
    localStorage.setItem('sp_session', JSON.stringify({ id: user.id, email: user.email, name: user.firstName }));
    currentUser = user;
    showAlert('✅ Login successful!', 'success');
    setTimeout(() => { loadDashboard(); showPage('dashboard'); }, 900);
}

function handleRegister() {
    const firstName = document.getElementById('regFirstName').value.trim();
    const lastName  = document.getElementById('regLastName').value.trim();
    const email     = document.getElementById('regEmail').value.trim();
    const phone     = document.getElementById('regPhone').value.trim();
    const password  = document.getElementById('regPassword').value;
    const confirm   = document.getElementById('regConfirm').value;

    if (!firstName || !lastName || !email || !phone || !password || !confirm) {
        showAlert('⚠ Please fill in all fields.', 'error'); return;
    }
    if (password.length < 6)  { showAlert('⚠ Password must be at least 6 characters.', 'error'); return; }
    if (password !== confirm)  { showAlert('⚠ Passwords do not match.', 'error'); return; }

    const users = getUsers();
    if (users.find(u => u.email === email)) { showAlert('❌ Email already registered.', 'error'); return; }

    const newUser = {
        id: Date.now().toString(),
        firstName, lastName, email, phone, password,
        createdAt: new Date().toISOString()
    };
    users.push(newUser);
    saveUsers(users);

    localStorage.setItem('sp_session', JSON.stringify({ id: newUser.id, email: newUser.email, name: newUser.firstName }));
    currentUser = newUser;
    showAlert('🎉 Account created! Loading dashboard...', 'success');
    setTimeout(() => { loadDashboard(); showPage('dashboard'); }, 1000);
}

// Allow pressing Enter to submit whichever form is visible
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    const loginPage = document.getElementById('page-login');
    if (!loginPage || !loginPage.classList.contains('active')) return;
    const loginVisible = document.getElementById('loginForm').style.display !== 'none';
    if (loginVisible) handleLogin(); else handleRegister();
});


/* ════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════ */

// Fill all user-specific fields when entering the dashboard
function loadDashboard() {
    if (!currentUser) return;

    const initials = (currentUser.firstName[0] + currentUser.lastName[0]).toUpperCase();
    const fullName = currentUser.firstName + ' ' + currentUser.lastName;

    document.getElementById('sidebarAvatar').textContent = initials;
    document.getElementById('profileAvatar').textContent = initials;
    document.getElementById('sidebarName').textContent   = fullName;
    document.getElementById('sidebarEmail').textContent  = currentUser.email;

    document.getElementById('pf-first').textContent = currentUser.firstName;
    document.getElementById('pf-last').textContent  = currentUser.lastName;
    document.getElementById('pf-email').textContent = currentUser.email;
    document.getElementById('pf-phone').textContent = currentUser.phone;
    document.getElementById('pf-since').textContent = new Date(currentUser.createdAt)
        .toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

    renderLocations();
    renderHistory();
    updateStats();
}

function logout() {
    localStorage.removeItem('sp_session');
    currentUser = null;
    showPage('landing');
}

// Maps panel IDs to their display titles
const PANEL_TITLES = {
    overview:  'Overview',
    locations: 'Park Vehicle',
    history:   'Parking History',
    profile:   'My Profile'
};

function showPanel(name) {
    // Hide all panels and deactivate all nav items
    document.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    // Show selected panel and update topbar title
    document.getElementById('panel-' + name).classList.add('active');
    document.getElementById('pageTitle').textContent = PANEL_TITLES[name];

    // Highlight the matching sidebar nav item
    const keyword = PANEL_TITLES[name].toLowerCase().split(' ')[0];
    document.querySelectorAll('.nav-item').forEach(n => {
        if (n.textContent.trim().toLowerCase().includes(keyword)) n.classList.add('active');
    });

    if (name === 'overview') updateStats();
}


/* ════════════════════════════════════════
   PARKING DATA  (stored in localStorage)
════════════════════════════════════════ */
function getParkingData()      { return JSON.parse(localStorage.getItem('sp_slots') || '{}'); }
function saveParkingData(data) { localStorage.setItem('sp_slots', JSON.stringify(data)); }

// How many slots are still free at a location?
function getAvailableSlots(locId) {
    const loc  = LOCATIONS.find(l => l.id === locId);
    const data = getParkingData();
    const used = (data[locId] || []).filter(r => r.status === 'active').length;
    return loc.total - used;
}

// All parking records for the current user, newest first
function getUserHistory() {
    const data = getParkingData();
    const all  = [];
    LOCATIONS.forEach(loc => {
        (data[loc.id] || []).forEach(record => {
            if (record.userId === currentUser.id) {
                all.push({ ...record, locationName: loc.name, locationEmoji: loc.emoji });
            }
        });
    });
    return all.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}


/* ════════════════════════════════════════
   CITY FILTER
════════════════════════════════════════ */
function filterCity(city, btn) {
    activeCity = city;
    document.querySelectorAll('.city-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderLocations();
}


/* ════════════════════════════════════════
   RENDER — LOCATIONS LIST
════════════════════════════════════════ */
const CITY_EMOJIS = { Hyderabad:'🌆', Mumbai:'🌊', Bangalore:'🌿', Chennai:'🏄', Delhi:'🏯', Pune:'🎓', Kolkata:'🌸' };

function renderLocations() {
    const grid     = document.getElementById('locationsGrid');
    grid.innerHTML = '';

    // Filter by city or show all
    const filtered = activeCity === 'all'
        ? LOCATIONS
        : LOCATIONS.filter(l => l.city === activeCity);

    // Get unique cities present in the filtered set
    const cities = [...new Set(filtered.map(l => l.city))];

    cities.forEach(city => {
        const cityLocs = filtered.filter(l => l.city === city);

        // City group heading
        const header = document.createElement('div');
        header.className = 'city-group-header';
        header.innerHTML = `
            <span style="font-size:22px;">${CITY_EMOJIS[city] || '📍'}</span>
            <span class="city-label">${city}</span>
            <span class="city-count">${cityLocs.length} locations</span>`;
        grid.appendChild(header);

        // One card per location
        cityLocs.forEach(loc => {
            const avail      = getAvailableSlots(loc.id);
            const pct        = Math.round((avail / loc.total) * 100);
            const colorClass = avail === 0 ? 'slots-full' : avail <= 5 ? 'slots-low' : 'slots-available';
            const barColor   = avail === 0 ? '#ff4757'   : avail <= 5 ? '#ffcc00'  : '#00ff88';
            const isFull     = avail === 0;

            const card = document.createElement('div');
            card.className = 'loc-card';
            card.innerHTML = `
                <div class="loc-left">
                    <div class="loc-emoji-box">${loc.emoji}</div>
                    <div>
                        <div class="loc-name">${loc.name}</div>
                        <div class="loc-addr">📌 ${loc.addr}</div>
                    </div>
                </div>
                <div class="loc-right">
                    <div class="slots-indicator">
                        <div class="slots-number ${colorClass}">${avail}</div>
                        <div class="slots-label">/ ${loc.total} slots</div>
                        <div class="slots-bar">
                            <div class="slots-fill" style="width:${pct}%;background:${barColor};"></div>
                        </div>
                    </div>
                    <button class="park-btn" onclick="openModal('${loc.id}')" ${isFull ? 'disabled' : ''}>
                        ${isFull ? '⛔ Full' : '🅿 Park Here'}
                    </button>
                </div>`;
            grid.appendChild(card);
        });
    });
}


/* ════════════════════════════════════════
   RENDER — HISTORY TABLES
════════════════════════════════════════ */
function renderHistory() {
    const history    = getUserHistory();
    const recentBody = document.getElementById('recent-history');
    const fullBody   = document.getElementById('full-history');

    // Show empty state if no records
    if (history.length === 0) {
        const emptyRow = `<tr><td colspan="6"><div class="empty-state">
            <span class="empty-icon">📋</span>
            <h3>No records found</h3>
            <p>Your parking sessions will appear here</p>
        </div></td></tr>`;
        recentBody.innerHTML = emptyRow.replace('colspan="6"', 'colspan="5"');
        fullBody.innerHTML   = emptyRow;
        return;
    }

    // Helper: build a status badge HTML string
    const badge = (status) => status === 'active'
        ? `<span class="status-badge badge-active">● Active</span>`
        : `<span class="status-badge badge-completed">✓ Done</span>`;

    // Overview tab — latest 5 records
    recentBody.innerHTML = history.slice(0, 5).map(r => `
        <tr>
            <td><strong>${r.vehicleNum}</strong></td>
            <td>${r.locationEmoji} ${r.locationName.split(' ').slice(0, 2).join(' ')}</td>
            <td><span class="slot-badge">${r.slot}</span></td>
            <td>${formatDate(r.timestamp)}</td>
            <td>${badge(r.status)}</td>
        </tr>`).join('');

    // History tab — all records
    fullBody.innerHTML = history.map(r => `
        <tr>
            <td><strong>${r.vehicleNum}</strong></td>
            <td>${r.vehicleType}</td>
            <td>${r.locationEmoji} ${r.locationName}</td>
            <td><span class="slot-badge">${r.slot}</span></td>
            <td>${formatDate(r.timestamp)}</td>
            <td>${badge(r.status).replace('Done', 'Completed')}</td>
        </tr>`).join('');
}

// Format ISO timestamp → "12 Mar 2026 02:30 PM"
function formatDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('en-IN',  { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' +
           d.toLocaleTimeString('en-IN',  { hour: '2-digit', minute: '2-digit' });
}


/* ════════════════════════════════════════
   UPDATE OVERVIEW STATS
════════════════════════════════════════ */
function updateStats() {
    const history = getUserHistory();
    const active  = history.filter(r => r.status === 'active').length;
    const unique  = new Set(history.map(r => r.locationName)).size;
    const free    = LOCATIONS.reduce((sum, loc) => sum + getAvailableSlots(loc.id), 0);

    document.getElementById('stat-total').textContent     = history.length;
    document.getElementById('stat-active').textContent    = active;
    document.getElementById('stat-locations').textContent = unique;
    document.getElementById('stat-free').textContent      = free;

    renderHistory();
}


/* ════════════════════════════════════════
   MODAL — PARK VEHICLE
════════════════════════════════════════ */
function openModal(locId) {
    currentLocation = LOCATIONS.find(l => l.id === locId);

    // Reset form and show it
    document.getElementById('modalLocLabel').textContent      = `${currentLocation.emoji} ${currentLocation.name}`;
    document.getElementById('vehicleNum').value               = '';
    document.getElementById('vehicleType').value              = '';
    document.getElementById('modalFormView').style.display    = 'block';
    document.getElementById('modalSuccessView').style.display = 'none';
    document.getElementById('parkModal').classList.add('open');
}

function closeModal() {
    document.getElementById('parkModal').classList.remove('open');
    renderLocations();
    updateStats();
}

function confirmParking() {
    const vehicleNum  = document.getElementById('vehicleNum').value.trim();
    const vehicleType = document.getElementById('vehicleType').value;

    if (!vehicleNum)  { alert('Please enter your vehicle number!'); return; }
    if (!vehicleType) { alert('Please select the type of vehicle!'); return; }

    // Find the lowest available slot number
    const data     = getParkingData();
    if (!data[currentLocation.id]) data[currentLocation.id] = [];
    const usedNums = data[currentLocation.id].filter(r => r.status === 'active').map(r => r.slotNum);
    let slotNum    = 1;
    while (usedNums.includes(slotNum)) slotNum++;

    // Slot code e.g. "HYD-03"
    const slotCode = `${currentLocation.id.slice(0, 3).toUpperCase()}-${String(slotNum).padStart(2, '0')}`;
    const now      = new Date().toISOString();

    // Save record
    data[currentLocation.id].push({
        id: Date.now().toString(),
        userId: currentUser.id,
        vehicleNum, vehicleType,
        slot: slotCode, slotNum,
        timestamp: now,
        status: 'active'
    });
    saveParkingData(data);

    // Switch to success view
    document.getElementById('modalFormView').style.display = 'none';
    document.getElementById('successDetails').innerHTML = `
        <div class="detail-row"><span class="detail-key">Vehicle</span>  <span class="detail-val">${vehicleNum}</span></div>
        <div class="detail-row"><span class="detail-key">Type</span>     <span class="detail-val">${vehicleType}</span></div>
        <div class="detail-row"><span class="detail-key">Location</span> <span class="detail-val">${currentLocation.emoji} ${currentLocation.name}</span></div>
        <div class="detail-row"><span class="detail-key">Slot No.</span> <span class="detail-val"><span class="slot-badge">${slotCode}</span></span></div>
        <div class="detail-row"><span class="detail-key">Parked At</span><span class="detail-val">${formatDate(now)}</span></div>`;
    document.getElementById('modalSuccessView').style.display = 'block';
}

function clearHistory() {
    if (!confirm('Clear all your parking history? This cannot be undone.')) return;
    const data = getParkingData();
    // Remove only this user's records, keep others
    LOCATIONS.forEach(loc => {
        if (data[loc.id]) {
            data[loc.id] = data[loc.id].filter(r => r.userId !== currentUser.id);
        }
    });
    saveParkingData(data);
    renderHistory();
    updateStats();
}

// Click the dark backdrop to close the modal
document.getElementById('parkModal').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});

