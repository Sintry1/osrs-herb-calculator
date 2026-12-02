// OSRS Herb Profit Calculator - Mobile App
// Main JavaScript file

// Constants
const API_URL = 'https://prices.runescape.wiki/api/v1/osrs/latest';
const BASE_HARVEST_LIVES = 3;

// Herb data: [name, seed_id, grimy_id, clean_id, unf_potion_id, lowCTS, highCTS]
const HERB_DATA = [
    ['Guam', 5291, 199, 249, 91, 25, 80],
    ['Marrentill', 5292, 201, 251, 93, 28, 80],
    ['Tarromin', 5293, 203, 253, 95, 31, 80],
    ['Harralander', 5294, 205, 255, 97, 36, 80],
    ['Ranarr', 5295, 207, 257, 99, 39, 80],
    ['Toadflax', 5296, 3049, 2998, 3002, 43, 80],
    ['Irit', 5297, 209, 259, 101, 46, 80],
    ['Avantoe', 5298, 211, 261, 103, 50, 80],
    ['Kwuarm', 5299, 213, 263, 105, 54, 80],
    ['Snapdragon', 5300, 3051, 3000, 3004, 57, 80],
    ['Huasca', 30088, 30094, 30097, 30100, 58, 80],
    ['Cadantine', 5301, 215, 265, 107, 60, 80],
    ['Lantadyme', 5302, 2485, 2481, 2483, 64, 80],
    ['Dwarf weed', 5303, 217, 267, 109, 67, 80],
    ['Torstol', 5304, 219, 269, 111, 71, 80]
];

// Direct, tradeable potion routes made from the 15 standard unfinished herb potions.
// [herb, potion, Herblore level, secondary, secondary ID, 3-dose/single output ID,
//  4-dose output ID, Prescription goggles eligible, dose-amulet eligible]
const POTION_RECIPES = [
    ['Guam', 'Attack potion', 3, 'Eye of newt', 221, 121, 2428, true, true],
    ['Marrentill', 'Antipoison', 5, 'Unicorn horn dust', 235, 175, 2446, true, true],
    ['Tarromin', 'Strength potion', 12, 'Limpwurt root', 225, 115, 113, true, true],
    ['Tarromin', 'Serum 207', 15, 'Ashes', 592, 3410, 3408, false, true],
    ['Harralander', 'Compost potion', 22, 'Volcanic ash', 21622, 6472, 6470, true, true],
    ['Harralander', 'Restore potion', 22, "Red spiders' eggs", 223, 127, 2430, true, true],
    ['Harralander', 'Energy potion', 26, 'Chocolate dust', 1975, 3010, 3008, true, true],
    ['Harralander', 'Combat potion', 36, 'Goat horn dust', 9736, 9741, 9739, true, true],
    ['Harralander', 'Goading potion', 54, 'Aldarium', 29993, 30140, 30137, true, true],
    ['Ranarr', 'Defence potion', 30, 'White berries', 239, 133, 2432, true, true],
    ['Ranarr', 'Prayer potion', 38, 'Snape grass', 231, 139, 2434, true, true],
    ['Toadflax', 'Agility potion', 34, "Toad's legs", 2152, 3034, 3032, true, true],
    ['Toadflax', 'Saradomin brew', 81, 'Crushed nest', 6693, 6687, 6685, true, true],
    ['Irit', 'Super attack', 45, 'Eye of newt', 221, 145, 2436, true, true],
    ['Irit', 'Superantipoison', 48, 'Unicorn horn dust', 235, 181, 2448, true, true],
    ['Avantoe', 'Fishing potion', 50, 'Snape grass', 231, 151, 2438, true, true],
    ['Avantoe', 'Super energy', 52, 'Mort myre fungus', 2970, 3018, 3016, true, true],
    ['Avantoe', 'Hunter potion', 53, 'Kebbit teeth dust', 10111, 10000, 9998, true, true],
    ['Kwuarm', 'Super strength', 55, 'Limpwurt root', 225, 157, 2440, true, true],
    ['Kwuarm', 'Weapon poison', 60, 'Dragon scale dust', 241, 187, null, true, false],
    ['Huasca', 'Prayer regeneration potion', 58, 'Aldarium', 29993, 30128, 30125, true, true],
    ['Snapdragon', 'Super restore', 63, "Red spiders' eggs", 223, 3026, 3024, true, true],
    ['Cadantine', 'Super defence', 66, 'White berries', 239, 163, 2442, true, true],
    ['Lantadyme', 'Antifire potion', 69, 'Dragon scale dust', 241, 2454, 2452, true, true],
    ['Lantadyme', 'Magic potion', 76, 'Potato cactus', 3138, 3042, 3040, true, true],
    ['Dwarf weed', 'Ranging potion', 72, 'Wine of zamorak', 245, 169, 2444, true, true],
    ['Dwarf weed', 'Ancient brew', 85, 'Nihil dust', 26368, 26342, 26340, true, true],
    ['Dwarf weed', 'Menaphite remedy', 88, 'Lily of the sands', 27272, 27205, 27202, true, true],
    ['Torstol', 'Zamorak brew', 78, 'Jangerberries', 247, 189, 2450, true, true]
];

// Super combat potions are handled separately because they consume three finished
// 4-dose super potions plus a clean Torstol or Torstol potion (unf).
const SUPER_COMBAT_RECIPE = {
    herb: 'Torstol',
    potionName: 'Super combat potion',
    level: 90,
    componentIds: [2436, 2440, 2442], // Super attack/strength/defence(4)
    outputId: 12695
};

// Herblore processing
const ZAHUR_FEE = 200;          // gp per herb cleaned, and per unfinished potion made
const VIAL_OF_WATER_ID = 227;   // Required for every unfinished potion, however it is made
const AMULET_OF_CHEMISTRY_ID = 21163;

// Coral data: [name, fragId, coralId, lowCTS, highCTS, protectionItemId, protectionQtyPerPatch]
const GIANT_SEAWEED_ID = 21504;
const CORAL_DATA = [
    ['Elkhorn coral', 31511, 31481,  100, 205, GIANT_SEAWEED_ID, 5],
    ['Pillar coral',  31513, 31484,   48, 205, 31481,            5],
    ['Umbral coral',  31515, 31487, -110, 205, 31484,            5],
];
const CORAL_HARVEST_LIVES = 4;
const CORAL_NUM_PATCHES = 2;

// Allotment data: [name, seedId, cropId, lowCTS, highCTS, levelReq, protItemId, protQtyPerPatch, protDesc]
// Note: CTS values are approximate estimates based on OSRS wiki data — verify against wiki if precision matters.
// protItemId = null means payment is in-kind with crops and not GE-tradeable in convenient form.
const ALLOTMENT_DATA = [
    ['Potato',       5318,  1942,  25,  80,  1, null,  0, 'N/A'],
    ['Onion',        5319,  1957,  25,  80,  5, null,  0, 'N/A'],
    ['Cabbage',      5324,  1965,  25,  80,  7, null,  0, 'N/A'],
    ['Tomato',       5322,  1982,  30, 100, 12, null,  0, 'N/A'],
    ['Sweetcorn',    5320,  5986,  40, 120, 20, 5931, 10, '10 Jute fibres'],
    ['Strawberry',   5323,  5504,  45, 133, 31, 5376,  1, '1 Basket of apples'],
    ['Watermelon',   5321,  5982,  55, 155, 47, 5763, 10, '10 Curry leaves'],
    ['Snape grass',  22879,  231,  65, 170, 61,  247,  5, '5 Jangerberries'],
];
const WHITE_LILY_SEED_ID = 22875; // Grown in flower patches to auto-protect adjacent allotments
const ALLOTMENT_BASE_LIVES = 3;

// Farming parameters (defaults)
let farmingParams = {
    level: 99,
    numPatches: 10, // Total patches
    runsPerDay: 6,  // How many runs the player does per day (max 18 — herbs grow every 80 min)
    compostType: 3, // 0=none, 1=compost, 2=super, 3=ultra
    magicSecateurs: true,
    farmingCape: true,
    attasSeed: true,
    coralProtection: true,
    // Diary bonuses
    kandarinDiaryBonus: 10, // 0, 10, 17, or 25 (None, Medium, Hard, Elite)
    kourendDiary: true, // Kourend & Kebos Hard completed
    // Who does the processing — each herb picks its own most profitable sale route
    zahurClean: false,  // Pay Zahur 200 gp per herb to clean it
    zahurPotion: false, // Pay Zahur 200 gp per unfinished potion
    // Protected patches (user-selectable)
    patches: {
        weiss: true,
        trollheim: true,
        harmony: true,
        hosidius: true,
        civitas: false
    },
    // Allotment parameters
    numAllotmentPatches: 9, // Standard areas: Falador, Ardougne, Catherby, Canifis, Port Phasmatys, Hosidius + more
    allotmentProtection: false, // Pay gardener per patch
    whiteLily: false,           // Grow white lily in flower patches (1 seed per 2 allotment patches)
    // Manual herb seed prices, keyed by herb name. A herb with no entry uses the live GE price.
    seedPriceOverrides: {},
    // Potion optimiser parameters
    potion: {
        herbloreLevel: 99,
        growOwnHerbs: true,
        buyUnfinished: true,
        zahurClean: false,
        zahurUnfinished: false,
        growOwnSecondaries: true,
        prescriptionGoggles: true,
        amulet: 'alchemist'
    }
};

