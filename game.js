// --- ESCAPE THE MANSION 2D - KOMPLETAN KOD (FIXED MAP 4 SPAWNS & WALL BUG) ---

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const TILE = 45;

let selectedMode = 'easy';
let selectedMapName = 'Map 1';

let savedFPS = parseInt(localStorage.getItem('game_fps')) || 60;
let targetFPS = savedFPS;
let fpsInterval = 1000 / targetFPS;
let then = 0;
let animFrameId = null;

let player = {
    x: 90, y: 135, size: 20, speed: 2.6,
    keysCollected: 0,
    hasBlueKey: false,
    hasPurpleKey: false,
    hasEndKey: false
};

let enemies = [];
let keysList = [];
let lasersList = [];
let exitDoor = { x: 0, y: 0, width: 45, height: 45 };
let currentMap = [];
let msgTimeout = null;

// MAPA 1 DATA
const map1 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,1,1,1,0,0,1],
    [1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,0,0,1,1,1,1,0,1,0,0,1,1,1,1,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,1,1,1,1,1,1,0,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const enemySpawnsMap1 = [
    { x: 760, y: 135 },
    { x: 1200, y: 540 },
    { x: 400, y: 540 }
];

const globalWaypointsMap1 = [
    { c: 2, r: 2 },  { c: 17, r: 2 }, { c: 32, r: 2 },
    { c: 32, r: 9 }, { c: 17, r: 9 }, { c: 2, r: 9 },
    { c: 2, r: 14 }, { c: 17, r: 14 }, { c: 32, r: 14 }
];

// MAPA 2 DATA
const map2 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1],
    [1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,0,0,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,0,0,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,1,1,1,0,0,0,1],
    [1,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,1,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const enemySpawnsMap2 = [
    { x: 13 * TILE + 22, y: 14 * TILE + 22 },
    { x: 26 * TILE + 22, y: 14 * TILE + 22 },
    { x: 38 * TILE + 22, y: 14 * TILE + 22 },
    { x: 50 * TILE + 22, y: 14 * TILE + 22 }
];

const globalWaypointsMap2 = [
    { c: 2, r: 14 },  { c: 10, r: 14 }, { c: 22, r: 14 }, { c: 33, r: 14 }, { c: 45, r: 14 }, { c: 53, r: 14 },
    { c: 53, r: 9 },  { c: 53, r: 2 },
    { c: 45, r: 2 },  { c: 33, r: 2 },  { c: 22, r: 2 },  { c: 10, r: 2 },  { c: 2, r: 2 },
    { c: 2, r: 9 }
];

// MAPA 3 DATA
const map3 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1],
    [1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,0,0,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,0,0,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1,0,0,0,1,1,1,1,0,0,0,1],
    [1,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,1,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const enemySpawnsMap3 = [
    { x: 18 * TILE + 22, y: 1 * TILE + 22 },
    { x: 30 * TILE + 22, y: 9 * TILE + 22 },
    { x: 42 * TILE + 22, y: 1 * TILE + 22 }
];

const globalWaypointsMap3 = [
    { c: 2, r: 2 },   { c: 17, r: 2 },  { c: 29, r: 2 },  { c: 41, r: 2 },  { c: 53, r: 2 },
    { c: 53, r: 9 },  { c: 41, r: 9 },  { c: 29, r: 9 },  { c: 17, r: 9 },  { c: 2, r: 9 },
    { c: 2, r: 14 },  { c: 14, r: 14 }, { c: 26, r: 14 }, { c: 38, r: 14 }, { c: 53, r: 14 }
];

const LASERS_MAP3 = [
    { x: 10 * TILE + 15, y: 2 * TILE, w: 10, h: TILE },
    { x: 22 * TILE + 15, y: 2 * TILE, w: 10, h: TILE },
    { x: 34 * TILE + 15, y: 2 * TILE, w: 10, h: TILE },
    { x: 5 * TILE,  y: 14 * TILE + 15, w: TILE, h: 10 },
    { x: 25 * TILE, y: 14 * TILE + 15, w: TILE, h: 10 },
    { x: 45 * TILE, y: 14 * TILE + 15, w: TILE, h: 10 }
];

// MAPA 4 DATA 
const map4 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1,0,0,0,0,1],
    [1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,1,1,1,1,0,1,0,0,1,1,1,1,0,1,0,0,1,1,1,1,0,1,0,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,1,1,0,1,1,0,1,1,1,1,1,1,0,0,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,0,0,1,0,0,1,0,0,0,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const enemySpawnsMap4 = [
    { c: 16, r: 8 },
    { c: 27, r: 14 },
    { c: 32, r: 8 }
];

const globalWaypointsMap4 = [
    { c: 2, r: 2 },   { c: 16, r: 2 },  { c: 28, r: 2 },  { c: 32, r: 2 },
    { c: 32, r: 9 },  { c: 28, r: 9 },  { c: 16, r: 9 },  { c: 2, r: 9 },
    { c: 2, r: 14 },  { c: 16, r: 14 }, { c: 30, r: 14 }
];

const KEY_LOCATIONS = {
    'Map 1': {
        'easy':    [{ c: 17, r: 8 }],
        'normal':  [{ c: 17, r: 2 }],
        'hard':    [{ c: 17, r: 14 }],
        'extreme': [{ c: 7,  r: 14 }]
    },
    'Map 2': {
        'easy':    [{ c: 13, r: 2 }, { c: 28, r: 2 }, { c: 42, r: 2 }],
        'normal':  [{ c: 4,  r: 2 }, { c: 24, r: 2 }, { c: 47, r: 2 }],
        'hard':    [{ c: 12, r: 14 }, { c: 35, r: 14 }, { c: 51, r: 14 }],
        'extreme': [{ c: 4,  r: 14 }, { c: 24, r: 14 }, { c: 51, r: 2 }]
    },
    'Map 3': {
        'easy':    [{ c: 13, r: 2 }, { c: 28, r: 2 }, { c: 42, r: 2 }, { c: 51, r: 2 }],
        'normal':  [{ c: 4,  r: 2 }, { c: 24, r: 2 }, { c: 47, r: 2 }, { c: 14, r: 10 }],
        'hard':    [{ c: 14, r: 10 }, { c: 35, r: 10 }, { c: 51, r: 10 }, { c: 24, r: 10 }],
        'extreme': [{ c: 4,  r: 10 }, { c: 24, r: 10 }, { c: 51, r: 2 },  { c: 35, r: 10 }]
    },
    'Map 4': {
        'easy':    [{ c: 4, r: 14, type: 'purple' }, { c: 16, r: 7, type: 'blue' }, { c: 32, r: 2, type: 'end' }],
        'normal':  [{ c: 4, r: 14, type: 'purple' }, { c: 16, r: 7, type: 'blue' }, { c: 32, r: 2, type: 'end' }],
        'hard':    [{ c: 4, r: 14, type: 'purple' }, { c: 16, r: 7, type: 'blue' }, { c: 32, r: 2, type: 'end' }],
        'extreme': [{ c: 4, r: 14, type: 'purple' }, { c: 16, r: 7, type: 'blue' }, { c: 32, r: 2, type: 'end' }]
    }
};

let camera = { x: 0, y: 0 };
let input = { up: false, down: false, left: false, right: false };
let isRunning = false;
let controlsInitialized = false;

document.addEventListener("DOMContentLoaded", () => {
    selectFPS(targetFPS);
    updateStarsUI();

    window.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });

    window.addEventListener('gesturestart', (e) => {
        e.preventDefault();
    }, { passive: false });
});

