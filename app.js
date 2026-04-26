// PlotPoint - Onyx & Parchment Sync Engine
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1wn0g72NFyclZzBLh87l2iLbzsYCIUr9CQMDqb-3FlJo/export?format=csv';

let allStories = [];
let activeBlockId = null;
let activeRoomName = null;

const blocks = [
    { id: "gate", name: "Main Gate", image: "assets/gate.jpg" },
    { id: "playground", name: "Playground", image: "assets/Playground.jpg" },
    { id: "parking", name: "Parking", image: "assets/Parking.jpg" },
    { id: "admin-block", name: "Admin Block", image: "assets/Admin Block.jpg" },
    { id: "statue", name: "VR Statue", image: "assets/Velagapudi Ramakrishna statue.jpg" },
    { id: "library", name: "Central Library", image: "assets/Central Library.jpg" },
    { id: "it-block", name: "Dr. V. L. Dutt Block", image: "assets/Dr. V. L. Dutt Block.jpg" },
    { id: "canteen", name: "The Canteen", image: "assets/Canteen And Industry Relations & Placements Office.webp" },
    { id: "mechanical-block", name: "Mechanical Block", image: "assets/Mechanical Engineering.jpg" },
    { id: "civil-block", name: "Civil Engineering", image: "assets/Civil Engineering.jpg" },
    { id: "eee-block", name: "Electrical & Electronics", image: "assets/Electrical & Electronics Engineering Block.jpg" },
    { id: "fountain", name: "Saraswathi Devi Fountain", image: "assets/Saraswathi Devi Fountain.jpg" },
    { id: "sh-block-1", name: "Science & Humanities 1", image: "assets/Science & Humanities-1.jpg" },
    { id: "sh-block-2", name: "Science & Humanities 2", image: "assets/Science & Humanities-2.jpg" },
    { id: "sports-complex", name: "YV Rao Indoor Sports Complex", image: "assets/YV Rao Indoor Sports Complex.jpg" },
    { id: "hostels", name: "Hostels", image: "assets/hostel.jpg" },
    { id: "others", name: "Others", image: "assets/others.png" }
];

async function init() {
    if (SHEET_CSV_URL !== 'YOUR_GOOGLE_SHEET_CSV_URL') {
        try {
            const response = await fetch(SHEET_CSV_URL);
            const data = await response.text();
            parseCSV(data);
        } catch (err) { console.error("Registry Sync Error:", err); }
    }
    renderBlocks();
}

function parseCSV(csvText) {
    const rows = [];
    let row = [];
    let currMatch;
    const re = /("([^"]|"")*"|[^,\n\r]*)(,|\r?\n|\r|$)/g;
    
    while ((currMatch = re.exec(csvText))) {
        if (currMatch[0] === '') break;
        let value = currMatch[1];
        if (value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1).replace(/""/g, '"');
        }
        row.push(value);
        if (currMatch[3] !== ',') {
            if (row.some(v => v)) rows.push(row);
            row = [];
            if (!currMatch[3]) break;
        }
    }

    const lines = rows.slice(1);
    allStories = lines.map(cols => {
        if (cols.length < 6) return null;
        
        let blockName = cols[3] ? cols[3].trim() : '';
        let matchedBlock = blocks.find(b => b.name.toLowerCase() === blockName.toLowerCase());
        
        return {
            timestamp: cols[0],
            email: cols[1],
            author: cols[2] && cols[2].trim() !== '' ? cols[2].trim() : 'Anonymous',
            blockId: matchedBlock ? matchedBlock.id : blockName.toLowerCase().replace(/\s+/g, '-'),
            roomName: cols[4] ? cols[4].trim() : '',
            content: cols[5] ? cols[5].trim() : ''
        };
    }).filter(s => s !== null);
}

function renderBlocks() {
    const grid = document.getElementById('block-grid');
    grid.innerHTML = blocks.map(block => {
        const count = allStories.filter(s => s.blockId === block.id).length;
        return `
            <div onclick="selectBlock('${block.id}')" class="block-card group">
                <img src="${block.image}" alt="${block.name}">
                <div class="block-overlay">
                    <p class="mono mb-2">${count} ARCHIVED RECORDS</p>
                    <h3 class="serif text-4xl italic text-white">${block.name}</h3>
                </div>
            </div>
        `;
    }).join('');
}

window.selectBlock = (id) => {
    activeBlockId = id;
    const block = blocks.find(b => b.id === id);
    document.getElementById('selected-block-name').innerText = block.name;
    document.getElementById('block-grid').classList.add('hidden');
    document.getElementById('room-view').classList.remove('hidden');

    // Smooth scroll to the top of the interaction zone
    window.scrollTo({ top: document.getElementById('map-section').offsetTop - 100, behavior: 'smooth' });

    renderRoomTags();
    const stories = allStories.filter(s => s.blockId === id);
    if (stories.length > 0) selectRoom(stories[0].roomName);
    else document.getElementById('story-display').innerHTML = '<p class="mono opacity-10 py-40 text-center">NO DATA PACKETS DETECTED IN THIS BLOCK.</p>';
};

function renderRoomTags() {
    const container = document.getElementById('room-tags');
    const rooms = [...new Set(allStories.filter(s => s.blockId === activeBlockId).map(s => s.roomName))];
    container.innerHTML = rooms.map(room => `
        <button onclick="selectRoom('${room}')" 
                class="mono px-10 py-4 border-b-2 transition-all ${activeRoomName === room ? 'text-gold border-gold' : 'text-white/10 border-transparent hover:text-white/40'}">
            ${room}
        </button>
    `).join('');
}

function generateUID(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(8, '0').toUpperCase();
}

window.selectRoom = (roomName) => {
    activeRoomName = roomName;
    renderRoomTags();
    const stories = allStories.filter(s => s.blockId === activeBlockId && s.roomName === activeRoomName);
    const display = document.getElementById('story-display');

    display.innerHTML = stories.map(story => `
        <div class="story-card reveal-text">
            <div class="flex items-center gap-3 mb-6">
                <div class="w-1.5 h-1.5 bg-gold rounded-full"></div>
                <div class="mono opacity-20 italic">REGISTRY_ENTRY // ${story.timestamp.split(' ')[0]}</div>
            </div>
            <div class="story-content italic">"${story.content}"</div>
            <div class="flex items-center justify-between border-t border-white/5 pt-8">
                <div class="serif text-xl font-bold opacity-80">${story.author}</div>
                <div class="mono text-[10px] opacity-10">UID: ${generateUID(story.email + story.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

window.goBack = () => {
    document.getElementById('block-grid').classList.remove('hidden');
    document.getElementById('room-view').classList.add('hidden');
    activeBlockId = null;
    activeRoomName = null;
};

init();