// Persistence
const STORAGE_KEY = 'osrs_farming_params';

function saveParams() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(farmingParams));
}

function loadParams() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            // Merge saved values onto defaults to handle new keys added in future
            farmingParams = Object.assign({}, farmingParams, parsed, {
                patches: Object.assign({}, farmingParams.patches, parsed.patches || {}),
                potion: Object.assign({}, farmingParams.potion, parsed.potion || {}),
                seedPriceOverrides: Object.assign({}, parsed.seedPriceOverrides || {})
            });
        }
    } catch (e) {
        console.warn('Failed to load saved params:', e);
    }
}

function syncUIToParams() {
    farmingLevelInput.value = farmingParams.level;
    farmingLevelValue.textContent = farmingParams.level;
    numPatchesInput.value = farmingParams.numPatches;
    numPatchesValue.textContent = farmingParams.numPatches;
    runsPerDayInput.value = farmingParams.runsPerDay;
    runsPerDayValue.textContent = farmingParams.runsPerDay;
    compostTypeSelect.value = farmingParams.compostType;
    magicSecateursCheck.checked = farmingParams.magicSecateurs;
    farmingCapeCheck.checked = farmingParams.farmingCape;
    attasSeedCheck.checked = farmingParams.attasSeed;
    kandarinDiarySelect.value = farmingParams.kandarinDiaryBonus;
    kourendDiaryCheck.checked = farmingParams.kourendDiary;
    zahurCleanCheck.checked = farmingParams.zahurClean;
    zahurPotionCheck.checked = farmingParams.zahurPotion;
    syncZahurHint();
    patchWeissCheck.checked = farmingParams.patches.weiss;
    patchTrollheimCheck.checked = farmingParams.patches.trollheim;
    patchHarmonyCheck.checked = farmingParams.patches.harmony;
    patchHosidiusCheck.checked = farmingParams.patches.hosidius;
    patchCivitasCheck.checked = farmingParams.patches.civitas;
    document.getElementById('coralProtection').checked = farmingParams.coralProtection;
    document.getElementById('numAllotmentPatches').value = farmingParams.numAllotmentPatches;
    document.getElementById('numAllotmentPatchesValue').textContent = farmingParams.numAllotmentPatches;
    document.getElementById('allotmentProtection').checked = farmingParams.allotmentProtection;
    document.getElementById('whiteLily').checked = farmingParams.whiteLily;
    document.getElementById('herbloreLevel').value = farmingParams.potion.herbloreLevel;
    document.getElementById('herbloreLevelValue').textContent = farmingParams.potion.herbloreLevel;
    document.getElementById('potionGrowOwnHerbs').checked = farmingParams.potion.growOwnHerbs;
    document.getElementById('potionBuyUnfinished').checked = farmingParams.potion.buyUnfinished;
    document.getElementById('potionZahurClean').checked = farmingParams.potion.zahurClean;
    document.getElementById('potionZahurUnfinished').checked = farmingParams.potion.zahurUnfinished;
    document.getElementById('potionGrowOwnSecondaries').checked = farmingParams.potion.growOwnSecondaries;
    document.getElementById('prescriptionGoggles').checked = farmingParams.potion.prescriptionGoggles;
    document.getElementById('potionAmulet').value = farmingParams.potion.amulet;
}

// Global state
let priceData = {};
let herbsData = [];
let coralData = [];
let allotmentData = [];
let potionsData = [];
let currentSort = 'profit';
let activeTab = 'herbs';

// DOM Elements
const refreshBtn = document.getElementById('refreshBtn');
const statusText = document.getElementById('statusText');
const lastUpdated = document.getElementById('lastUpdated');
const loadingSpinner = document.getElementById('loadingSpinner');
const herbsContainer = document.getElementById('herbsContainer');
const coralContainer = document.getElementById('coralContainer');
const allotmentContainer = document.getElementById('allotmentContainer');
const potionsContainer = document.getElementById('potionsContainer');
const errorMessage = document.getElementById('errorMessage');
const sortSelect = document.getElementById('sortSelect');
const installPrompt = document.getElementById('installPrompt');
const installBtn = document.getElementById('installBtn');
const dismissInstall = document.getElementById('dismissInstall');

// Parameter controls
const toggleParamsBtn = document.getElementById('toggleParams');
const paramsContent = document.getElementById('paramsContent');
const toggleIcon = document.getElementById('toggleIcon');
const farmingLevelInput = document.getElementById('farmingLevel');
const farmingLevelValue = document.getElementById('farmingLevelValue');
const numPatchesInput = document.getElementById('numPatches');
const numPatchesValue = document.getElementById('numPatchesValue');
const runsPerDayInput = document.getElementById('runsPerDay');
const runsPerDayValue = document.getElementById('runsPerDayValue');
const compostTypeSelect = document.getElementById('compostType');
const magicSecateursCheck = document.getElementById('magicSecateurs');
const farmingCapeCheck = document.getElementById('farmingCape');
const attasSeedCheck = document.getElementById('attasSeed');
const kandarinDiarySelect = document.getElementById('kandarinDiary');
const kourendDiaryCheck = document.getElementById('kourendDiary');
const zahurCleanCheck = document.getElementById('zahurClean');
const zahurPotionCheck = document.getElementById('zahurPotion');
const zahurHint = document.getElementById('zahurHint');

// Patch checkboxes
const patchWeissCheck = document.getElementById('patchWeiss');
const patchTrollheimCheck = document.getElementById('patchTrollheim');
const patchHarmonyCheck = document.getElementById('patchHarmony');
const patchHosidiusCheck = document.getElementById('patchHosidius');
const patchCivitasCheck = document.getElementById('patchCivitas');

const patchesDisplay = document.getElementById('patchesDisplay');
const yieldDisplay = document.getElementById('yieldDisplay');
const formulaText = document.getElementById('formulaText');

// PWA Install prompt
let deferredPrompt;

// Event Listeners
refreshBtn.addEventListener('click', loadPrices);
sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    if (activeTab === 'herbs') {
        renderHerbs();
    } else if (activeTab === 'potions') {
        renderPotions();
    } else if (activeTab === 'coral') {
        renderCoral();
    } else {
        renderAllotments();
    }
});

// Parameter toggle
toggleParamsBtn.addEventListener('click', () => {
    paramsContent.classList.toggle('hidden');
    toggleIcon.classList.toggle('rotated');
});

// Parameter controls
farmingLevelInput.addEventListener('input', (e) => {
    farmingParams.level = parseInt(e.target.value);
    farmingLevelValue.textContent = e.target.value;
    updateCalculations();
});

numPatchesInput.addEventListener('input', (e) => {
    farmingParams.numPatches = parseInt(e.target.value);
    numPatchesValue.textContent = e.target.value;
    updateCalculations();
});

runsPerDayInput.addEventListener('input', (e) => {
    farmingParams.runsPerDay = parseInt(e.target.value);
    runsPerDayValue.textContent = e.target.value;
    updateCalculations();
});

compostTypeSelect.addEventListener('change', (e) => {
    farmingParams.compostType = parseInt(e.target.value);
    updateCalculations();
});

magicSecateursCheck.addEventListener('change', (e) => {
    farmingParams.magicSecateurs = e.target.checked;
    updateCalculations();
});

farmingCapeCheck.addEventListener('change', (e) => {
    farmingParams.farmingCape = e.target.checked;
    updateCalculations();
});

attasSeedCheck.addEventListener('change', (e) => {
    farmingParams.attasSeed = e.target.checked;
    updateCalculations();
});

kandarinDiarySelect.addEventListener('change', (e) => {
    farmingParams.kandarinDiaryBonus = parseInt(e.target.value);
    updateCalculations();
});

kourendDiaryCheck.addEventListener('change', (e) => {
    farmingParams.kourendDiary = e.target.checked;
    updateCalculations();
});

zahurCleanCheck.addEventListener('change', (e) => {
    farmingParams.zahurClean = e.target.checked;
    syncZahurHint();
    updateCalculations();
});

zahurPotionCheck.addEventListener('change', (e) => {
    farmingParams.zahurPotion = e.target.checked;
    syncZahurHint();
    updateCalculations();
});

// Patch selection listeners
patchWeissCheck.addEventListener('change', (e) => {
    farmingParams.patches.weiss = e.target.checked;
    updateCalculations();
});

patchTrollheimCheck.addEventListener('change', (e) => {
    farmingParams.patches.trollheim = e.target.checked;
    updateCalculations();
});

patchHarmonyCheck.addEventListener('change', (e) => {
    farmingParams.patches.harmony = e.target.checked;
    updateCalculations();
});

patchHosidiusCheck.addEventListener('change', (e) => {
    farmingParams.patches.hosidius = e.target.checked;
    updateCalculations();
});

patchCivitasCheck.addEventListener('change', (e) => {
    farmingParams.patches.civitas = e.target.checked;
    updateCalculations();
});

// Per-herb manual seed price. Applied on 'change' (blur / Enter) rather than every keystroke,
// since recalculating re-renders and re-sorts the cards.
herbsContainer.addEventListener('change', (e) => {
    const input = e.target.closest('.seed-price-input');
    if (input) setSeedPriceOverride(input.dataset.herb, input.value);
});

herbsContainer.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('seed-price-input')) {
        e.target.blur();
    }
});