function toggleFullscreen() {
    let elem = document.documentElement;
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    } else {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
}

document.addEventListener('fullscreenchange', updateFsButton);
document.addEventListener('webkitfullscreenchange', updateFsButton);

function updateFsButton() {
    const btn = document.getElementById('fs-btn');
    if (!btn) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        btn.innerText = '✖';
    } else {
        btn.innerText = 'fullscreen ⛶';
    }
}

function getTotalStars() {
    const maps = ['Map 1', 'Map 2', 'Map 3', 'Map 4'];
    const modes = ['easy', 'normal', 'hard', 'extreme'];
    let count = 0;
    maps.forEach(m => {
        modes.forEach(mode => {
            if (localStorage.getItem(`win_${m}_${mode}`) === 'true') count++;
        });
    });
    return count;
}

function updateStarsUI() {
    const totalStars = getTotalStars();
    const hud = document.getElementById('total-stars-hud');
    if (hud) hud.innerText = `Total Stars: ⭐ ${totalStars}`;

    const map2Btn = document.getElementById('map2-btn');
    if (map2Btn) {
        if (totalStars >= 3) {
            map2Btn.classList.remove('disabled');
            map2Btn.innerText = 'MAP 2 (LONG)';
        } else {
            map2Btn.classList.add('disabled');
            map2Btn.innerText = 'MAP 2 (3 ⭐)';
        }
    }

    const map3Btn = document.getElementById('map3-btn');
    if (map3Btn) {
        if (totalStars >= 6) {
            map3Btn.classList.remove('disabled');
            map3Btn.innerText = 'MAP 3 (LASER)';
        } else {
            map3Btn.classList.add('disabled');
            map3Btn.innerText = 'MAP 3 (LASER) (6 ⭐)';
        }
    }

    const map4Btn = document.getElementById('map4-btn');
    if (map4Btn) {
        if (totalStars >= 10) {
            map4Btn.classList.remove('disabled');
            map4Btn.innerText = 'MAP 4 (LABYRINTH)';
        } else {
            map4Btn.classList.add('disabled');
            map4Btn.innerText = 'MAP 4 (LABYRINTH) (10 ⭐)';
        }
    }

    const modes = ['easy', 'normal', 'hard', 'extreme'];
    modes.forEach(mode => {
        const hasWon = localStorage.getItem(`win_${selectedMapName}_${mode}`);
        const starEl = document.getElementById(`star-${mode}`);
        if (starEl) {
            if (hasWon === 'true') starEl.classList.add('visible');
            else starEl.classList.remove('visible');
        }
    });
}

function openScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function selectMap(mapName) {
    if (mapName === 'Map 2' && getTotalStars() < 3) {
        alert("You need at least 3 Stars to unlock MAP 2!");
        return;
    }
    if (mapName === 'Map 3' && getTotalStars() < 6) {
        alert("You need at least 6 Stars to unlock MAP 3!");
        return;
    }
    if (mapName === 'Map 4' && getTotalStars() < 10) {
        alert("You need at least 10 Stars to unlock MAP 4!");
        return;
    }
    selectedMapName = mapName;
    document.getElementById('selected-map-title').innerText = mapName.toUpperCase();
    updateStarsUI();
    openScreen('difficulty-screen');
}

function selectDifficulty(mode) {
    selectedMode = mode;
    document.querySelectorAll('.mode-btn[id^="m-"]').forEach(btn => btn.classList.remove('selected'));
    document.getElementById(`m-${mode}`).classList.add('selected');
}

function selectFPS(fps) {
    targetFPS = fps;
    fpsInterval = 1000 / targetFPS;
    localStorage.setItem('game_fps', fps);

    document.querySelectorAll('.mode-btn[id^="fps-"]').forEach(btn => btn.classList.remove('selected'));
    const btn = document.getElementById(`fps-${fps}`);
    if (btn) btn.classList.add('selected');
}

function quitGame() {
    if (confirm("Are you sure you want to quit?")) {
        window.close();
        alert("You can now close this tab/app.");
    }
}

