// js/levels.js
const CHAPTERS = [
    {
        id: 1,
        name: "1. Kısım — Yıldızlı Orman",
        desc: "Hilal ışığında çam ağaçlarının arasından süzül, ilk yıldızları topla.",
        theme: "forest",
        levels: [1, 2, 3]
    },
    {
        id: 2,
        name: "2. Kısım — Gece Çatıları",
        desc: "Işıklı şehir silüetleri üzerinde hareketli platformlar ve yıldız yaylarıyla yüksel.",
        theme: "city",
        levels: [4, 5, 6]
    },
    {
        id: 3,
        name: "3. Kısım — Kuzey Işıkları",
        desc: "Dalgalanan auroranın altında bulutlardan atlayarak büyük kutlamaya ulaş.",
        theme: "aurora",
        levels: [7, 8, 9]
    }
];

const LEVELS = [
    // ==================== 1. KISIM: YILDIZLI ORMAN ====================
    {
        id: 1,
        chapter: 1,
        theme: "forest",
        name: "Ay Işığı Patikası",
        spawn: { x: 70, y: 420 },
        portal: { x: 2240, y: 380 },
        platforms: [
            { x: 0, y: 480, w: 320, h: 48 },
            { x: 410, y: 440, w: 220, h: 36 },
            { x: 720, y: 390, w: 220, h: 36 },
            { x: 1040, y: 430, w: 280, h: 42 },
            { x: 1420, y: 370, w: 200, h: 34 },
            { x: 1720, y: 310, w: 190, h: 34 },
            { x: 2010, y: 380, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1120, y: 430 }
        ],
        springs: [],
        stars: [
            { x: 180, y: 435 },
            { x: 240, y: 435 },
            { x: 475, y: 390 },
            { x: 535, y: 390 },
            { x: 790, y: 340 },
            { x: 860, y: 340 },
            { x: 1210, y: 385 },
            { x: 1270, y: 385 },
            { x: 1490, y: 320 },
            { x: 1555, y: 320 },
            { x: 1785, y: 260 },
            { x: 1845, y: 260 },
            { x: 2080, y: 330 },
            { x: 2140, y: 330 }
        ]
    },
    {
        id: 2,
        chapter: 1,
        theme: "forest",
        name: "Çamların Gölgesi",
        spawn: { x: 65, y: 420 },
        portal: { x: 2430, y: 320 },
        platforms: [
            { x: 0, y: 480, w: 280, h: 48 },
            { x: 380, y: 420, w: 180, h: 34 },
            { x: 670, y: 350, w: 190, h: 34 },
            { x: 710, y: 250, w: 130, h: 28 },
            { x: 970, y: 410, w: 260, h: 40 },
            { x: 1340, y: 350, w: 170, h: 34 },
            { x: 1630, y: 290, w: 180, h: 34 },
            { x: 1920, y: 360, w: 170, h: 34 },
            { x: 2200, y: 320, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1050, y: 410 }
        ],
        springs: [],
        stars: [
            { x: 170, y: 435 },
            { x: 225, y: 435 },
            { x: 470, y: 370 },
            { x: 730, y: 300 },
            { x: 795, y: 300 },
            { x: 775, y: 200 },
            { x: 1160, y: 365 },
            { x: 1400, y: 300 },
            { x: 1455, y: 300 },
            { x: 1690, y: 240 },
            { x: 1750, y: 240 },
            { x: 2005, y: 310 },
            { x: 2270, y: 270 },
            { x: 2330, y: 270 }
        ]
    },
    {
        id: 3,
        chapter: 1,
        theme: "forest",
        name: "Yıldızlı Tepeler",
        spawn: { x: 65, y: 420 },
        portal: { x: 3050, y: 220 },
        platforms: [
            { x: 0, y: 480, w: 260, h: 48 },
            { x: 370, y: 410, w: 170, h: 34 },
            { x: 650, y: 330, w: 170, h: 34 },
            { x: 940, y: 250, w: 200, h: 34 },
            { x: 1250, y: 360, w: 260, h: 42 },
            { x: 1630, y: 300, w: 160, h: 34 },
            { x: 1910, y: 230, w: 170, h: 34 },
            { x: 2200, y: 310, w: 230, h: 40 },
            { x: 2540, y: 250, w: 170, h: 34 },
            { x: 2820, y: 220, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1330, y: 360 },
            { x: 2270, y: 310 }
        ],
        springs: [],
        stars: [
            { x: 185, y: 435 },
            { x: 430, y: 360 },
            { x: 485, y: 360 },
            { x: 705, y: 280 },
            { x: 765, y: 280 },
            { x: 1010, y: 200 },
            { x: 1070, y: 200 },
            { x: 1440, y: 315 },
            { x: 1685, y: 250 },
            { x: 1740, y: 250 },
            { x: 1970, y: 180 },
            { x: 2025, y: 180 },
            { x: 2365, y: 265 },
            { x: 2625, y: 200 },
            { x: 2895, y: 170 },
            { x: 2955, y: 170 }
        ]
    },

    // ==================== 2. KISIM: GECE ÇATILARI ====================
    {
        id: 4,
        chapter: 2,
        theme: "city",
        name: "Işıklı Çatılar",
        spawn: { x: 70, y: 420 },
        portal: { x: 2520, y: 180 },
        platforms: [
            { x: 0, y: 480, w: 300, h: 48 },
            { x: 360, y: 310, w: 240, h: 40 },
            { x: 750, y: 320, w: 150, h: 30, type: "moving", axis: "x", range: 80, speed: 1.5 },
            { x: 1060, y: 330, w: 260, h: 42 },
            { x: 1420, y: 300, w: 150, h: 30, type: "moving", axis: "y", range: 75, speed: 1.6 },
            { x: 1680, y: 240, w: 220, h: 38 },
            { x: 2010, y: 340, w: 220, h: 40 },
            { x: 2290, y: 180, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1135, y: 330 }
        ],
        springs: [
            { x: 255, y: 480 },
            { x: 2175, y: 340 }
        ],
        stars: [
            { x: 190, y: 435 },
            { x: 315, y: 340 },
            { x: 440, y: 260 },
            { x: 515, y: 260 },
            { x: 790, y: 265 },
            { x: 860, y: 265 },
            { x: 1235, y: 285 },
            { x: 1495, y: 210 },
            { x: 1495, y: 260 },
            { x: 1750, y: 190 },
            { x: 1820, y: 190 },
            { x: 2090, y: 290 },
            { x: 2240, y: 215 },
            { x: 2370, y: 130 },
            { x: 2435, y: 130 }
        ]
    },
    {
        id: 5,
        chapter: 2,
        theme: "city",
        name: "Yıldız Yayları",
        spawn: { x: 65, y: 430 },
        portal: { x: 2850, y: 270 },
        platforms: [
            { x: 0, y: 490, w: 270, h: 48 },
            { x: 340, y: 320, w: 200, h: 36 },
            { x: 700, y: 310, w: 140, h: 30, type: "moving", axis: "x", range: 90, speed: 1.7 },
            { x: 1020, y: 340, w: 240, h: 40 },
            { x: 1320, y: 170, w: 210, h: 36 },
            { x: 1640, y: 240, w: 145, h: 30, type: "moving", axis: "y", range: 85, speed: 1.7 },
            { x: 1890, y: 320, w: 240, h: 40 },
            { x: 2300, y: 280, w: 140, h: 30, type: "moving", axis: "x", range: 95, speed: 1.8 },
            { x: 2620, y: 270, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1090, y: 340 },
            { x: 1960, y: 320 }
        ],
        springs: [
            { x: 225, y: 490 },
            { x: 1210, y: 340 }
        ],
        stars: [
            { x: 170, y: 445 },
            { x: 295, y: 360 },
            { x: 440, y: 270 },
            { x: 740, y: 255 },
            { x: 800, y: 255 },
            { x: 1270, y: 210 },
            { x: 1395, y: 120 },
            { x: 1460, y: 120 },
            { x: 1712, y: 160 },
            { x: 2065, y: 275 },
            { x: 2340, y: 225 },
            { x: 2405, y: 225 },
            { x: 2700, y: 220 },
            { x: 2765, y: 220 }
        ]
    },
    {
        id: 6,
        chapter: 2,
        theme: "city",
        name: "Gece Ufku",
        spawn: { x: 65, y: 420 },
        portal: { x: 2890, y: 140 },
        platforms: [
            { x: 0, y: 480, w: 260, h: 48 },
            { x: 430, y: 440, w: 140, h: 30, type: "moving", axis: "x", range: 95, speed: 1.8 },
            { x: 750, y: 410, w: 200, h: 38 },
            { x: 1010, y: 230, w: 200, h: 36 },
            { x: 1320, y: 310, w: 250, h: 42 },
            { x: 1680, y: 270, w: 140, h: 30, type: "moving", axis: "y", range: 90, speed: 1.85 },
            { x: 2020, y: 220, w: 140, h: 30, type: "moving", axis: "x", range: 100, speed: 1.85 },
            { x: 2350, y: 290, w: 230, h: 40 },
            { x: 2650, y: 140, w: 330, h: 48 }
        ],
        checkpoints: [
            { x: 1395, y: 310 },
            { x: 2415, y: 290 }
        ],
        springs: [
            { x: 900, y: 410 },
            { x: 2530, y: 290 }
        ],
        stars: [
            { x: 175, y: 435 },
            { x: 475, y: 385 },
            { x: 530, y: 385 },
            { x: 825, y: 360 },
            { x: 960, y: 275 },
            { x: 1085, y: 180 },
            { x: 1145, y: 180 },
            { x: 1500, y: 265 },
            { x: 1750, y: 185 },
            { x: 2060, y: 165 },
            { x: 2120, y: 165 },
            { x: 2595, y: 175 },
            { x: 2730, y: 90 },
            { x: 2795, y: 90 }
        ]
    },

    // ==================== 3. KISIM: KUZEY IŞIKLARI ====================
    {
        id: 7,
        chapter: 3,
        theme: "aurora",
        name: "Bulutlara Dokun",
        spawn: { x: 70, y: 410 },
        portal: { x: 2800, y: 230 },
        platforms: [
            { x: 0, y: 470, w: 280, h: 48 },
            { x: 380, y: 420, w: 150, h: 30, type: "cloud" },
            { x: 630, y: 360, w: 150, h: 30, type: "cloud" },
            { x: 890, y: 340, w: 250, h: 42 },
            { x: 1245, y: 290, w: 150, h: 30, type: "cloud" },
            { x: 1500, y: 240, w: 150, h: 30, type: "cloud" },
            { x: 1760, y: 320, w: 230, h: 40 },
            { x: 2050, y: 170, w: 160, h: 30, type: "cloud" },
            { x: 2315, y: 210, w: 150, h: 30, type: "cloud" },
            { x: 2570, y: 230, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 965, y: 340 },
            { x: 1825, y: 320 }
        ],
        springs: [
            { x: 1940, y: 320 }
        ],
        stars: [
            { x: 175, y: 425 },
            { x: 230, y: 425 },
            { x: 455, y: 370 },
            { x: 680, y: 310 },
            { x: 735, y: 310 },
            { x: 1070, y: 295 },
            { x: 1320, y: 240 },
            { x: 1550, y: 190 },
            { x: 1605, y: 190 },
            { x: 2000, y: 200 },
            { x: 2130, y: 120 },
            { x: 2390, y: 160 },
            { x: 2650, y: 180 },
            { x: 2715, y: 180 }
        ]
    },
    {
        id: 8,
        chapter: 3,
        theme: "aurora",
        name: "Kuzey Rüzgarı",
        spawn: { x: 65, y: 420 },
        portal: { x: 3290, y: 210 },
        platforms: [
            { x: 0, y: 480, w: 260, h: 48 },
            { x: 365, y: 420, w: 145, h: 30, type: "cloud" },
            { x: 680, y: 370, w: 145, h: 30, type: "moving", axis: "x", range: 85, speed: 1.75 },
            { x: 995, y: 320, w: 145, h: 30, type: "cloud" },
            { x: 1245, y: 340, w: 250, h: 42 },
            { x: 1555, y: 180, w: 150, h: 30, type: "cloud" },
            { x: 1815, y: 250, w: 145, h: 30, type: "moving", axis: "y", range: 80, speed: 1.8 },
            { x: 2070, y: 310, w: 240, h: 40 },
            { x: 2415, y: 250, w: 145, h: 30, type: "cloud" },
            { x: 2740, y: 220, w: 145, h: 30, type: "moving", axis: "x", range: 90, speed: 1.85 },
            { x: 3060, y: 210, w: 320, h: 48 }
        ],
        checkpoints: [
            { x: 1320, y: 340 },
            { x: 2140, y: 310 }
        ],
        springs: [
            { x: 1445, y: 340 }
        ],
        stars: [
            { x: 180, y: 435 },
            { x: 438, y: 370 },
            { x: 720, y: 315 },
            { x: 780, y: 315 },
            { x: 1068, y: 270 },
            { x: 1500, y: 215 },
            { x: 1630, y: 130 },
            { x: 1888, y: 165 },
            { x: 2245, y: 265 },
            { x: 2488, y: 200 },
            { x: 2780, y: 165 },
            { x: 2845, y: 165 },
            { x: 3140, y: 160 },
            { x: 3205, y: 160 }
        ]
    },
    {
        id: 9,
        chapter: 3,
        theme: "aurora",
        isFinale: true,
        name: "Yıldızların Şöleni",
        spawn: { x: 75, y: 400 },
        portal: { x: 2660, y: 240 },
        platforms: [
            { x: 0, y: 460, w: 560, h: 52 },
            { x: 520, y: 460, w: 620, h: 52 },
            { x: 570, y: 300, w: 460, h: 34 },
            { x: 1100, y: 460, w: 660, h: 52 },
            { x: 1130, y: 210, w: 520, h: 34 },
            { x: 1720, y: 420, w: 320, h: 52 },
            { x: 1980, y: 300, w: 360, h: 46 },
            { x: 2290, y: 240, w: 480, h: 52 }
        ],
        checkpoints: [
            { x: 1200, y: 210 }
        ],
        springs: [
            { x: 480, y: 460 },
            { x: 990, y: 300 },
            { x: 1080, y: 460 },
            { x: 1690, y: 460 },
            { x: 1970, y: 420 }
        ],
        stars: [
            { x: 180, y: 415 },
            { x: 240, y: 405 },
            { x: 300, y: 415 },
            { x: 360, y: 405 },
            { x: 420, y: 415 },
            { x: 525, y: 330 },
            { x: 630, y: 250 },
            { x: 700, y: 240 },
            { x: 770, y: 250 },
            { x: 840, y: 240 },
            { x: 910, y: 250 },
            { x: 980, y: 250 },
            { x: 1060, y: 195 },
            { x: 1270, y: 160 },
            { x: 1340, y: 150 },
            { x: 1410, y: 160 },
            { x: 1480, y: 150 },
            { x: 1550, y: 160 },
            { x: 1790, y: 370 },
            { x: 1860, y: 360 },
            { x: 1930, y: 370 },
            { x: 2040, y: 245 },
            { x: 2115, y: 235 },
            { x: 2190, y: 245 },
            { x: 2265, y: 235 },
            { x: 2360, y: 190 },
            { x: 2430, y: 180 },
            { x: 2500, y: 190 },
            { x: 2570, y: 180 }
        ]
    }
];