// Keep focus in the input when the reset button is pressed, so the input's blur doesn't
// re-render the card (and remove the button) before the click lands.
herbsContainer.addEventListener('mousedown', (e) => {
    if (e.target.closest('.seed-price-reset')) e.preventDefault();
});

herbsContainer.addEventListener('click', (e) => {
    const reset = e.target.closest('.seed-price-reset');
    if (reset) setSeedPriceOverride(reset.dataset.herb, '');
});

// Tab navigation
document.getElementById('tabHerbs').addEventListener('click', () => switchTab('herbs'));
document.getElementById('tabPotions').addEventListener('click', () => switchTab('potions'));
document.getElementById('tabCoral').addEventListener('click', () => switchTab('coral'));
document.getElementById('tabAllotments').addEventListener('click', () => switchTab('allotments'));

document.getElementById('coralProtection').addEventListener('change', (e) => {
    farmingParams.coralProtection = e.target.checked;
    updateCalculations();
});

// Allotment parameter listeners
document.getElementById('numAllotmentPatches').addEventListener('input', (e) => {
    farmingParams.numAllotmentPatches = parseInt(e.target.value);
    document.getElementById('numAllotmentPatchesValue').textContent = e.target.value;
    updateCalculations();
});

document.getElementById('allotmentProtection').addEventListener('change', (e) => {
    farmingParams.allotmentProtection = e.target.checked;
    updateCalculations();
});

document.getElementById('whiteLily').addEventListener('change', (e) => {
    farmingParams.whiteLily = e.target.checked;
    updateCalculations();
});

// Potion optimiser parameter listeners
document.getElementById('herbloreLevel').addEventListener('input', (e) => {
    farmingParams.potion.herbloreLevel = parseInt(e.target.value);
    document.getElementById('herbloreLevelValue').textContent = e.target.value;
    updateCalculations();
});

[
    ['potionGrowOwnHerbs', 'growOwnHerbs'],
    ['potionBuyUnfinished', 'buyUnfinished'],
    ['potionZahurClean', 'zahurClean'],
    ['potionZahurUnfinished', 'zahurUnfinished'],
    ['potionGrowOwnSecondaries', 'growOwnSecondaries'],
    ['prescriptionGoggles', 'prescriptionGoggles']
].forEach(([elementId, paramKey]) => {
    document.getElementById(elementId).addEventListener('change', (e) => {
        farmingParams.potion[paramKey] = e.target.checked;
        updateCalculations();
    });
});

document.getElementById('potionAmulet').addEventListener('change', (e) => {
    farmingParams.potion.amulet = e.target.value;
    updateCalculations();
});

// PWA Install handlers
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install prompt after 3 seconds
    setTimeout(() => {
        if (installPrompt) {
            installPrompt.classList.remove('hidden');
        }
    }, 3000);
});

if (installBtn) {
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            deferredPrompt = null;
            installPrompt.classList.add('hidden');
        }
    });
}

if (dismissInstall) {
    dismissInstall.addEventListener('click', () => {
        installPrompt.classList.add('hidden');
    });
}

// Yield Calculation Functions
function skillInterp(low, high, level) {
    // Wiki formula: weighted interpolation with floor operations
    const value = Math.floor(low * (99 - level) / 98) + Math.floor(high * (level - 1) / 98) + 1;
    // Divide by 256 and clamp to [0, 1]
    return Math.min(Math.max(value / 256, 0), 1);
}

function calculateDeathRate(compostType) {
    // Base death rate for herbs is ~65.4% without compost at high farming levels
    // Compost reduces death rate:
    // None: base rate
    // Compost: 50% reduction
    // Supercompost: 80% reduction
    // Ultracompost: 90% reduction

    // Using observed values from wiki at level 99:
    // With ultracompost: 6.868% death rate
    const baseDeathRate = 0.6868; // 68.68% base rate

    const reductionMultipliers = [
        1.0,    // No compost: full base rate
        0.5,    // Compost: 50% of base
        0.2,    // Supercompost: 20% of base
        0.1     // Ultracompost: 10% of base
    ];

    return baseDeathRate * reductionMultipliers[compostType];
}

function calculateChanceToSave(lowCTS, highCTS, farmingLevel, diaryBonus = 0) {
    // Calculate item bonus
    let itemBonus = 0;
    if (farmingParams.magicSecateurs) itemBonus += 0.1;
    if (farmingParams.farmingCape) itemBonus += 0.05;

    // Step 1: Apply item bonus with floor
    let lowCTSFinal = Math.floor(lowCTS * (1 + itemBonus));
    let highCTSFinal = Math.floor(highCTS * (1 + itemBonus));

    // Step 2: Add diary bonus (flat addition)
    lowCTSFinal = lowCTSFinal + diaryBonus;
    highCTSFinal = highCTSFinal + diaryBonus;

    // Step 3: Apply Attas bonus with floor
    if (farmingParams.attasSeed) {
        lowCTSFinal = Math.floor(lowCTSFinal * 1.05);
        highCTSFinal = Math.floor(highCTSFinal * 1.05);
    }

    // skillInterp returns a probability (0-1) directly
    return skillInterp(lowCTSFinal, highCTSFinal, farmingLevel);
}

function calculateExpectedYield(lowCTS, highCTS, diaryBonus = 0) {
    // Calculate harvest lives based on compost
    const harvestLives = BASE_HARVEST_LIVES + farmingParams.compostType;

    // Calculate chance to save with diary bonus
    const chanceToSave = calculateChanceToSave(lowCTS, highCTS, farmingParams.level, diaryBonus);

    // Expected yield per patch = harvestLives / (1 - chanceToSave)
    const yieldPerPatch = harvestLives / (1 - chanceToSave);

    return yieldPerPatch;
}

function calculateTotalYield(lowCTS, highCTS) {
    // Calculate death rate for non-protected patches
    const deathRate = calculateDeathRate(farmingParams.compostType);
    const survivalRate = 1 - deathRate;

    let totalYield = 0;
    let patchesUsed = 0;

    // Protected patches (0% death rate)
    if (farmingParams.patches.weiss && patchesUsed < farmingParams.numPatches) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, 0);
        totalYield += yieldPerPatch;
        patchesUsed++;
    }

    if (farmingParams.patches.trollheim && patchesUsed < farmingParams.numPatches) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, 0);
        totalYield += yieldPerPatch;
        patchesUsed++;
    }

    if (farmingParams.patches.harmony && patchesUsed < farmingParams.numPatches) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, 0);
        totalYield += yieldPerPatch;
        patchesUsed++;
    }

    if (farmingParams.patches.hosidius && patchesUsed < farmingParams.numPatches) {
        const diaryBonus = farmingParams.kourendDiary ? 10 : 0;
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, diaryBonus);
        totalYield += yieldPerPatch; // Protected (0% death)
        patchesUsed++;
    }

    if (farmingParams.patches.civitas && patchesUsed < farmingParams.numPatches) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, 0);
        totalYield += yieldPerPatch;
        patchesUsed++;
    }

    // Non-protected patches (have death rate)
    // Catherby - included if Kandarin diary is selected
    if (farmingParams.kandarinDiaryBonus > 0 && patchesUsed < farmingParams.numPatches) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, farmingParams.kandarinDiaryBonus);
        totalYield += yieldPerPatch * survivalRate;
        patchesUsed++;
    }

    // Farming Guild - included if Kourend diary is checked
    if (farmingParams.kourendDiary && patchesUsed < farmingParams.numPatches) {
        const diaryBonus = 10;
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, diaryBonus);
        totalYield += yieldPerPatch * survivalRate;
        patchesUsed++;
    }

    // Remaining patches are standard (no diary bonus, have death rate)
    const remainingPatches = farmingParams.numPatches - patchesUsed;
    if (remainingPatches > 0) {
        const yieldPerPatch = calculateExpectedYield(lowCTS, highCTS, 0);
        totalYield += yieldPerPatch * survivalRate * remainingPatches;
    }

    return totalYield;
}

function calculateCoralTotalYield(lowCTS, highCTS) {
    const chanceToSave = calculateChanceToSave(lowCTS, highCTS, farmingParams.level, 0);
    return CORAL_HARVEST_LIVES / (1 - chanceToSave) * CORAL_NUM_PATCHES;
}

function calculateAllotmentYieldPerPatch(lowCTS, highCTS) {
    const harvestLives = ALLOTMENT_BASE_LIVES + farmingParams.compostType;
    const chanceToSave = calculateChanceToSave(lowCTS, highCTS, farmingParams.level, 0);
    return harvestLives / (1 - chanceToSave);
}

function calculateAllotmentTotalYield(lowCTS, highCTS) {
    const yieldPerPatch = calculateAllotmentYieldPerPatch(lowCTS, highCTS);
    const isProtected = farmingParams.whiteLily || farmingParams.allotmentProtection;
    const deathRate = isProtected ? 0 : calculateDeathRate(farmingParams.compostType);
    return yieldPerPatch * farmingParams.numAllotmentPatches * (1 - deathRate);
}

// Utility Functions
function formatGP(amount) {
    if (!amount && amount !== 0) return 'N/A';
    return Math.round(amount).toLocaleString() + ' gp';
}

function formatProfit(profit) {
    if (!profit && profit !== 0) return 'N/A';
    const rounded = Math.round(profit);
    const sign = rounded >= 0 ? '+' : '';
    return sign + rounded.toLocaleString() + ' gp';
}