function initEnemies() {
    enemies = [];
    let count = 1;
    let walkSpeed = 1.0;
    let chaseSpeed = 1.15;
    let sniffTime = 2500;
    let stopTime = 2500;

    if (selectedMode === 'easy') {
        count = 1; walkSpeed = 0.9; chaseSpeed = 1.15;
    } else if (selectedMode === 'normal') {
        count = (selectedMapName !== 'Map 1') ? 2 : 1;
        walkSpeed = 1.1; chaseSpeed = 1.35;
    } else if (selectedMode === 'hard') {
        count = (selectedMapName !== 'Map 1') ? 3 : 2;
        walkSpeed = 1.25; chaseSpeed = 1.55;
        sniffTime = 1500; stopTime = 1500;
    } else if (selectedMode === 'extreme') {
        count = (selectedMapName !== 'Map 1') ? 4 : 3;
        walkSpeed = 1.45; chaseSpeed = 1.85;
        sniffTime = 700; stopTime = 1200;
    }

    if (selectedMapName === 'Map 3' || selectedMapName === 'Map 4') {
        if (selectedMode === 'easy') count = 1;
        else if (selectedMode === 'normal') count = 2;
        else if (selectedMode === 'hard') count = 3;
        else if (selectedMode === 'extreme') count = 3;
    }

    document.getElementById('diff-hud').innerText = `${selectedMapName} | ${selectedMode.toUpperCase()} (${targetFPS} FPS)`;

    let rawSpawns = enemySpawnsMap1;
    if (selectedMapName === 'Map 2') rawSpawns = enemySpawnsMap2;
    else if (selectedMapName === 'Map 3') rawSpawns = enemySpawnsMap3;
    else if (selectedMapName === 'Map 4') rawSpawns = enemySpawnsMap4;

    let waypoints = globalWaypointsMap1;
    if (selectedMapName === 'Map 2') waypoints = globalWaypointsMap2;
    else if (selectedMapName === 'Map 3') waypoints = globalWaypointsMap3;
    else if (selectedMapName === 'Map 4') waypoints = globalWaypointsMap4;

    for (let i = 0; i < count; i++) {
        let spawnData = rawSpawns[i % rawSpawns.length];
        let spawnX, spawnY;

        if (selectedMapName === 'Map 4' && spawnData.c !== undefined) {
            spawnX = spawnData.c * TILE + TILE / 2;
            spawnY = spawnData.r * TILE + TILE / 2;
        } else {
            spawnX = spawnData.x;
            spawnY = spawnData.y;
        }

        let startIndex = Math.floor((waypoints.length / count) * i);
        enemies.push({
            x: spawnX, y: spawnY, size: 22,
            walkSpeed: walkSpeed,
            chaseSpeed: chaseSpeed,
            sniffTime: sniffTime,
            stopTime: stopTime,
            speed: walkSpeed,
            state: 'patrol',
            patrolIndex: startIndex,
            targetX: spawnX, targetY: spawnY,
            lastKnownX: null, lastKnownY: null,
            lostSightTime: 0
        });
    }
}

function setupControls() {
    if (controlsInitialized) return;
    window.addEventListener('keydown', e => handleKey(e.key.toLowerCase(), true));
    window.addEventListener('keyup', e => handleKey(e.key.toLowerCase(), false));

    bindTouch('btn-w', 'up'); 
    bindTouch('btn-s', 'down');
    bindTouch('btn-a', 'left'); 
    bindTouch('btn-r', 'right');
    controlsInitialized = true;
}

function handleKey(k, s) {
    if (k==='w'||k==='arrowup') input.up = s;
    if (k==='s'||k==='arrowdown') input.down = s;
    if (k==='a'||k==='arrowleft') input.left = s;
    if (k==='d'||k==='arrowright') input.right = s;
}

function bindTouch(id, dir) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = (e) => { e.preventDefault(); input[dir] = true; };
    const end = (e) => { e.preventDefault(); input[dir] = false; };
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('touchend', end, { passive: false });
    el.addEventListener('mousedown', start);
    el.addEventListener('mouseup', end);
    el.addEventListener('mouseleave', end);
}

function isWall(x, y) {
    let c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    if (r < 0 || r >= currentMap.length || c < 0 || c >= currentMap[0].length) return true;
    return currentMap[r][c] === 1;
}

function checkCollision(nx, ny, s) {
    let r = s / 2;
    return isWall(nx - r, ny - r) || isWall(nx + r, ny - r) ||
           isWall(nx - r, ny + r) || isWall(nx + r, ny + r);
}