function formatROI(roi) {
    if (!roi && roi !== 0) return 'N/A';
    const sign = roi >= 0 ? '+' : '';
    return sign + roi.toFixed(1) + '%';
}

function getPrice(itemId) {
    const item = priceData[itemId.toString()];
    if (!item) return null;

    const high = item.high || 0;
    const low = item.low || 0;

    if (high && low) {
        return Math.floor((high + low) / 2);
    }
    return high || low || null;
}

// Seed price used for a herb's calculations: the user's manual price when one is set for
// that herb, otherwise the live GE price. Each herb is independent.
function getHerbSeedPrice(name, seedId) {
    const gePrice = getPrice(seedId);
    const override = farmingParams.seedPriceOverrides[name];
    const isManual = typeof override === 'number' && Number.isFinite(override) && override >= 0;
    return { price: isManual ? override : gePrice, gePrice, isManual };
}

function setSeedPriceOverride(name, value) {
    const trimmed = String(value).replace(/[,\s]/g, '');
    const parsed = trimmed === '' ? NaN : Number(trimmed);
    if (Number.isFinite(parsed) && parsed >= 0) {
        farmingParams.seedPriceOverrides[name] = Math.round(parsed);
    } else {
        delete farmingParams.seedPriceOverrides[name];
    }
    updateCalculations();
}

// Herb product options: what the harvest is sold as
const HERB_PRODUCTS = {
    grimy: { label: 'Grimy herbs', priceLabel: 'Grimy Price' },
    clean: { label: 'Clean herbs', priceLabel: 'Clean Price' },
    unf: { label: 'Unf. potions', priceLabel: 'Unf. Potion' }
};
const HERB_PRODUCT_KEYS = ['grimy', 'clean', 'unf'];

function getSalePrice(prices, product) {
    if (product === 'grimy') return prices.grimyPrice;
    if (product === 'clean') return prices.cleanPrice;
    return prices.unfPotionPrice;
}

// Cost per harvested herb of turning it into the selected product.
// Zahur charges 200 gp to clean a herb and 200 gp to make an unfinished potion, and she
// only accepts clean herbs for potions — so the full grimy-to-unf service costs 400 gp.
// A vial of water is consumed per unfinished potion regardless of who mixes it.
function calculateProcessingCostPerHerb(product) {
    if (product === 'grimy') return 0;

    let cost = farmingParams.zahurClean ? ZAHUR_FEE : 0;
    if (product === 'unf') {
        if (farmingParams.zahurPotion) cost += ZAHUR_FEE;
        cost += getPrice(VIAL_OF_WATER_ID) || 0;
    }
    return cost;
}

// The fees apply only to the routes that need them: cleaning is skipped when a herb is sold
// grimy, and the potion fee only bites on the unf. route.
function describeZahurFees() {
    const clean = farmingParams.zahurClean ? 'Zahur cleans (200 gp/herb)' : 'You clean herbs yourself';
    const mix = farmingParams.zahurPotion ? 'Zahur mixes (200 gp/potion)' : 'You mix potions yourself';
    return `${clean} · ${mix}. A vial of water is costed into every unf. potion.`;
}

function syncZahurHint() {
    zahurHint.textContent = describeZahurFees();
}

function calculateProfit(seedPrice, salePrice, processingCostPerHerb, totalYield, totalPatches) {
    // A seed price of 0 is valid (a manual price for seeds you got for free).
    if (seedPrice == null || !salePrice) {
        return { profit: 0, roi: 0, yieldPerPatch: 0, investment: 0, processingCost: 0, revenue: 0 };
    }

    const investment = totalPatches * seedPrice;
    const processingCost = totalYield * processingCostPerHerb;
    const revenue = totalYield * salePrice;
    const profit = revenue - investment - processingCost;
    const totalCost = investment + processingCost;
    const roi = totalCost > 0 ? (profit / totalCost * 100) : 0;
    const yieldPerPatch = totalPatches > 0 ? totalYield / totalPatches : 0;

    return { profit, roi, yieldPerPatch, investment, processingCost, revenue };
}

// Seed cost and yield are identical whichever way a herb is sold, so the routes differ only
// by what one harvested herb nets after processing. Each herb picks its own winner — the
// most profitable route for snapdragon is often not the one that wins for guam.
function calculateRoutes(seedPrice, prices, totalYield, totalPatches) {
    const routes = {};
    let bestProduct = null;

    HERB_PRODUCT_KEYS.forEach(product => {
        const salePrice = getSalePrice(prices, product);
        if (!salePrice) return;

        const processingCostPerHerb = calculateProcessingCostPerHerb(product);
        const stats = calculateProfit(seedPrice, salePrice, processingCostPerHerb, totalYield, totalPatches);
        routes[product] = Object.assign({ product, salePrice, processingCostPerHerb }, stats);

        if (!bestProduct || routes[product].profit > routes[bestProduct].profit) {
            bestProduct = product;
        }
    });

    return { routes, bestProduct };
}

// Main Functions
async function loadPrices() {
    try {
        // Update UI state
        setLoading(true);
        errorMessage.classList.add('hidden');
        herbsContainer.innerHTML = '';
        potionsContainer.innerHTML = '';
        coralContainer.innerHTML = '';
        allotmentContainer.innerHTML = '';
        statusText.textContent = 'Fetching prices...';

        // Fetch data from API
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch prices');
        }

        const data = await response.json();
        priceData = data.data || {};

        // Process herb, coral, and allotment data
        processHerbData();
        processCoralData();
        processAllotmentData();
        processPotionData();

        // Update UI
        renderHerbs();
        renderPotions();
        renderCoral();
        renderAllotments();
        updateDisplays();

        // Update status
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        lastUpdated.textContent = `Updated: ${timeString}`;
        statusText.textContent = 'Prices loaded successfully';

        setLoading(false);

    } catch (error) {
        console.error('Error loading prices:', error);
        setLoading(false);
        errorMessage.classList.remove('hidden');
        statusText.textContent = 'Failed to load prices';
    }
}

function processHerbData() {
    herbsData = [];

    HERB_DATA.forEach(([name, seedId, grimyId, cleanId, unfId, lowCTS, highCTS]) => {
        const { price: seedPrice, gePrice: geSeedPrice, isManual: seedPriceManual } = getHerbSeedPrice(name, seedId);
        const grimyPrice = getPrice(grimyId);
        const cleanPrice = getPrice(cleanId);
        const unfPotionPrice = getPrice(unfId);
        const prices = { grimyPrice, cleanPrice, unfPotionPrice };

        if (seedPrice == null) return;

        const totalYield = calculateTotalYield(lowCTS, highCTS);
        const totalPatches = getTotalPatches();
        const { routes, bestProduct } = calculateRoutes(seedPrice, prices, totalYield, totalPatches);

        // No GE price for any of the three sale items — nothing to show for this herb.
        if (!bestProduct) return;

        // The card headlines the herb's own best route; the others stay on the card for comparison.
        const best = routes[bestProduct];

        herbsData.push({
            name,
            seedPrice,
            geSeedPrice,
            seedPriceManual,
            grimyPrice,
            cleanPrice,
            unfPotionPrice,
            routes,
            bestProduct,
            product: bestProduct,
            salePrice: best.salePrice,
            processingCostPerHerb: best.processingCostPerHerb,
            processingCost: best.processingCost,
            revenue: best.revenue,
            profit: best.profit,
            roi: best.roi,
            investment: best.investment,
            totalYield: totalYield,
            yieldPerPatch: best.yieldPerPatch,
            lowCTS,
            highCTS
        });
    });
}

function processCoralData() {
    coralData = [];

    CORAL_DATA.forEach(([name, fragId, coralId, lowCTS, highCTS, protectionItemId, protectionQtyPerPatch]) => {
        const fragPrice = getPrice(fragId);
        const coralPrice = getPrice(coralId);
        const protectionItemPrice = getPrice(protectionItemId);

        if (fragPrice && coralPrice) {
            const totalYield = calculateCoralTotalYield(lowCTS, highCTS);
            const yieldPerPatch = totalYield / CORAL_NUM_PATCHES;
            const investment = CORAL_NUM_PATCHES * fragPrice;
            const protectionCost = farmingParams.coralProtection && protectionItemPrice
                ? protectionItemPrice * protectionQtyPerPatch * CORAL_NUM_PATCHES
                : 0;
            const revenue = totalYield * coralPrice;
            const profit = revenue - investment - protectionCost;
            const roi = investment > 0 ? (profit / investment * 100) : 0;

            coralData.push({ name, fragPrice, coralPrice, yieldPerPatch, totalYield, investment, protectionCost, profit, roi });
        }
    });
}