function hasLineOfSight(x1, y1, x2, y2) {
    let dist = Math.hypot(x2 - x1, y2 - y1);
    let steps = Math.floor(dist / 8);
    if (steps === 0) return true;
    let dx = (x2 - x1) / steps;
    let dy = (y2 - y1) / steps;
    let currX = x1, currY = y1;
    for (let i = 0; i < steps; i++) {
        if (isWall(currX, currY)) return false;
        currX += dx;
        currY += dy;
    }
    return true;
}

function showMsg(t) {
    const m = document.getElementById('msg');
    m.innerText = t; 
    m.style.display = 'block';
    if (msgTimeout) clearTimeout(msgTimeout);
    msgTimeout = setTimeout(() => m.style.display = 'none', 2000);
}

function findPath(startC, startR, targetC, targetR) {
    let cols = currentMap[0].length, rows = currentMap.length;
    if (startC < 0 || startC >= cols || startR < 0 || startR >= rows) return [];
    if (targetC < 0 || targetC >= cols || targetR < 0 || targetR >= rows) return [];
    if (currentMap[targetR][targetC] === 1) return [];

    let queue = [[startC, startR]];
    let visited = Array.from({length: rows}, () => Array(cols).fill(false));
    let parent = Array.from({length: rows}, () => Array(cols).fill(null));

    visited[startR][startC] = true;
    let dirs = [ [0,-1], [0,1], [-1,0], [1,0] ];
    let reached = false;

    while (queue.length > 0) {
        let [c, r] = queue.shift();
        if (c === targetC && r === targetR) {
            reached = true;
            break;
        }
        for (let [dc, dr] of dirs) {
            let nc = c + dc, nr = r + dr;
            if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
                if (currentMap[nr][nc] === 0 && !visited[nr][nc]) {
                    visited[nr][nc] = true;
                    parent[nr][nc] = [c, r];
                    queue.push([nc, nr]);
                }
            }
        }
    }

    if (!reached) return [];

    let path = [];
    let curr = [targetC, targetR];
    while (curr) {
        path.push({ x: curr[0] * TILE + TILE/2, y: curr[1] * TILE + TILE/2 });
        curr = parent[curr[1]][curr[0]];
    }
    return path.reverse();
}

function getClosestWaypointIndex(enemyX, enemyY, waypoints) {
    let closestDist = Infinity;
    let closestIndex = 0;
    for (let i = 0; i < waypoints.length; i++) {
        let wpX = waypoints[i].c * TILE + TILE / 2;
        let wpY = waypoints[i].r * TILE + TILE / 2;
        let d = Math.hypot(enemyX - wpX, enemyY - wpY);
        if (d < closestDist) {
            closestDist = d;
            closestIndex = i;
        }
    }
    return closestIndex;
}