function processAllotmentData() {
    allotmentData = [];
    const whiteLilySeedPrice = getPrice(WHITE_LILY_SEED_ID);
    const numPatches = farmingParams.numAllotmentPatches;
    const numWhiteLilies = Math.ceil(numPatches / 2);
    const isProtected = farmingParams.whiteLily || farmingParams.allotmentProtection;

    ALLOTMENT_DATA.forEach(([name, seedId, cropId, lowCTS, highCTS, levelReq, protItemId, protQty, protDesc]) => {
        const seedPrice = getPrice(seedId);
        const cropPrice = getPrice(cropId);
        if (!seedPrice || !cropPrice) return;

        const protItemPrice = protItemId ? getPrice(protItemId) : null;
        const totalYield = calculateAllotmentTotalYield(lowCTS, highCTS);
        const yieldPerPatch = calculateAllotmentYieldPerPatch(lowCTS, highCTS);

        // Seed investment per run
        const seedCost = numPatches * seedPrice;

        // White lily cost: 1 seed per 2 allotment patches (1 flower patch per area)
        const whiteLilyCost = (farmingParams.whiteLily && whiteLilySeedPrice)
            ? numWhiteLilies * whiteLilySeedPrice
            : 0;

        // Gardener protection cost per run (only when not using white lily, and item is GE-tradeable)
        const protectionCost = (!farmingParams.whiteLily && farmingParams.allotmentProtection && protItemPrice && protQty > 0)
            ? numPatches * protQty * protItemPrice
            : 0;

        const investment = seedCost + whiteLilyCost;
        const revenue = totalYield * cropPrice;
        const profit = revenue - investment - protectionCost;
        const roi = investment > 0 ? (profit / investment * 100) : 0;

        allotmentData.push({
            name, levelReq,
            seedPrice, cropPrice,
            protItemPrice, protDesc, protQty,
            numWhiteLilies, whiteLilyCost, whiteLilySeedPrice,
            protectionCost,
            seedCost, investment, revenue,
            profit, roi,
            totalYield, yieldPerPatch,
            isProtected,
        });
    });
}

function getHerbIngredientName(name) {
    const names = {
        Guam: 'guam leaves',
        Ranarr: 'ranarr weed',
        Irit: 'irit leaves'
    };
    return names[name] || name.toLowerCase();
}

function getSelfGrownCleanHerbBase(herbRow) {
    const [name, seedId, , , , lowCTS, highCTS] = herbRow;
    const seedPrice = getHerbSeedPrice(name, seedId).price;
    const totalYield = calculateTotalYield(lowCTS, highCTS);
    const numPatches = getTotalPatches();
    if (seedPrice == null || totalYield <= 0 || numPatches <= 0) return null;

    const farmingCostPerHerb = (seedPrice * numPatches) / totalYield;
    const cleaningCost = farmingParams.potion.zahurClean ? ZAHUR_FEE : 0;
    const cleaningText = farmingParams.potion.zahurClean ? 'cleaned by Zahur' : 'cleaned manually';

    return {
        type: 'self-grown',
        cost: farmingCostPerHerb + cleaningCost,
        farmingCostPerHerb,
        label: 'Self-grown clean herb',
        description: `your self-grown ${getHerbIngredientName(name)}, ${cleaningText}`
    };
}

function getSelfGrownHerbBase(herbRow) {
    const cleanBase = getSelfGrownCleanHerbBase(herbRow);
    if (!cleanBase) return null;

    const unfinishedCost = farmingParams.potion.zahurUnfinished ? ZAHUR_FEE : 0;
    const vialCost = getPrice(VIAL_OF_WATER_ID) || 0;
    const unfinishedText = farmingParams.potion.zahurUnfinished
        ? 'made into unfinished potions by Zahur'
        : 'mixed into unfinished potions manually';

    return {
        type: 'self-grown',
        cost: cleanBase.cost + unfinishedCost + vialCost,
        farmingCostPerHerb: cleanBase.farmingCostPerHerb,
        label: 'Self-grown herb',
        description: `${cleanBase.description} and ${unfinishedText}`
    };
}

function getSelfGrownSecondary(secondaryId) {
    // Snape grass is currently the only potion secondary represented by the allotment model.
    if (secondaryId !== 231) return null;
    const row = ALLOTMENT_DATA.find(([, , cropId]) => cropId === secondaryId);
    if (!row) return null;

    const [, seedId, , lowCTS, highCTS] = row;
    const seedPrice = getPrice(seedId);
    const totalYield = calculateAllotmentTotalYield(lowCTS, highCTS);
    if (!seedPrice || totalYield <= 0) return null;

    const numPatches = farmingParams.numAllotmentPatches;
    const seedCost = numPatches * seedPrice;
    const whiteLilySeedPrice = getPrice(WHITE_LILY_SEED_ID);
    const whiteLilyCost = farmingParams.whiteLily && whiteLilySeedPrice
        ? Math.ceil(numPatches / 2) * whiteLilySeedPrice
        : 0;
    const protItemId = row[6];
    const protQty = row[7];
    const protItemPrice = protItemId ? getPrice(protItemId) : null;
    const protectionCost = !farmingParams.whiteLily && farmingParams.allotmentProtection && protItemPrice && protQty > 0
        ? numPatches * protQty * protItemPrice
        : 0;

    return {
        type: 'self-grown',
        cost: (seedCost + whiteLilyCost + protectionCost) / totalYield,
        label: 'Self-grown snape grass',
        description: 'your self-grown snape grass'
    };
}

function getPotionAmuletStats(doseAmuletEligible, fourDosePrice) {
    const amuletType = farmingParams.potion.amulet;
    if (!doseAmuletEligible || !fourDosePrice || amuletType === 'none') {
        return { chance: 0, cost: 0, label: null };
    }

    const amuletPrice = getPrice(AMULET_OF_CHEMISTRY_ID) || 0;
    if (!amuletPrice) return { chance: 0, cost: 0, label: null };
    if (amuletType === 'chemistry') {
        return {
            chance: 0.05,
            cost: amuletPrice * 0.05 / 5,
            label: 'an Amulet of chemistry'
        };
    }

    return {
        chance: 0.15,
        cost: amuletPrice * 0.15 / 10,
        label: "an Alchemist's amulet"
    };
}

function calculatePotionRoute(recipe, base, secondary) {
    const [, potionName, level, secondaryName, , outputId, output4Id, gogglesEligible, doseAmuletEligible] = recipe;
    const outputPrice = getPrice(outputId);
    if (!outputPrice) return null;

    const fourDosePrice = output4Id ? getPrice(output4Id) : null;
    const amulet = getPotionAmuletStats(doseAmuletEligible, fourDosePrice);
    const gogglesUsed = farmingParams.potion.prescriptionGoggles && gogglesEligible;
    const secondaryQuantity = gogglesUsed ? 0.9 : 1;
    const secondaryCost = secondary.cost * secondaryQuantity;
    const revenue = outputPrice * (1 - amulet.chance) + (fourDosePrice || outputPrice) * amulet.chance;
    const totalCost = base.cost + secondaryCost + amulet.cost;
    const profit = revenue - totalCost;
    const roi = totalCost > 0 ? profit / totalCost * 100 : 0;

    return {
        herb: recipe[0], potionName, level, secondaryName,
        base, secondary,
        outputPrice, fourDosePrice,
        gogglesUsed,
        amuletLabel: amulet.label,
        amuletChance: amulet.chance,
        amuletCost: amulet.cost,
        secondaryQuantity,
        secondaryCost,
        totalCost,
        revenue,
        profit,
        roi
    };
}

function calculateSuperCombatRoutes(herbRow, unfinishedId) {
    const componentPrices = SUPER_COMBAT_RECIPE.componentIds.map(getPrice);
    const outputPrice = getPrice(SUPER_COMBAT_RECIPE.outputId);
    if (componentPrices.some(price => !price) || !outputPrice) return [];

    const bases = [];
    if (farmingParams.potion.growOwnHerbs) {
        const selfGrown = getSelfGrownCleanHerbBase(herbRow);
        if (selfGrown) bases.push(selfGrown);
    }
    if (farmingParams.potion.buyUnfinished) {
        const unfinishedPrice = getPrice(unfinishedId);
        if (unfinishedPrice) {
            bases.push({
                type: 'bought',
                cost: unfinishedPrice,
                label: 'Bought Torstol potion (unf)',
                description: 'a bought torstol potion (unf)'
            });
        }
    }

    const gogglesUsed = farmingParams.potion.prescriptionGoggles;
    const torstolQuantity = gogglesUsed ? 0.9 : 1;
    const componentCost = componentPrices.reduce((sum, price) => sum + price, 0);

    return bases.map(base => {
        const effectiveBaseCost = base.cost * torstolQuantity;
        const totalCost = effectiveBaseCost + componentCost;
        const profit = outputPrice - totalCost;
        return {
            herb: SUPER_COMBAT_RECIPE.herb,
            potionName: SUPER_COMBAT_RECIPE.potionName,
            level: SUPER_COMBAT_RECIPE.level,
            secondaryName: 'Super potion components',
            base: Object.assign({}, base, {
                cost: effectiveBaseCost,
                label: `${base.label}${gogglesUsed ? ' (0.9 ea avg)' : ''}`
            }),
            secondary: {
                type: 'bought',
                cost: componentCost,
                label: 'Three bought 4-dose super potions',
                description: 'bought super attack(4), super strength(4), and super defence(4)'
            },
            outputPrice,
            fourDosePrice: outputPrice,
            gogglesUsed,
            amuletLabel: null,
            amuletChance: 0,
            amuletCost: 0,
            secondaryQuantity: 1,
            secondaryCost: componentCost,
            totalCost,
            revenue: outputPrice,
            profit,
            roi: totalCost > 0 ? profit / totalCost * 100 : 0
        };
    }).sort((a, b) => b.profit - a.profit);
}