function updateAI() {
    let route = globalWaypointsMap1;
    if (selectedMapName === 'Map 2') route = globalWaypointsMap2;
    else if (selectedMapName === 'Map 3') route = globalWaypointsMap3;
    else if (selectedMapName === 'Map 4') route = globalWaypointsMap4;

    let now = Date.now();
    let isPlayerMoving = input.up || input.down || input.left || input.right;

    for (let granny of enemies) {
        let distToPlayer = Math.hypot(player.x - granny.x, player.y - granny.y);
        let canSeePlayer = (distToPlayer < TILE * 8.5) && hasLineOfSight(granny.x, granny.y, player.x, player.y);

        let grannyC = Math.floor(granny.x / TILE);
        let grannyR = Math.floor(granny.y / TILE);

        if (canSeePlayer) {
            granny.state = 'chase';
            granny.speed = granny.chaseSpeed;
            granny.lastKnownX = player.x;
            granny.lastKnownY = player.y;
            granny.lostSightTime = 0;

            let playerC = Math.floor(player.x / TILE);
            let playerR = Math.floor(player.y / TILE);

            let p = findPath(grannyC, grannyR, playerC, playerR);
            if (p.length > 1) {
                granny.targetX = p[1].x;
                granny.targetY = p[1].y;
            } else {
                granny.targetX = player.x;
                granny.targetY = player.y;
            }
        }
        else if (granny.state === 'chase' || granny.state === 'search') {
            granny.state = 'search';

            if (!granny.lostSightTime) {
                granny.lostSightTime = now;
            }

            let timeSinceLost = now - granny.lostSightTime;
            let effectiveStopTime = granny.stopTime;

            if (timeSinceLost < granny.sniffTime) {
                granny.speed = granny.walkSpeed * 1.0;
                let playerC = Math.floor(player.x / TILE);
                let playerR = Math.floor(player.y / TILE);

                let p = findPath(grannyC, grannyR, playerC, playerR);
                if (p.length > 1) {
                    granny.targetX = p[1].x;
                    granny.targetY = p[1].y;
                } else {
                    granny.targetX = player.x;
                    granny.targetY = player.y;
                }
            }
            else if (effectiveStopTime > 0 && timeSinceLost >= granny.sniffTime && timeSinceLost < (granny.sniffTime + effectiveStopTime)) {
                granny.speed = 0;
                granny.targetX = granny.x;
                granny.targetY = granny.y;

                if (isPlayerMoving && distToPlayer < TILE * 9) {
                    granny.state = 'chase';
                    granny.speed = granny.chaseSpeed;
                    granny.lastKnownX = player.x;
                    granny.lastKnownY = player.y;
                    granny.lostSightTime = 0;
                }
            }
            else {
                granny.state = 'patrol';
                granny.lostSightTime = 0;
                granny.patrolIndex = getClosestWaypointIndex(granny.x, granny.y, route);
            }
        }
        else {
            granny.speed = granny.walkSpeed;
            let wp = route[granny.patrolIndex % route.length];

            let p = findPath(grannyC, grannyR, wp.c, wp.r);
            if (p.length > 1) {
                granny.targetX = p[1].x;
                granny.targetY = p[1].y;
            } else {
                granny.targetX = wp.c * TILE + TILE/2;
                granny.targetY = wp.r * TILE + TILE/2;
            }

            let distToWp = Math.hypot(granny.x - (wp.c * TILE + TILE/2), granny.y - (wp.r * TILE + TILE/2));
            if (distToWp < 30) {
                granny.patrolIndex = (granny.patrolIndex + 1) % route.length;
            }
        }

        let gdx = granny.targetX - granny.x;
        let gdy = granny.targetY - granny.y;
        let distToTarget = Math.hypot(gdx, gdy);

        if (distToTarget > 2 && granny.speed > 0) {
            let vx = (gdx / distToTarget) * granny.speed;
            let vy = (gdy / distToTarget) * granny.speed;

            if (!checkCollision(granny.x + vx, granny.y, granny.size)) granny.x += vx;
            if (!checkCollision(granny.x, granny.y + vy, granny.size)) granny.y += vy;
        }

        if (distToPlayer < (player.size/2 + granny.size/2)) {
            endGame(false, "YOU WERE CAUGHT!");
            return;
        }
    }
}

function getNeededKeys() {
    if (selectedMapName === 'Map 4') return 1;
    if (selectedMapName === 'Map 3') return 4;
    if (selectedMapName === 'Map 2') return 3;
    return 1;
}