function processPotionData() {
    potionsData = HERB_DATA.map(herbRow => {
        const [name, , , , unfId] = herbRow;
        const allRecipes = POTION_RECIPES.filter(([herb]) => herb === name);
        const hasSuperCombatRecipe = name === SUPER_COMBAT_RECIPE.herb;
        const accessibleRecipes = allRecipes.filter(([, , level]) => level <= farmingParams.potion.herbloreLevel);
        const bases = [];

        if (farmingParams.potion.growOwnHerbs) {
            const selfGrown = getSelfGrownHerbBase(herbRow);
            if (selfGrown) bases.push(selfGrown);
        }

        if (farmingParams.potion.buyUnfinished) {
            const unfinishedPrice = getPrice(unfId);
            if (unfinishedPrice) {
                bases.push({
                    type: 'bought',
                    cost: unfinishedPrice,
                    label: 'Bought unfinished potion',
                    description: `a bought ${name.toLowerCase()} potion (unf)`
                });
            }
        }

        const recipeResults = accessibleRecipes.map(recipe => {
            const secondaryId = recipe[4];
            const secondaryName = recipe[3];
            const secondaryPrice = getPrice(secondaryId);
            const secondaries = [];

            if (secondaryPrice) {
                secondaries.push({
                    type: 'bought',
                    cost: secondaryPrice,
                    label: `Bought ${secondaryName}`,
                    description: `bought ${secondaryName.toLowerCase()}`
                });
            }

            if (farmingParams.potion.growOwnSecondaries) {
                const selfGrownSecondary = getSelfGrownSecondary(secondaryId);
                if (selfGrownSecondary) secondaries.push(selfGrownSecondary);
            }

            const routes = [];
            bases.forEach(base => {
                secondaries.forEach(secondary => {
                    const route = calculatePotionRoute(recipe, base, secondary);
                    if (route) routes.push(route);
                });
            });
            routes.sort((a, b) => b.profit - a.profit);

            return {
                potionName: recipe[1],
                level: recipe[2],
                best: routes[0] || null,
                routes
            };
        });

        if (hasSuperCombatRecipe && farmingParams.potion.herbloreLevel >= SUPER_COMBAT_RECIPE.level) {
            const routes = calculateSuperCombatRoutes(herbRow, unfId);
            recipeResults.push({
                potionName: SUPER_COMBAT_RECIPE.potionName,
                level: SUPER_COMBAT_RECIPE.level,
                best: routes[0] || null,
                routes
            });
        }

        const validResults = recipeResults.filter(result => result.best);
        validResults.sort((a, b) => b.best.profit - a.best.profit);
        const best = validResults.length ? validResults[0].best : null;
        const minimumLevel = allRecipes.length ? Math.min(...allRecipes.map(recipe => recipe[2])) : null;
        const superCombatLocked = hasSuperCombatRecipe && farmingParams.potion.herbloreLevel < SUPER_COMBAT_RECIPE.level ? 1 : 0;

        return {
            name,
            recipes: recipeResults,
            best,
            minimumLevel,
            lockedCount: allRecipes.length - accessibleRecipes.length + superCombatLocked
        };
    });
}

function updateCalculations() {
    saveParams();
    if (Object.keys(priceData).length > 0) {
        processHerbData();
        processCoralData();
        processAllotmentData();
        processPotionData();
        renderHerbs();
        renderPotions();
        renderCoral();
        renderAllotments();
        updateDisplays();
    }
}

function getTotalPatches() {
    return farmingParams.numPatches;
}

function getNamedPatchCount() {
    return Object.values(farmingParams.patches).filter(v => v).length;
}

function getProtectedPatchCount() {
    let count = 0;
    if (farmingParams.patches.weiss) count++;
    if (farmingParams.patches.trollheim) count++;
    if (farmingParams.patches.harmony) count++;
    if (farmingParams.patches.hosidius) count++;
    if (farmingParams.patches.civitas) count++;
    return count;
}

function updateDisplays() {
    if (activeTab === 'herbs') {
        const totalPatches = getTotalPatches();
        const protectedCount = getProtectedPatchCount();
        patchesDisplay.textContent = `${totalPatches} patches`;

        if (herbsData.length > 0) {
            const avgTotalYield = herbsData.reduce((sum, herb) => sum + herb.totalYield, 0) / herbsData.length;
            yieldDisplay.textContent = `${Math.round(avgTotalYield)} avg yield`;
        }

        const compostNames = ['None', 'Compost', 'Supercompost', 'Ultracompost'];
        const compostName = compostNames[farmingParams.compostType];
        const deathRate = calculateDeathRate(farmingParams.compostType);
        const deathRatePercent = (deathRate * 100).toFixed(1);
        const zahurJobs = [
            farmingParams.zahurClean ? 'cleans' : null,
            farmingParams.zahurPotion ? 'mixes' : null
        ].filter(Boolean);
        const zahurLabel = zahurJobs.length ? `Zahur ${zahurJobs.join(' & ')}` : 'Self-processed';
        formulaText.textContent = `Lvl ${farmingParams.level} | ${compostName} | ${protectedCount} protected | ${deathRatePercent}% death | ${zahurLabel}`;
    } else if (activeTab === 'potions') {
        patchesDisplay.textContent = `${getTotalPatches()} herb patches`;
        const profitableCount = potionsData.filter(item => item.best && item.best.profit > 0).length;
        yieldDisplay.textContent = `${profitableCount}/15 profitable`;
        const enabledBases = [
            farmingParams.potion.growOwnHerbs ? 'self-grown herbs' : null,
            farmingParams.potion.buyUnfinished ? 'bought unfinished' : null
        ].filter(Boolean).join(' + ') || 'no base routes';
        const equipment = [
            farmingParams.potion.prescriptionGoggles ? 'goggles' : null,
            farmingParams.potion.amulet === 'chemistry' ? 'chemistry amulet' : null,
            farmingParams.potion.amulet === 'alchemist' ? "alchemist's amulet" : null
        ].filter(Boolean).join(' + ') || 'no equipment';
        formulaText.textContent = `Herblore Lv.${farmingParams.potion.herbloreLevel} | ${enabledBases} | ${equipment} | profit per potion`;
    } else if (activeTab === 'coral') {
        patchesDisplay.textContent = '2 patches';

        if (coralData.length > 0) {
            const avgYield = coralData.reduce((sum, c) => sum + c.totalYield, 0) / coralData.length;
            yieldDisplay.textContent = `${Math.round(avgYield)} avg yield`;
        }

        formulaText.textContent = `Lvl ${farmingParams.level} | 4 lives (fixed) | No compost bonus`;
    } else {
        // Allotments
        const numP = farmingParams.numAllotmentPatches;
        patchesDisplay.textContent = `${numP} patches`;

        if (allotmentData.length > 0) {
            const avgYield = allotmentData.reduce((sum, a) => sum + a.totalYield, 0) / allotmentData.length;
            yieldDisplay.textContent = `${Math.round(avgYield)} avg yield`;
        }

        const isProtected = farmingParams.whiteLily || farmingParams.allotmentProtection;
        const protLabel = farmingParams.whiteLily ? 'White Lily' : farmingParams.allotmentProtection ? 'Gardener' : 'Unprotected';
        const deathRate = isProtected ? 0 : calculateDeathRate(farmingParams.compostType);
        const compostNames = ['None', 'Compost', 'Supercompost', 'Ultracompost'];
        formulaText.textContent = `Lvl ${farmingParams.level} | ${compostNames[farmingParams.compostType]} | ${protLabel} | ${(deathRate * 100).toFixed(1)}% death`;
    }
}

function sortHerbs() {
    switch (currentSort) {
        case 'profit':
            herbsData.sort((a, b) => b.profit - a.profit);
            break;
        case 'roi':
            herbsData.sort((a, b) => b.roi - a.roi);
            break;
        case 'name':
            herbsData.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'seed_price':
            herbsData.sort((a, b) => a.seedPrice - b.seedPrice);
            break;
    }
}

function renderHerbs() {
    sortHerbs();
    herbsContainer.innerHTML = '';

    herbsData.forEach(herb => {
        const card = createHerbCard(herb);
        herbsContainer.appendChild(card);
    });
}

function createHerbCard(herb) {
    const card = document.createElement('div');
    card.className = `herb-card ${herb.profit >= 0 ? 'profitable' : 'unprofitable'}`;

    const totalPatches = getTotalPatches();
    const avgYieldPerPatch = totalPatches > 0 ? herb.totalYield / totalPatches : 0;
    const runs = farmingParams.runsPerDay;
    const seedCostPerDay = herb.investment * runs;
    const yieldPerDay = herb.totalYield * runs;
    const profitPerDay = herb.profit * runs;
    const profitPerWeek = profitPerDay * 7;
    const priceLabel = HERB_PRODUCTS[herb.bestProduct].priceLabel;
    const seedInputId = `seedPrice-${herb.name.replace(/\s+/g, '-')}`;

    const processingLine = herb.processingCost > 0 ? `
            <div class="detail-item">
                <span class="detail-label">Processing</span>
                <span class="detail-value">${formatGP(herb.processingCost)} (${formatGP(herb.processingCostPerHerb)}/ea)</span>
            </div>` : '';

    // Every priced route for this herb, winner first-class — so the runner-up is visible
    // rather than something the user has to re-run the calculator to find.
    const routeRows = HERB_PRODUCT_KEYS
        .filter(product => herb.routes[product])
        .map(product => {
            const route = herb.routes[product];
            const isBest = product === herb.bestProduct;
            return `
                <div class="route-row ${isBest ? 'route-best' : ''}">
                    <span class="route-name">${isBest ? '★ ' : ''}${HERB_PRODUCTS[product].label}</span>
                    <span class="route-profit ${route.profit >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(route.profit)}</span>
                </div>`;
        })
        .join('');

    card.innerHTML = `
        <div class="herb-header">
            <div class="herb-title">
                <h2 class="herb-name">${herb.name}</h2>
                <span class="best-route-badge">★ Sell as ${HERB_PRODUCTS[herb.bestProduct].label}</span>
            </div>
            <div class="herb-profit ${herb.profit >= 0 ? 'profit-positive' : 'profit-negative'}">
                ${formatProfit(herb.profit)}
            </div>
        </div>

        <div class="herb-details">
            <div class="detail-item">
                <span class="detail-label">Total Yield</span>
                <span class="detail-value">${Math.round(herb.totalYield)} (${Math.round(avgYieldPerPatch)}/patch avg)</span>
            </div>
            <div class="detail-item seed-price-item">
                <label class="detail-label" for="${seedInputId}">Seed Price${herb.seedPriceManual ? ' <span class="manual-tag">Manual</span>' : ''}</label>
                <div class="seed-price-input-row">
                    <input type="text" inputmode="numeric" id="${seedInputId}" class="seed-price-input ${herb.seedPriceManual ? 'is-manual' : ''}"
                        data-herb="${herb.name}" value="${herb.seedPriceManual ? herb.seedPrice : ''}"
                        placeholder="${herb.geSeedPrice != null ? Math.round(herb.geSeedPrice).toLocaleString() : 'N/A'}"
                        aria-label="Manual seed price for ${herb.name} (leave empty to use GE price)">
                    ${herb.seedPriceManual ? `<button type="button" class="seed-price-reset" data-herb="${herb.name}" title="Use GE price" aria-label="Use GE price for ${herb.name}">✕</button>` : ''}
                </div>
                <small class="seed-price-hint">${herb.seedPriceManual ? `GE: ${formatGP(herb.geSeedPrice)}` : 'GE price · tap to override'}</small>
            </div>
            <div class="detail-item">
                <span class="detail-label">${priceLabel}</span>
                <span class="detail-value">${formatGP(herb.salePrice)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Investment</span>
                <span class="detail-value">${formatGP(herb.investment)}</span>
            </div>
            ${processingLine}
        </div>

        <div class="route-compare">
            <div class="route-compare-title">Profit by sale route</div>
            ${routeRows}
        </div>

        <div class="herb-footer">
            <span class="roi-badge ${herb.roi >= 0 ? 'roi-positive' : 'roi-negative'}">
                ROI: ${formatROI(herb.roi)}
            </span>
            <span class="investment-text">
                Revenue: ${formatGP(Math.round(herb.revenue))}
            </span>
        </div>

        <div class="daily-stats">
            <div class="daily-stats-title">Daily (${runs} runs/day)</div>
            <div class="herb-details">
                <div class="detail-item">
                    <span class="detail-label">Seed Cost/Day</span>
                    <span class="detail-value">${formatGP(seedCostPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Yield/Day</span>
                    <span class="detail-value">${Math.round(yieldPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Day</span>
                    <span class="detail-value ${profitPerDay >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(profitPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Week</span>
                    <span class="detail-value ${profitPerWeek >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(profitPerWeek)}</span>
                </div>
            </div>
        </div>
    `;

    return card;
}

function sortPotions() {
    potionsData.sort((a, b) => {
        if (currentSort === 'name') return a.name.localeCompare(b.name);
        if (currentSort === 'roi') return (b.best?.roi ?? -Infinity) - (a.best?.roi ?? -Infinity);
        if (currentSort === 'seed_price') return (a.best?.base.cost ?? Infinity) - (b.best?.base.cost ?? Infinity);
        return (b.best?.profit ?? -Infinity) - (a.best?.profit ?? -Infinity);
    });
}

function renderPotions() {
    sortPotions();
    potionsContainer.innerHTML = '';
    potionsData.forEach(potion => potionsContainer.appendChild(createPotionCard(potion)));
}