function update(now) {
    if (!isRunning) return;

    animFrameId = requestAnimationFrame(update);
    let elapsed = now - then;

    if (elapsed > fpsInterval) {
        then = now - (elapsed % fpsInterval);

        let dx = 0, dy = 0;
        if (input.up) dy -= player.speed;
        if (input.down) dy += player.speed;
        if (input.left) dx -= player.speed;
        if (input.right) dx += player.speed;

        if (dx !== 0 && dy !== 0) {
            dx *= 0.7071;
            dy *= 0.7071;
        }

        if (dx !== 0 && !checkCollision(player.x + dx, player.y, player.size)) player.x += dx;
        if (dy !== 0 && !checkCollision(player.x, player.y + dy, player.size)) player.y += dy;

        camera.x = player.x - canvas.width / 2;
        camera.y = player.y - canvas.height / 2;

        if (camera.x < 0) camera.x = 0;
        if (camera.y < 0) camera.y = 0;
        let maxCamX = (currentMap[0].length * TILE) - canvas.width;
        let maxCamY = (currentMap.length * TILE) - canvas.height;
        if (camera.x > maxCamX) camera.x = maxCamX;
        if (camera.y > maxCamY) camera.y = maxCamY;

        keysList.forEach(k => {
            if (!k.pickedUp) {
                let keyDist = Math.hypot(player.x - k.x, player.y - k.y);
                if (keyDist < 25) {
                    if (selectedMapName === 'Map 4') {
                        if (k.type === 'purple') {
                            k.pickedUp = true;
                            player.hasPurpleKey = true;
                            showMsg("GOT PURPLE KEY! Now go to Middle Room.");
                        } else if (k.type === 'blue') {
                            if (player.hasPurpleKey) {
                                k.pickedUp = true;
                                player.hasBlueKey = true;
                                showMsg("GOT BLUE KEY! Now go to Blue Room on Start.");
                            } else {
                                showMsg("Need Purple Key first!");
                            }
                        } else if (k.type === 'end') {
                            if (player.hasBlueKey) {
                                k.pickedUp = true;
                                player.hasEndKey = true;
                                player.keysCollected++;
                                showMsg("GOT END KEY! Escape to the door!");
                            } else {
                                showMsg("Need Blue Key first!");
                            }
                        }
                    } else {
                        let needed = getNeededKeys();
                        k.pickedUp = true;
                        player.keysCollected++;
                        document.getElementById('inv-hud').innerText = `Inventory: Keys (${player.keysCollected}/${needed}) 🔑`;
                        if (player.keysCollected >= needed) {
                            showMsg("ALL KEYS COLLECTED! ESCAPE NOW!");
                        } else {
                            showMsg(`GOT KEY! (${player.keysCollected}/${needed})`);
                        }
                    }
                }
            }
        });

        if (selectedMapName === 'Map 3') {
            let pr = player.size / 2;
            for (let l of lasersList) {
                if (player.x + pr > l.x && player.x - pr < l.x + l.w &&
                    player.y + pr > l.y && player.y - pr < l.y + l.h) {
                    endGame(false, "KILLED BY LASER!");
                    return;
                }
            }
        }

        let doorDist = Math.hypot(player.x - (exitDoor.x + exitDoor.width/2), player.y - (exitDoor.y + exitDoor.height/2));
        if (doorDist < 30) {
            let needed = getNeededKeys();
            if (player.keysCollected >= needed) {
                endGame(true);
                return;
            } else {
                showMsg("Door is locked! Find End Key.");
            }
        }

        updateAI();
        draw();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    for (let r = 0; r < currentMap.length; r++) {
        for (let c = 0; c < currentMap[0].length; c++) {
            let x = c * TILE, y = r * TILE;
            if (currentMap[r][c] === 1) {
                ctx.fillStyle = '#222'; ctx.fillRect(x, y, TILE, TILE);
                ctx.strokeStyle = '#333'; ctx.strokeRect(x, y, TILE, TILE);
            } else {
                ctx.fillStyle = '#0e0e0e'; ctx.fillRect(x, y, TILE, TILE);
            }
        }
    }

    if (selectedMapName === 'Map 3') {
        let pulse = Math.sin(Date.now() / 150) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(153, 0, 255, ${pulse})`;
        ctx.shadowColor = '#9900ff';
        ctx.shadowBlur = 12;
        lasersList.forEach(l => {
            ctx.fillRect(l.x, l.y, l.w, l.h);
        });
        ctx.shadowBlur = 0;
    }

    keysList.forEach(k => {
        if (!k.pickedUp) {
            if (k.type === 'purple') ctx.fillStyle = '#a020f0';
            else if (k.type === 'blue') ctx.fillStyle = '#0000ff';
            else if (k.type === 'end') ctx.fillStyle = '#00ffcc';
            else ctx.fillStyle = '#ffea00';

            ctx.beginPath(); ctx.arc(k.x, k.y, k.size/2, 0, Math.PI*2); ctx.fill();
        }
    });

    let needed = getNeededKeys();
    ctx.fillStyle = (player.keysCollected >= needed) ? '#44ff44' : '#8B4513';
    ctx.fillRect(exitDoor.x, exitDoor.y, exitDoor.width, exitDoor.height);

    ctx.fillStyle = '#00aaff';
    ctx.beginPath(); ctx.arc(player.x, player.y, player.size/2, 0, Math.PI*2); ctx.fill();

    for (let granny of enemies) {
        if (granny.state === 'chase') {
            ctx.fillStyle = '#ff0000';
        } else if (granny.state === 'search') {
            ctx.fillStyle = '#ff8800';
        } else {
            ctx.fillStyle = '#990000';
        }
        ctx.beginPath(); ctx.arc(granny.x, granny.y, granny.size/2, 0, Math.PI*2); ctx.fill();
    }

    let grad = ctx.createRadialGradient(player.x, player.y, 40, player.x, player.y, 350);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = grad;
    ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);

    ctx.restore();
}

function resetState() {
    player.x = 90;
    player.y = 135;
    player.keysCollected = 0;
    player.hasBlueKey = false;
    player.hasPurpleKey = false;
    player.hasEndKey = false;
    input = { up: false, down: false, left: false, right: false };

    if (selectedMapName === 'Map 4') {
        currentMap = map4;
        lasersList = [];
        exitDoor = { x: 33 * TILE, y: 14 * TILE, width: 45, height: 45 };
        document.getElementById('inv-hud').innerText = "Inventory: Find Purple Key";
    } else if (selectedMapName === 'Map 3') {
        currentMap = map3;
        lasersList = LASERS_MAP3;
        exitDoor = { x: 53 * TILE, y: 14 * TILE, width: 45, height: 45 };
        document.getElementById('inv-hud').innerText = "Inventory: Keys (0/4)";
    } else if (selectedMapName === 'Map 2') {
        currentMap = map2;
        lasersList = [];
        exitDoor = { x: 53 * TILE, y: 14 * TILE, width: 45, height: 45 };
        document.getElementById('inv-hud').innerText = "Inventory: Keys (0/3)";
    } else {
        currentMap = map1;
        lasersList = [];
        exitDoor = { x: 33 * TILE, y: 15 * TILE, width: 45, height: 45 };
        document.getElementById('inv-hud').innerText = "Inventory: Empty";
    }

    let locs = KEY_LOCATIONS[selectedMapName][selectedMode] || [];

    keysList = locs.map(l => {
        let c = l.c;
        let r = l.r;
        
        if (currentMap[r] && currentMap[r][c] === 1) {
            let found = false;
            for (let dr = -2; dr <= 2 && !found; dr++) {
                for (let dc = -2; dc <= 2 && !found; dc++) {
                    let nr = r + dr;
                    let nc = c + dc;
                    if (currentMap[nr] && currentMap[nr][nc] === 0) {
                        r = nr;
                        c = nc;
                        found = true;
                    }
                }
            }
        }

        return {
            x: c * TILE + TILE/2, 
            y: r * TILE + TILE/2, 
            size: 16, 
            pickedUp: false, 
            type: l.type
        };
    });
}

function startGame() {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    resetState();
    initEnemies();
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    setupControls();
    isRunning = true;
    then = performance.now();
    animFrameId = requestAnimationFrame(update);
}

function resetGame() {
    startGame();
}

function endGame(win, reason = "YOU WERE CAUGHT!") {
    isRunning = false;
    if (animFrameId) cancelAnimationFrame(animFrameId);
    if (win) {
        localStorage.setItem(`win_${selectedMapName}_${selectedMode}`, 'true');
        updateStarsUI();
        document.getElementById('win-screen').classList.remove('hidden');
    } else {
        document.getElementById('lose-msg').innerText = reason;
        document.getElementById('lose-screen').classList.remove('hidden');
    }
}