function joinRecommendationItems(items) {
    if (items.length <= 1) return items[0] || '';
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function describePotionRecommendation(route) {
    const equipment = [];
    if (route.gogglesUsed) equipment.push('Prescription goggles');
    if (route.amuletLabel) equipment.push(route.amuletLabel.replace(/^(an|a) /i, ''));
    const equipmentText = equipment.length
        ? ` while wearing ${joinRecommendationItems(equipment)}`
        : '';
    return `Use ${route.base.description} with ${route.secondary.description}${equipmentText} to make ${route.potionName.toLowerCase()}.`;
}

function createPotionCard(potion) {
    const card = document.createElement('div');
    const isProfitable = potion.best && potion.best.profit > 0;
    card.className = `herb-card potion-card ${isProfitable ? 'profitable' : 'unprofitable'}`;

    if (!potion.best) {
        const acquisitionDisabled = !farmingParams.potion.growOwnHerbs && !farmingParams.potion.buyUnfinished;
        let reason = 'Required price data is unavailable for the enabled routes.';
        if (acquisitionDisabled) {
            reason = 'Enable self-grown herbs or purchased unfinished potions to calculate a route.';
        } else if (potion.minimumLevel && farmingParams.potion.herbloreLevel < potion.minimumLevel) {
            reason = `Requires at least Herblore level ${potion.minimumLevel}.`;
        }

        card.innerHTML = `
            <div class="herb-header">
                <h2 class="herb-name">${potion.name}</h2>
                <span class="level-req">Unavailable</span>
            </div>
            <div class="potion-recommendation potion-no-profit">
                <strong>No potion route available.</strong>
                <span>${reason}</span>
            </div>`;
        return card;
    }

    const best = potion.best;
    const recommendation = isProfitable
        ? describePotionRecommendation(best)
        : 'No profitable potions at current prices for this herb. Refer to the Herbs tab for the most profitable output.';
    const recipeRows = potion.recipes
        .filter(recipe => recipe.best)
        .sort((a, b) => b.best.profit - a.best.profit)
        .map(recipe => {
            const isBest = recipe.best === best;
            return `
                <div class="route-row ${isBest ? 'route-best' : ''}">
                    <span class="route-name">${isBest ? '★ ' : ''}${recipe.potionName} <span class="level-req">Lv.${recipe.level}</span></span>
                    <span class="route-profit ${recipe.best.profit >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(recipe.best.profit)}</span>
                </div>`;
        })
        .join('');
    const lockedText = potion.lockedCount > 0
        ? `<div class="locked-recipes">${potion.lockedCount} higher-level ${potion.lockedCount === 1 ? 'recipe' : 'recipes'} excluded</div>`
        : '';
    const outputLabel = best.amuletChance > 0 ? 'Expected output value' : 'Output value';
    const secondaryLabel = best.gogglesUsed
        ? `${best.secondary.label} (0.9 ea avg)`
        : best.secondary.label;
    const chargeLine = best.amuletCost > 0 ? `
        <div class="detail-item">
            <span class="detail-label">Amulet charges</span>
            <span class="detail-value">${formatGP(best.amuletCost)}</span>
        </div>` : '';

    card.innerHTML = `
        <div class="herb-header">
            <div class="herb-title">
                <h2 class="herb-name">${potion.name}</h2>
                <span class="best-route-badge">${isProfitable ? '★ ' : ''}${best.potionName}</span>
            </div>
            <div class="herb-profit ${isProfitable ? 'profit-positive' : 'profit-negative'}">
                ${formatProfit(best.profit)}
                <span class="profit-unit">per potion</span>
            </div>
        </div>

        <div class="potion-recommendation ${isProfitable ? '' : 'potion-no-profit'}">
            <strong>${isProfitable ? 'Recommended route' : 'Best available route is not profitable'}</strong>
            <span>${recommendation}</span>
        </div>

        <div class="herb-details">
            <div class="detail-item">
                <span class="detail-label">Potion base</span>
                <span class="detail-value">${best.base.label}: ${formatGP(best.base.cost)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Secondary</span>
                <span class="detail-value">${secondaryLabel}: ${formatGP(best.secondaryCost)}</span>
            </div>
            ${chargeLine}
            <div class="detail-item">
                <span class="detail-label">Total input cost</span>
                <span class="detail-value">${formatGP(best.totalCost)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">${outputLabel}</span>
                <span class="detail-value">${formatGP(best.revenue)}</span>
            </div>
        </div>

        <div class="route-compare">
            <div class="route-compare-title">Best route for each accessible potion</div>
            ${recipeRows}
            ${lockedText}
        </div>

        <div class="herb-footer">
            <span class="roi-badge ${best.roi >= 0 ? 'roi-positive' : 'roi-negative'}">ROI: ${formatROI(best.roi)}</span>
            <span class="investment-text">Herblore Lv.${best.level}</span>
        </div>`;

    return card;
}

function sortCoral() {
    switch (currentSort) {
        case 'profit':
            coralData.sort((a, b) => b.profit - a.profit);
            break;
        case 'roi':
            coralData.sort((a, b) => b.roi - a.roi);
            break;
        case 'name':
            coralData.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'seed_price':
            coralData.sort((a, b) => a.fragPrice - b.fragPrice);
            break;
    }
}

function renderCoral() {
    sortCoral();
    coralContainer.innerHTML = '';
    coralData.forEach(coral => {
        coralContainer.appendChild(createCoralCard(coral));
    });
}

function createCoralCard(coral) {
    const card = document.createElement('div');
    card.className = `herb-card ${coral.profit >= 0 ? 'profitable' : 'unprofitable'}`;

    card.innerHTML = `
        <div class="herb-header">
            <h2 class="herb-name">${coral.name}</h2>
            <div class="herb-profit ${coral.profit >= 0 ? 'profit-positive' : 'profit-negative'}">
                ${formatProfit(coral.profit)}
            </div>
        </div>

        <div class="herb-details">
            <div class="detail-item">
                <span class="detail-label">Total Yield</span>
                <span class="detail-value">${Math.round(coral.totalYield)} (${Math.round(coral.yieldPerPatch)}/patch avg)</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Frag Price</span>
                <span class="detail-value">${formatGP(coral.fragPrice)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Coral Price</span>
                <span class="detail-value">${formatGP(coral.coralPrice)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Investment</span>
                <span class="detail-value">${formatGP(coral.investment)}</span>
            </div>
            ${farmingParams.coralProtection ? `
            <div class="detail-item">
                <span class="detail-label">Protection</span>
                <span class="detail-value">${formatGP(Math.round(coral.protectionCost))}</span>
            </div>` : ''}
        </div>

        <div class="herb-footer">
            <span class="roi-badge ${coral.roi >= 0 ? 'roi-positive' : 'roi-negative'}">
                ROI: ${formatROI(coral.roi)}
            </span>
            <span class="investment-text">
                Revenue: ${formatGP(Math.round(coral.totalYield * coral.coralPrice))}
            </span>
        </div>

        <div class="daily-stats">
            <div class="daily-stats-title">Daily (${farmingParams.runsPerDay} runs/day)</div>
            <div class="herb-details">
                <div class="detail-item">
                    <span class="detail-label">Frag Cost/Day</span>
                    <span class="detail-value">${formatGP(coral.investment * farmingParams.runsPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Yield/Day</span>
                    <span class="detail-value">${Math.round(coral.totalYield * farmingParams.runsPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Day</span>
                    <span class="detail-value ${coral.profit * farmingParams.runsPerDay >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(coral.profit * farmingParams.runsPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Week</span>
                    <span class="detail-value ${coral.profit * farmingParams.runsPerDay * 7 >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(coral.profit * farmingParams.runsPerDay * 7)}</span>
                </div>
            </div>
        </div>
    `;

    return card;
}

function sortAllotments() {
    switch (currentSort) {
        case 'profit':
            allotmentData.sort((a, b) => b.profit - a.profit);
            break;
        case 'roi':
            allotmentData.sort((a, b) => b.roi - a.roi);
            break;
        case 'name':
            allotmentData.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'seed_price':
            allotmentData.sort((a, b) => a.seedPrice - b.seedPrice);
            break;
    }
}

function renderAllotments() {
    sortAllotments();
    allotmentContainer.innerHTML = '';
    allotmentData.forEach(a => allotmentContainer.appendChild(createAllotmentCard(a)));
}

function createAllotmentCard(allotment) {
    const card = document.createElement('div');
    card.className = `herb-card ${allotment.profit >= 0 ? 'profitable' : 'unprofitable'}`;

    const runs = farmingParams.runsPerDay;
    const profitPerDay = allotment.profit * runs;
    const profitPerWeek = profitPerDay * 7;

    let protectionLine = '';
    if (farmingParams.whiteLily) {
        const wlCostStr = allotment.whiteLilySeedPrice
            ? `${formatGP(allotment.whiteLilyCost)} (${allotment.numWhiteLilies} seeds)`
            : 'Price unavailable';
        protectionLine = `
            <div class="detail-item">
                <span class="detail-label">White Lily</span>
                <span class="detail-value">${wlCostStr}</span>
            </div>`;
    } else if (farmingParams.allotmentProtection && allotment.protQty > 0) {
        const protCostStr = allotment.protItemPrice
            ? `${formatGP(allotment.protectionCost)} (${allotment.protDesc})`
            : `${allotment.protDesc} (price N/A)`;
        protectionLine = `
            <div class="detail-item">
                <span class="detail-label">Protection</span>
                <span class="detail-value">${protCostStr}</span>
            </div>`;
    } else if (farmingParams.allotmentProtection && allotment.protQty === 0) {
        protectionLine = `
            <div class="detail-item">
                <span class="detail-label">Protection</span>
                <span class="detail-value">In-kind (not tracked)</span>
            </div>`;
    }

    card.innerHTML = `
        <div class="herb-header">
            <h2 class="herb-name">${allotment.name} <span class="level-req">Lv.${allotment.levelReq}</span></h2>
            <div class="herb-profit ${allotment.profit >= 0 ? 'profit-positive' : 'profit-negative'}">
                ${formatProfit(allotment.profit)}
            </div>
        </div>

        <div class="herb-details">
            <div class="detail-item">
                <span class="detail-label">Total Yield</span>
                <span class="detail-value">${Math.round(allotment.totalYield)} (${allotment.yieldPerPatch.toFixed(1)}/patch)</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Seed Price</span>
                <span class="detail-value">${formatGP(allotment.seedPrice)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Crop Price</span>
                <span class="detail-value">${formatGP(allotment.cropPrice)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Investment</span>
                <span class="detail-value">${formatGP(allotment.investment)}</span>
            </div>
            ${protectionLine}
        </div>

        <div class="herb-footer">
            <span class="roi-badge ${allotment.roi >= 0 ? 'roi-positive' : 'roi-negative'}">
                ROI: ${formatROI(allotment.roi)}
            </span>
            <span class="investment-text">
                Revenue: ${formatGP(Math.round(allotment.revenue))}
            </span>
        </div>

        <div class="daily-stats">
            <div class="daily-stats-title">Daily (${runs} runs/day) · ${allotment.isProtected ? 'Protected' : 'Unprotected'}</div>
            <div class="herb-details">
                <div class="detail-item">
                    <span class="detail-label">Yield/Day</span>
                    <span class="detail-value">${Math.round(allotment.totalYield * runs)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Day</span>
                    <span class="detail-value ${profitPerDay >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(profitPerDay)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Profit/Week</span>
                    <span class="detail-value ${profitPerWeek >= 0 ? 'profit-positive' : 'profit-negative'}">${formatProfit(profitPerWeek)}</span>
                </div>
            </div>
        </div>
    `;

    return card;
}

function switchTab(tab) {
    activeTab = tab;
    document.getElementById('tabHerbs').classList.toggle('active', tab === 'herbs');
    document.getElementById('tabPotions').classList.toggle('active', tab === 'potions');
    document.getElementById('tabCoral').classList.toggle('active', tab === 'coral');
    document.getElementById('tabAllotments').classList.toggle('active', tab === 'allotments');
    herbsContainer.classList.toggle('hidden', tab !== 'herbs');
    potionsContainer.classList.toggle('hidden', tab !== 'potions');
    coralContainer.classList.toggle('hidden', tab !== 'coral');
    allotmentContainer.classList.toggle('hidden', tab !== 'allotments');
    document.getElementById('herbOnlyParams').classList.toggle('hidden', tab !== 'herbs');
    document.getElementById('potionOnlyParams').classList.toggle('hidden', tab !== 'potions');
    document.getElementById('coralOnlyParams').classList.toggle('hidden', tab !== 'coral');
    document.getElementById('allotmentOnlyParams').classList.toggle('hidden', tab !== 'allotments');
    document.getElementById('runsPerDayGroup').classList.toggle('hidden', tab === 'potions');
    updateDisplays();
}

function setLoading(isLoading) {
    if (isLoading) {
        refreshBtn.classList.add('loading');
        refreshBtn.disabled = true;
        loadingSpinner.classList.remove('hidden');
    } else {
        refreshBtn.classList.remove('loading');
        refreshBtn.disabled = false;
        loadingSpinner.classList.add('hidden');
    }
}

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        const wasControlled = Boolean(navigator.serviceWorker.controller);
        let reloadingForUpdate = false;

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (wasControlled && !reloadingForUpdate) {
                reloadingForUpdate = true;
                window.location.reload();
            }
        });

        navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' })
            .then(registration => {
                console.log('ServiceWorker registered:', registration);
                registration.update().catch(error => {
                    console.warn('ServiceWorker update check failed:', error);
                });

                if (registration.waiting) {
                    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                }

                registration.addEventListener('updatefound', () => {
                    const installingWorker = registration.installing;
                    if (!installingWorker) return;

                    installingWorker.addEventListener('statechange', () => {
                        if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            installingWorker.postMessage({ type: 'SKIP_WAITING' });
                        }
                    });
                });
            })
            .catch(error => {
                console.log('ServiceWorker registration failed:', error);
            });
    });
}

// Load prices on app start
window.addEventListener('load', () => {
    loadParams();
    syncUIToParams();
    loadPrices();
});

// Pull to refresh (optional enhancement)
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchmove', (e) => {
    touchEndY = e.touches[0].clientY;
});

document.addEventListener('touchend', () => {
    const pullDistance = touchEndY - touchStartY;

    // If pulled down more than 100px from the top
    if (pullDistance > 100 && window.scrollY === 0) {
        loadPrices();
    }
});
