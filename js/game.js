// js/game.js
class NightJourneyGame {
    constructor(canvas, onHudUpdate, onLevelComplete) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.onHudUpdate = onHudUpdate || (() => { });
        this.onLevelComplete = onLevelComplete || (() => { });

        this.keys = { left: false, right: false };

        this.rafId = null;
        this.running = false;
        this.completed = false;
        this.finaleFireworks = false;
        this.lastTime = 0;
        this.elapsed = 0;

        this.dpr = 1;
        this.viewW = window.innerWidth;
        this.viewH = window.innerHeight;
        this.scale = 1;
        this.worldW = this.viewW;
        this.worldH = this.viewH;

        this.camera = { x: 0, y: 0 };
        this.level = null;
        this.platforms = [];
        this.stars = [];
        this.checkpoints = [];
        this.springs = [];
        this.portal = { x: 0, y: 0 };
        this.respawnPoint = { x: 0, y: 0 };
        this.fallLimit = 800;

        this.collectedStars = 0;
        this.totalStars = 0;

        this.particles = [];
        this.fireworkRockets = [];
        this.fireworkTimer = 0;
        this.fireworkSoundCooldown = 0;

        this.bgStars = [];
        this.bgTreesNear = [];
        this.bgTreesFar = [];
        this.bgBuildingsFar = [];
        this.bgBuildingsNear = [];
        this.bgMountains = [];

        this.player = this._createDefaultPlayer(0, 0);

        // Fizik sabitleri
        this.GRAVITY = 1520;
        this.MAX_FALL = 900;
        this.MOVE_SPEED = 305;
        this.ACCEL_GROUND = 2600;
        this.ACCEL_AIR = 1750;
        this.FRICTION_GROUND = 2400;
        this.FRICTION_AIR = 700;
        this.JUMP_VY = -560;
        this.DOUBLE_JUMP_VY = -520;
        this.SPRING_VY = -835;
        this.COYOTE_TIME = 0.13;
        this.JUMP_BUFFER = 0.12;

        this._initBackgroundAssets();
        this.handleResize();
    }

    _createDefaultPlayer(x, y) {
        return {
            x,
            y,
            w: 28,
            h: 42,
            vx: 0,
            vy: 0,
            facing: 1,
            onGround: false,
            standingPlatform: null,
            coyoteTimer: 0,
            jumpBufferTimer: 0,
            jumpsUsed: 0,
            maxJumps: 2,
            runCycle: 0,
            trailTimer: 0,
            blinkTimer: 2.5,
            blinking: false,
            squashX: 1,
            squashY: 1
        };
    }

    _initBackgroundAssets() {
        let seed = 4219;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };

        this.bgStars = [];
        for (let i = 0; i < 110; i++) {
            this.bgStars.push({
                x: rand(),
                y: rand() * 0.78,
                r: 0.7 + rand() * 1.9,
                depth: 0.04 + rand() * 0.12,
                phase: rand() * Math.PI * 2,
                speed: 1.2 + rand() * 2.8,
                gold: rand() > 0.65
            });
        }

        this.bgTreesFar = [];
        for (let x = -100; x < 2400; x += 48 + Math.floor(rand() * 34)) {
            this.bgTreesFar.push({
                x,
                w: 44 + rand() * 34,
                h: 110 + rand() * 90
            });
        }

        this.bgTreesNear = [];
        for (let x = -100; x < 2600; x += 62 + Math.floor(rand() * 44)) {
            this.bgTreesNear.push({
                x,
                w: 58 + rand() * 40,
                h: 140 + rand() * 105
            });
        }

        this.bgBuildingsFar = [];
        let bx = -100;
        while (bx < 2600) {
            const w = 52 + Math.floor(rand() * 64);
            const h = 110 + Math.floor(rand() * 165);
            const windows = [];
            const cols = Math.max(2, Math.floor((w - 14) / 14));
            const rows = Math.max(3, Math.floor((h - 24) / 20));
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (rand() > 0.45) {
                        windows.push({
                            ox: 8 + c * 14,
                            oy: 14 + r * 20,
                            warm: rand() > 0.2,
                            flicker: rand() * Math.PI * 2
                        });
                    }
                }
            }
            this.bgBuildingsFar.push({ x: bx, w, h, windows });
            bx += w + 6 + Math.floor(rand() * 18);
        }

        this.bgBuildingsNear = [];
        bx = -120;
        while (bx < 2800) {
            const w = 68 + Math.floor(rand() * 82);
            const h = 85 + Math.floor(rand() * 140);
            const windows = [];
            const cols = Math.max(2, Math.floor((w - 18) / 17));
            const rows = Math.max(2, Math.floor((h - 22) / 22));
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (rand() > 0.42) {
                        windows.push({
                            ox: 10 + c * 17,
                            oy: 14 + r * 22,
                            warm: rand() > 0.15,
                            flicker: rand() * Math.PI * 2
                        });
                    }
                }
            }
            this.bgBuildingsNear.push({ x: bx, w, h, windows });
            bx += w + 10 + Math.floor(rand() * 24);
        }

        this.bgMountains = [];
        for (let x = -200; x < 3000; x += 180 + Math.floor(rand() * 110)) {
            this.bgMountains.push({
                x,
                w: 260 + rand() * 220,
                h: 120 + rand() * 130
            });
        }
    }

    handleResize() {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.viewW = window.innerWidth;
        this.viewH = window.innerHeight;

        this.canvas.width = Math.floor(this.viewW * this.dpr);
        this.canvas.height = Math.floor(this.viewH * this.dpr);
        this.canvas.style.width = `${this.viewW}px`;
        this.canvas.style.height = `${this.viewH}px`;

        // Hem masaüstü hem dikey/yatay mobil için dengeli kamera ölçeği
        const scaleByH = this.viewH / 590;
        const scaleByW = this.viewW / 540;
        this.scale = Math.max(0.55, Math.min(1.45, Math.min(scaleByH, scaleByW)));

        this.worldW = this.viewW / this.scale;
        this.worldH = this.viewH / this.scale;
    }

    loadLevel(levelData) {
        this.stop();

        this.level = levelData;
        this.completed = false;
        this.finaleFireworks = false;
        this.elapsed = 0;
        this.particles = [];
        this.fireworkRockets = [];
        this.fireworkTimer = 0;
        this.fireworkSoundCooldown = 0;
        this.keys.left = false;
        this.keys.right = false;

        this.platforms = levelData.platforms.map((p, idx) => ({
            x: p.x,
            y: p.y,
            w: p.w,
            h: p.h,
            baseX: p.x,
            baseY: p.y,
            prevX: p.x,
            prevY: p.y,
            type: p.type || "solid",
            axis: p.axis || "x",
            range: p.range || 0,
            speed: p.speed || 1.5,
            phase: idx * 0.7,
            cloudState: "idle", // idle | shaking | gone
            cloudTimer: 0,
            cloudAlpha: 1,
            shakeOffsetX: 0,
            shakeOffsetY: 0
        }));

        this.stars = (levelData.stars || []).map((s, idx) => ({
            x: s.x,
            y: s.y,
            collected: false,
            phase: idx * 0.65
        }));

        this.checkpoints = (levelData.checkpoints || []).map((cp) => ({
            x: cp.x,
            y: cp.y,
            activated: false,
            glow: 0
        }));

        this.springs = (levelData.springs || []).map((sp) => ({
            x: sp.x,
            y: sp.y,
            bounceAnim: 0
        }));

        this.portal = {
            x: levelData.portal.x,
            y: levelData.portal.y
        };

        this.respawnPoint = {
            x: levelData.spawn.x,
            y: levelData.spawn.y
        };

        const maxPlatY = this.platforms.reduce((m, p) => Math.max(m, p.baseY + p.h), 520);
        this.fallLimit = Math.max(760, maxPlatY + 250);

        this.player = this._createDefaultPlayer(this.respawnPoint.x, this.respawnPoint.y);

        this.collectedStars = 0;
        this.totalStars = this.stars.length;

        // Kamerayı başlangıç noktasına konumla
        this.camera.x = Math.max(0, this.player.x - this.worldW * 0.32);
        this.camera.y = this.player.y - this.worldH * 0.56;

        this.onHudUpdate(this.collectedStars, this.totalStars, levelData.name);

        this.running = true;
        this.lastTime = performance.now();
        this._loop = this._loop.bind(this);
        this.rafId = requestAnimationFrame(this._loop);
    }

    stop() {
        this.running = false;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    triggerJump() {
        if (!this.running || this.completed) return;
        const p = this.player;

        if (p.onGround || p.coyoteTimer > 0) {
            this._executeJump(false);
        } else if (p.jumpsUsed < p.maxJumps) {
            this._executeJump(true);
        } else {
            p.jumpBufferTimer = this.JUMP_BUFFER;
        }
    }

    _executeJump(isDouble) {
        const p = this.player;
        p.onGround = false;
        p.standingPlatform = null;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;

        if (isDouble) {
            p.vy = this.DOUBLE_JUMP_VY;
            p.jumpsUsed = p.maxJumps;
            p.squashX = 0.84;
            p.squashY = 1.22;
            this._spawnParticles(p.x + p.w / 2, p.y + p.h, 13, {
                colors: ["#ffd75e", "#fff0a6", "#ffffff"],
                speedMin: 40,
                speedMax: 155,
                sizeMin: 2,
                sizeMax: 4.6,
                lifeMin: 0.28,
                lifeMax: 0.56,
                gravity: 160,
                spreadY: 0.4
            });
        } else {
            p.vy = this.JUMP_VY;
            p.jumpsUsed = 1;
            p.squashX = 0.86;
            p.squashY = 1.18;
            this._spawnParticles(p.x + p.w / 2, p.y + p.h, 8, {
                colors: ["#ffd75e", "#fff0a6"],
                speedMin: 28,
                speedMax: 100,
                sizeMin: 1.8,
                sizeMax: 3.6,
                lifeMin: 0.22,
                lifeMax: 0.44,
                gravity: 120
            });
        }

        if (typeof audio !== "undefined" && audio.playJump) {
            audio.playJump(isDouble);
        }
    }

    _loop(now) {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;

        this._update(dt);
        this._render();

        this.rafId = requestAnimationFrame(this._loop);
    }

    _update(dt) {
        this.elapsed += dt;

        if (this.fireworkSoundCooldown > 0) {
            this.fireworkSoundCooldown -= dt;
        }

        if (!this.completed) {
            this._updatePlatforms(dt);
            this._updatePlayer(dt);
            this._updateSprings(dt);
            this._updateCheckpoints(dt);
            this._updateStars();
            this._checkPortal();
            this._updateCamera(dt);
        } else {
            if (this.finaleFireworks) {
                this._updateFireworks(dt);
            }
        }

        this._updateParticles(dt);
    }

    _updatePlatforms(dt) {
        for (const plat of this.platforms) {
            plat.prevX = plat.x;
            plat.prevY = plat.y;

            if (plat.type === "moving") {
                const offset = Math.sin(this.elapsed * plat.speed + plat.phase) * plat.range;
                if (plat.axis === "x") {
                    plat.x = plat.baseX + offset;
                } else {
                    plat.y = plat.baseY + offset;
                }
            } else if (plat.type === "cloud") {
                if (plat.cloudState === "shaking") {
                    plat.cloudTimer -= dt;
                    const progress = 1 - Math.max(0, plat.cloudTimer / 1.25);
                    plat.cloudAlpha = Math.max(0.28, 1 - progress * 0.72);
                    plat.shakeOffsetX = (Math.random() - 0.5) * 5;
                    plat.shakeOffsetY = (Math.random() - 0.5) * 3.5;

                    if (Math.random() < dt * 10) {
                        this._spawnParticles(plat.x + Math.random() * plat.w, plat.y + plat.h * 0.5, 1, {
                            colors: ["#dff9ff", "#a9fff2", "#ffffff"],
                            speedMin: 12,
                            speedMax: 42,
                            sizeMin: 2.5,
                            sizeMax: 5,
                            lifeMin: 0.35,
                            lifeMax: 0.65,
                            gravity: 40
                        });
                    }

                    if (plat.cloudTimer <= 0) {
                        plat.cloudState = "gone";
                        plat.cloudTimer = 2.4;
                        plat.cloudAlpha = 0;
                        plat.shakeOffsetX = 0;
                        plat.shakeOffsetY = 0;
                        if (this.player.standingPlatform === plat) {
                            this.player.standingPlatform = null;
                            this.player.onGround = false;
                        }
                        this._spawnParticles(plat.x + plat.w * 0.5, plat.y + plat.h * 0.5, 14, {
                            colors: ["#ffffff", "#c2f7ff", "#93e5ff"],
                            speedMin: 25,
                            speedMax: 110,
                            sizeMin: 3,
                            sizeMax: 6.5,
                            lifeMin: 0.35,
                            lifeMax: 0.7,
                            gravity: 30,
                            areaW: plat.w * 0.8
                        });
                    }
                } else if (plat.cloudState === "gone") {
                    plat.cloudTimer -= dt;
                    if (plat.cloudTimer <= 0) {
                        plat.cloudState = "idle";
                        plat.cloudAlpha = 0.2;
                    }
                } else {
                    plat.shakeOffsetX = 0;
                    plat.shakeOffsetY = 0;
                    if (plat.cloudAlpha < 1) {
                        plat.cloudAlpha = Math.min(1, plat.cloudAlpha + dt * 2.8);
                    }
                }
            }
        }
    }

    _updatePlayer(dt) {
        const p = this.player;

        // Hareketli platform üzerindeyken platformla birlikte taşı
        if (p.onGround && p.standingPlatform) {
            const sp = p.standingPlatform;
            if (sp.type === "cloud" && sp.cloudState === "gone") {
                p.onGround = false;
                p.standingPlatform = null;
            } else {
                const dx = sp.x - sp.prevX;
                p.x += dx;
                p.y = sp.y - p.h;
            }
        }

        // Yatay hareket
        const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
        if (moveDir !== 0) {
            p.facing = moveDir;
            const accel = p.onGround ? this.ACCEL_GROUND : this.ACCEL_AIR;
            p.vx += moveDir * accel * dt;
            if (Math.abs(p.vx) > this.MOVE_SPEED) {
                p.vx = Math.sign(p.vx) * this.MOVE_SPEED;
            }
        } else {
            const friction = p.onGround ? this.FRICTION_GROUND : this.FRICTION_AIR;
            if (Math.abs(p.vx) <= friction * dt) {
                p.vx = 0;
            } else {
                p.vx -= Math.sign(p.vx) * friction * dt;
            }
        }

        // Zamanlayıcılar
        if (p.onGround) {
            p.coyoteTimer = this.COYOTE_TIME;
            p.jumpsUsed = 0;
        } else if (p.coyoteTimer > 0) {
            p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
        }

        if (p.jumpBufferTimer > 0) {
            p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
            if (p.onGround || p.coyoteTimer > 0) {
                this._executeJump(false);
            }
        }

        // Yerçekimi
        if (!p.onGround) {
            p.vy = Math.min(this.MAX_FALL, p.vy + this.GRAVITY * dt);
        }

        const prevBottom = p.y + p.h;
        const wasOnGround = p.onGround;

        p.x += p.vx * dt;
        if (p.x < 0) {
            p.x = 0;
            if (p.vx < 0) p.vx = 0;
        }

        p.y += p.vy * dt;
        const newBottom = p.y + p.h;

        // Platform üst yüzey çarpışması
        let landedPlatform = null;
        if (p.vy >= 0) {
            for (const plat of this.platforms) {
                if (plat.type === "cloud" && plat.cloudState === "gone") continue;

                const horizOverlap = p.x + p.w - 4 > plat.x && p.x + 4 < plat.x + plat.w;
                if (!horizOverlap) continue;

                const platDy = plat.y - plat.prevY;
                const tolerance = Math.max(12, Math.abs(platDy) + 10);

                if (prevBottom <= plat.prevY + tolerance && newBottom >= plat.y - 2) {
                    if (!landedPlatform || plat.y < landedPlatform.y) {
                        landedPlatform = plat;
                    }
                }
            }
        }

        if (landedPlatform) {
            p.y = landedPlatform.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.standingPlatform = landedPlatform;
            p.jumpsUsed = 0;

            if (!wasOnGround) {
                p.squashX = 1.18;
                p.squashY = 0.84;
            }

            if (landedPlatform.type === "cloud" && landedPlatform.cloudState === "idle") {
                landedPlatform.cloudState = "shaking";
                landedPlatform.cloudTimer = 1.25;
            }
        } else {
            p.onGround = false;
            p.standingPlatform = null;
        }

        // Squash & stretch yumuşak dönüş
        p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
        p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);

        // Koşu animasyonu ve ayaklardan çıkan altın ışıltı partikülleri
        if (p.onGround && Math.abs(p.vx) > 25) {
            p.runCycle += dt * (Math.abs(p.vx) * 0.048);
            p.trailTimer -= dt;
            if (p.trailTimer <= 0) {
                p.trailTimer = 0.065;
                this._spawnParticles(
                    p.x + p.w * 0.5 - p.facing * 8,
                    p.y + p.h - 2 - Math.random() * 6,
                    1,
                    {
                        colors: ["#ffd75e", "#fff0a6"],
                        speedMin: 10,
                        speedMax: 38,
                        sizeMin: 1.6,
                        sizeMax: 3.3,
                        lifeMin: 0.28,
                        lifeMax: 0.55,
                        gravity: -16
                    }
                );
            }
        } else if (!p.onGround) {
            p.trailTimer -= dt;
            if (p.trailTimer <= 0) {
                p.trailTimer = 0.09;
                this._spawnParticles(
                    p.x + p.w * 0.5 + (Math.random() - 0.5) * 10,
                    p.y + p.h - 2,
                    1,
                    {
                        colors: ["#ffd75e", "#fff0a6"],
                        speedMin: 6,
                        speedMax: 24,
                        sizeMin: 1.4,
                        sizeMax: 2.8,
                        lifeMin: 0.22,
                        lifeMax: 0.42,
                        gravity: 25
                    }
                );
            }
        } else {
            p.runCycle = 0;
        }

        // Göz kırpma
        p.blinkTimer -= dt;
        if (p.blinkTimer <= 0) {
            if (p.blinking) {
                p.blinking = false;
                p.blinkTimer = 2.4 + Math.random() * 3.2;
            } else {
                p.blinking = true;
                p.blinkTimer = 0.13;
            }
        }

        // Aşağı düşme kontrolü -> son checkpoint veya spawn
        if (p.y > this.fallLimit) {
            this._respawnPlayer();
        }
    }

    _respawnPlayer() {
        const p = this.player;
        p.x = this.respawnPoint.x;
        p.y = this.respawnPoint.y;
        p.vx = 0;
        p.vy = 0;
        p.onGround = false;
        p.standingPlatform = null;
        p.jumpsUsed = 0;
        p.coyoteTimer = 0;

        // Bulutları yeniden canlandır
        for (const plat of this.platforms) {
            if (plat.type === "cloud") {
                plat.cloudState = "idle";
                plat.cloudTimer = 0;
                plat.cloudAlpha = 1;
                plat.shakeOffsetX = 0;
                plat.shakeOffsetY = 0;
            }
        }

        this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, {
            colors: ["#ffd75e", "#fff0a6", "#ffffff"],
            speedMin: 40,
            speedMax: 160,
            sizeMin: 2,
            sizeMax: 4.8,
            lifeMin: 0.35,
            lifeMax: 0.7,
            gravity: 60
        });
    }

    _updateSprings(dt) {
        const p = this.player;
        const pCx = p.x + p.w * 0.5;
        const pBottom = p.y + p.h;

        for (const sp of this.springs) {
            if (sp.bounceAnim > 0) {
                sp.bounceAnim = Math.max(0, sp.bounceAnim - dt * 3.2);
            }

            if (
                p.vy >= -40 &&
                Math.abs(pCx - sp.x) < 28 &&
                pBottom >= sp.y - 22 &&
                pBottom <= sp.y + 12
            ) {
                p.vy = this.SPRING_VY;
                p.y = sp.y - p.h - 4;
                p.onGround = false;
                p.standingPlatform = null;
                p.jumpsUsed = 0;
                p.squashX = 0.76;
                p.squashY = 1.32;
                sp.bounceAnim = 1;

                this._spawnParticles(sp.x, sp.y - 8, 20, {
                    colors: ["#ffd75e", "#fff0a6", "#ffffff", "#a78bfa"],
                    speedMin: 60,
                    speedMax: 240,
                    sizeMin: 2,
                    sizeMax: 5,
                    lifeMin: 0.32,
                    lifeMax: 0.68,
                    gravity: 220
                });

                if (typeof audio !== "undefined" && audio.playSpring) {
                    audio.playSpring();
                }
            }
        }
    }

    _updateCheckpoints(dt) {
        const p = this.player;
        const pCx = p.x + p.w * 0.5;
        const pCy = p.y + p.h * 0.5;

        for (const cp of this.checkpoints) {
            if (cp.activated) {
                cp.glow = Math.min(1, cp.glow + dt * 3);
                continue;
            }

            if (Math.abs(pCx - cp.x) < 40 && Math.abs(pCy - (cp.y - 34)) < 52) {
                cp.activated = true;
                cp.glow = 0.25;
                this.respawnPoint = {
                    x: cp.x - p.w * 0.5,
                    y: cp.y - p.h - 6
                };

                this._spawnParticles(cp.x, cp.y - 42, 24, {
                    colors: ["#ffd75e", "#fff0a6", "#ffffff"],
                    speedMin: 40,
                    speedMax: 185,
                    sizeMin: 2.2,
                    sizeMax: 5.2,
                    lifeMin: 0.4,
                    lifeMax: 0.85,
                    gravity: 90
                });

                if (typeof audio !== "undefined" && audio.playCheckpoint) {
                    audio.playCheckpoint();
                }
            }
        }
    }

    _updateStars() {
        const p = this.player;
        const pCx = p.x + p.w * 0.5;
        const pCy = p.y + p.h * 0.5;

        for (const st of this.stars) {
            if (st.collected) continue;
            const bobY = st.y + Math.sin(this.elapsed * 3.4 + st.phase) * 5;
            const dist = Math.hypot(pCx - st.x, pCy - bobY);

            if (dist < 29) {
                st.collected = true;
                this.collectedStars++;

                this._spawnParticles(st.x, bobY, 16, {
                    colors: ["#ffd75e", "#fff0a6", "#ffffff"],
                    speedMin: 45,
                    speedMax: 195,
                    sizeMin: 2,
                    sizeMax: 4.8,
                    lifeMin: 0.3,
                    lifeMax: 0.65,
                    gravity: 110
                });

                if (typeof audio !== "undefined" && audio.playStar) {
                    audio.playStar();
                }

                this.onHudUpdate(this.collectedStars, this.totalStars, this.level.name);
            }
        }
    }

    _checkPortal() {
        const p = this.player;
        const pCx = p.x + p.w * 0.5;
        const pCy = p.y + p.h * 0.5;
        const portalCy = this.portal.y - 44;

        if (Math.hypot(pCx - this.portal.x, pCy - portalCy) < 44) {
            this.completed = true;
            this.keys.left = false;
            this.keys.right = false;
            p.vx = 0;
            p.vy = 0;

            this._spawnParticles(this.portal.x, portalCy, 36, {
                colors: ["#ffd75e", "#fff0a6", "#ffffff", "#a78bfa"],
                speedMin: 55,
                speedMax: 240,
                sizeMin: 2.5,
                sizeMax: 5.5,
                lifeMin: 0.45,
                lifeMax: 1.0,
                gravity: 80
            });

            if (typeof audio !== "undefined" && audio.playPortal) {
                audio.playPortal();
            }

            let earnedStars = 1;
            if (this.totalStars === 0) {
                earnedStars = 3;
            } else {
                const ratio = this.collectedStars / this.totalStars;
                if (ratio >= 0.85) earnedStars = 3;
                else if (ratio >= 0.5) earnedStars = 2;
                else earnedStars = 1;
            }

            if (this.level.isFinale) {
                this.finaleFireworks = true;
                this.fireworkTimer = 0.25;
                this._launchFirework(true);
                this._launchFirework(true);
            }

            this.onLevelComplete(this.level, earnedStars);
        }
    }

    _updateCamera(dt) {
        const p = this.player;
        const targetX = Math.max(0, p.x - this.worldW * 0.36);
        const targetY = p.y - this.worldH * 0.56;

        const smooth = 1 - Math.exp(-7.5 * dt);
        this.camera.x += (targetX - this.camera.x) * smooth;
        this.camera.y += (targetY - this.camera.y) * smooth;

        this.camera.y = Math.max(-220, Math.min(180, this.camera.y));
    }

    _spawnParticles(x, y, count, opts) {
        const colors = opts.colors || ["#ffd75e", "#ffffff"];
        const areaW = opts.areaW || 0;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = opts.speedMin + Math.random() * (opts.speedMax - opts.speedMin);
            const life = opts.lifeMin + Math.random() * (opts.lifeMax - opts.lifeMin);
            this.particles.push({
                x: x + (Math.random() - 0.5) * areaW,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed * (opts.spreadY || 1),
                size: opts.sizeMin + Math.random() * (opts.sizeMax - opts.sizeMin),
                color: colors[Math.floor(Math.random() * colors.length)],
                life,
                maxLife: life,
                gravity: opts.gravity !== undefined ? opts.gravity : 140,
                screenSpace: Boolean(opts.screenSpace),
                drag: opts.drag || 0.98
            });
        }
    }

    _launchFirework(instantBurst = false) {
        const palettes = [
            ["#ffd75e", "#fff0a6", "#ffffff"],
            ["#ff6b9d", "#ffb3d1", "#ffd75e"],
            ["#45f0d8", "#a9fff2", "#ffffff"],
            ["#a78bfa", "#ddd6fe", "#ffd75e"],
            ["#ff9e64", "#ffd75e", "#fff5cc"]
        ];
        const palette = palettes[Math.floor(Math.random() * palettes.length)];
        const tx = this.viewW * (0.14 + Math.random() * 0.72);
        const ty = this.viewH * (0.12 + Math.random() * 0.38);

        if (instantBurst) {
            this._explodeFirework(tx, ty, palette);
            return;
        }

        this.fireworkRockets.push({
            x: tx + (Math.random() - 0.5) * 90,
            y: this.viewH + 15,
            tx,
            ty,
            speed: 520 + Math.random() * 200,
            palette,
            trailTimer: 0
        });
    }

    _explodeFirework(x, y, palette) {
        const count = 42 + Math.floor(Math.random() * 24);
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
            const speed = 75 + Math.random() * 210;
            const life = 0.85 + Math.random() * 0.75;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2.2 + Math.random() * 3.2,
                color: palette[Math.floor(Math.random() * palette.length)],
                life,
                maxLife: life,
                gravity: 165,
                screenSpace: true,
                drag: 0.965
            });
        }

        this._spawnParticles(x, y, 14, {
            colors: ["#ffffff", "#fff0a6"],
            speedMin: 15,
            speedMax: 70,
            sizeMin: 2.5,
            sizeMax: 4.5,
            lifeMin: 0.3,
            lifeMax: 0.55,
            gravity: 40,
            screenSpace: true,
            drag: 0.94
        });

        if (this.fireworkSoundCooldown <= 0 && typeof audio !== "undefined" && audio.playFirework) {
            audio.playFirework();
            this.fireworkSoundCooldown = 0.28;
        }
    }

    _updateFireworks(dt) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
            this._launchFirework(false);
            if (Math.random() < 0.35) {
                this._launchFirework(false);
            }
            this.fireworkTimer = 0.48 + Math.random() * 0.45;
        }

        for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
            const r = this.fireworkRockets[i];
            const dx = r.tx - r.x;
            const dy = r.ty - r.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= r.speed * dt + 8) {
                this._explodeFirework(r.tx, r.ty, r.palette);
                this.fireworkRockets.splice(i, 1);
                continue;
            }

            r.x += (dx / dist) * r.speed * dt;
            r.y += (dy / dist) * r.speed * dt;
            r.trailTimer -= dt;
            if (r.trailTimer <= 0) {
                r.trailTimer = 0.025;
                this.particles.push({
                    x: r.x,
                    y: r.y,
                    vx: (Math.random() - 0.5) * 20,
                    vy: 30 + Math.random() * 35,
                    size: 2.2,
                    color: r.palette[0],
                    life: 0.32,
                    maxLife: 0.32,
                    gravity: 60,
                    screenSpace: true,
                    drag: 0.96
                });
            }
        }
    }

    _updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.life -= dt;
            if (pt.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            const dragPow = Math.pow(pt.drag, dt * 60);
            pt.vx *= dragPow;
            pt.vy = pt.vy * dragPow + pt.gravity * dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
        }
    }

    // ==================== RENDER ====================
    _render() {
        const ctx = this.ctx;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        const theme = this.level ? this.level.theme : "forest";

        // 1. Ekran uzayı arka plan (gökyüzü, yıldızlar, hilal, tema silüetleri)
        this._drawBackground(ctx, theme);

        // 2. Dünya uzayı (kamera dönüşümü)
        ctx.save();
        ctx.scale(this.scale, this.scale);
        ctx.translate(-this.camera.x, -this.camera.y);

        this._drawPlatforms(ctx, theme);
        this._drawSprings(ctx);
        this._drawCheckpoints(ctx);
        this._drawPortal(ctx);
        this._drawStars(ctx);
        this._drawPlayer(ctx);
        this._drawParticles(ctx, false);

        ctx.restore();

        // 3. Ekran uzayı havai fişekleri (9. bölüm finali)
        if (this.finaleFireworks) {
            this._drawFireworkRockets(ctx);
            this._drawParticles(ctx, true);
        }
    }

    _drawBackground(ctx, theme) {
        const w = this.viewW;
        const h = this.viewH;

        // Gökyüzü degrade
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        if (theme === "city") {
            sky.addColorStop(0, "#080618");
            sky.addColorStop(0.55, "#191238");
            sky.addColorStop(1, "#2a1e52");
        } else if (theme === "aurora") {
            sky.addColorStop(0, "#040812");
            sky.addColorStop(0.52, "#08172b");
            sky.addColorStop(1, "#0f243d");
        } else {
            sky.addColorStop(0, "#050713");
            sky.addColorStop(0.55, "#0c1430");
            sky.addColorStop(1, "#152247");
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Uzak parallax yıldızlar
        for (const s of this.bgStars) {
            const px = ((s.x * w * 1.4 - this.camera.x * s.depth) % (w + 40) + (w + 40)) % (w + 40) - 20;
            const py = s.y * h;
            const twinkle = 0.45 + 0.55 * Math.sin(this.elapsed * s.speed + s.phase);

            ctx.globalAlpha = twinkle;
            ctx.fillStyle = s.gold ? "#ffe58f" : "#ffffff";
            ctx.beginPath();
            ctx.arc(px, py, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Aurora kuzey ışıkları
        if (theme === "aurora") {
            this._drawAuroraLights(ctx, w, h);
        }

        // Parlayan altın hilal (parallax)
        this._drawCrescentMoon(ctx, w, h);

        // Tema parallax silüetleri
        if (theme === "forest") {
            this._drawForestSilhouettes(ctx, w, h);
        } else if (theme === "city") {
            this._drawCitySilhouettes(ctx, w, h);
        } else if (theme === "aurora") {
            this._drawAuroraMountains(ctx, w, h);
        }
    }

    _drawCrescentMoon(ctx, w, h) {
        const mx = w * 0.78 - (this.camera.x * 0.02) % (w * 0.35);
        const my = Math.max(76, h * 0.17);
        const r = Math.min(42, Math.max(26, w * 0.036));

        const glow = ctx.createRadialGradient(mx, my, r * 0.4, mx, my, r * 3.8);
        glow.addColorStop(0, "rgba(255, 224, 120, 0.36)");
        glow.addColorStop(0.45, "rgba(255, 215, 94, 0.12)");
        glow.addColorStop(1, "rgba(255, 215, 94, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mx, my, r * 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(-0.32);

        ctx.fillStyle = "#ffe27a";
        ctx.shadowColor = "rgba(255, 215, 94, 0.85)";
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.arc(0, 0, r, 0.42, Math.PI * 2 - 0.42, false);
        ctx.arc(r * 0.42, 0, r * 0.84, Math.PI * 2 - 0.56, 0.56, true);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    _drawAuroraLights(ctx, w, h) {
        const ribbons = [
            { yBase: h * 0.24, amp: 34, freq: 0.0042, speed: 0.75, colorTop: "rgba(69, 240, 216, 0)", colorMid: "rgba(69, 240, 216, 0.26)", height: h * 0.3 },
            { yBase: h * 0.18, amp: 44, freq: 0.0031, speed: -0.55, colorTop: "rgba(167, 139, 250, 0)", colorMid: "rgba(167, 139, 250, 0.22)", height: h * 0.32 },
            { yBase: h * 0.31, amp: 26, freq: 0.0055, speed: 0.95, colorTop: "rgba(56, 224, 196, 0)", colorMid: "rgba(96, 245, 210, 0.18)", height: h * 0.24 }
        ];

        ctx.save();
        for (const rb of ribbons) {
            const grad = ctx.createLinearGradient(0, rb.yBase - rb.height * 0.5, 0, rb.yBase + rb.height);
            grad.addColorStop(0, rb.colorTop);
            grad.addColorStop(0.45, rb.colorMid);
            grad.addColorStop(1, rb.colorTop);

            ctx.fillStyle = grad;
            ctx.beginPath();
            const step = 28;
            for (let x = -step; x <= w + step; x += step) {
                const y =
                    rb.yBase +
                    Math.sin(x * rb.freq + this.elapsed * rb.speed + this.camera.x * 0.0008) * rb.amp +
                    Math.cos(x * rb.freq * 1.9 - this.elapsed * 0.5) * (rb.amp * 0.4);
                if (x === -step) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            for (let x = w + step; x >= -step; x -= step) {
                const y =
                    rb.yBase +
                    rb.height +
                    Math.sin(x * rb.freq + this.elapsed * rb.speed * 0.8 + 1.2) * (rb.amp * 0.65);
                ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    _drawForestSilhouettes(ctx, w, h) {
        const drawLayer = (trees, speed, color, baseY) => {
            const span = 2200;
            const offset = (this.camera.x * speed) % span;
            ctx.fillStyle = color;

            for (const t of trees) {
                let tx = t.x - offset;
                while (tx < -140) tx += span;
                while (tx > w + 140) tx -= span;
                if (tx < -140 || tx > w + 140) continue;

                const topY = baseY - t.h;
                for (let tier = 0; tier < 3; tier++) {
                    const ty = topY + tier * (t.h * 0.25);
                    const tw = t.w * (0.52 + tier * 0.28);
                    const th = t.h * 0.46;
                    ctx.beginPath();
                    ctx.moveTo(tx, ty);
                    ctx.lineTo(tx - tw * 0.5, ty + th);
                    ctx.lineTo(tx + tw * 0.5, ty + th);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.fillRect(0, baseY - 12, w, h - baseY + 20);
        };

        drawLayer(this.bgTreesFar, 0.14, "#0a1126", h * 0.94);
        drawLayer(this.bgTreesNear, 0.28, "#070b1a", h * 1.01);
    }

    _drawCitySilhouettes(ctx, w, h) {
        const drawLayer = (buildings, speed, bodyColor, winAlpha, baseY) => {
            const span = 2400;
            const offset = (this.camera.x * speed) % span;

            for (const b of buildings) {
                let bx = b.x - offset;
                while (bx < -200) bx += span;
                while (bx > w + 200) bx -= span;
                if (bx + b.w < -40 || bx > w + 40) continue;

                const by = baseY - b.h;
                ctx.fillStyle = bodyColor;
                ctx.fillRect(bx, by, b.w, b.h + 40);

                ctx.fillStyle = "rgba(167, 139, 250, 0.12)";
                ctx.fillRect(bx, by, b.w, 2);

                for (const win of b.windows) {
                    const pulse = 0.72 + 0.28 * Math.sin(this.elapsed * 1.4 + win.flicker);
                    ctx.fillStyle = win.warm
                        ? `rgba(255, 220, 115, ${winAlpha * pulse})`
                        : `rgba(195, 180, 255, ${winAlpha * 0.7 * pulse})`;
                    ctx.fillRect(bx + win.ox, by + win.oy, 6, 9);
                }
            }
        };

        drawLayer(this.bgBuildingsFar, 0.12, "#120d29", 0.35, h * 0.96);
        drawLayer(this.bgBuildingsNear, 0.24, "#0a081b", 0.62, h * 1.02);
    }

    _drawAuroraMountains(ctx, w, h) {
        const span = 2600;
        const offset = (this.camera.x * 0.14) % span;
        const baseY = h * 0.98;

        ctx.fillStyle = "#081224";
        for (const m of this.bgMountains) {
            let mx = m.x - offset;
            while (mx < -320) mx += span;
            while (mx > w + 320) mx -= span;

            ctx.beginPath();
            ctx.moveTo(mx - m.w * 0.5, baseY + 30);
            ctx.lineTo(mx, baseY - m.h);
            ctx.lineTo(mx + m.w * 0.5, baseY + 30);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillRect(0, baseY - 8, w, 40);
    }

    _drawPlatforms(ctx, theme) {
        for (const plat of this.platforms) {
            if (plat.type === "cloud") {
                if (plat.cloudState === "gone") {
                    ctx.save();
                    ctx.strokeStyle = "rgba(169, 255, 242, 0.14)";
                    ctx.setLineDash([6, 6]);
                    ctx.lineWidth = 1.5;
                    this._roundRect(ctx, plat.x + 2, plat.y + 4, plat.w - 4, plat.h - 8, 12);
                    ctx.stroke();
                    ctx.restore();
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = plat.cloudAlpha;
                const cx = plat.x + plat.shakeOffsetX;
                const cy = plat.y + plat.shakeOffsetY;

                const grad = ctx.createLinearGradient(cx, cy, cx, cy + plat.h);
                grad.addColorStop(0, "rgba(225, 252, 255, 0.92)");
                grad.addColorStop(1, "rgba(128, 224, 232, 0.58)");
                ctx.fillStyle = grad;
                ctx.shadowColor = "rgba(69, 240, 216, 0.45)";
                ctx.shadowBlur = 14;

                this._roundRect(ctx, cx, cy + 4, plat.w, plat.h - 4, 14);
                ctx.fill();

                const puffs = Math.max(3, Math.floor(plat.w / 34));
                for (let i = 0; i < puffs; i++) {
                    const px = cx + 18 + (i * (plat.w - 36)) / Math.max(1, puffs - 1);
                    const pr = 11 + (i % 2) * 3.5;
                    ctx.beginPath();
                    ctx.arc(px, cy + 7, pr, Math.PI, 0);
                    ctx.fill();
                }

                ctx.shadowBlur = 0;
                ctx.fillStyle = "rgba(255, 244, 188, 0.85)";
                ctx.fillRect(cx + 10, cy + 3, plat.w - 20, 2.5);
                ctx.restore();
                continue;
            }

            ctx.save();
            const bodyGrad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
            if (theme === "city") {
                bodyGrad.addColorStop(0, "#1c1736");
                bodyGrad.addColorStop(1, "#0c0a1b");
            } else if (theme === "aurora") {
                bodyGrad.addColorStop(0, "#13233b");
                bodyGrad.addColorStop(1, "#09111f");
            } else {
                bodyGrad.addColorStop(0, "#14192e");
                bodyGrad.addColorStop(1, "#080b16");
            }

            ctx.fillStyle = bodyGrad;
            this._roundRect(ctx, plat.x, plat.y, plat.w, plat.h, 8);
            ctx.fill();

            ctx.strokeStyle =
                plat.type === "moving"
                    ? "rgba(167, 139, 250, 0.42)"
                    : "rgba(255, 215, 94, 0.22)";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            if (plat.type === "moving") {
                ctx.fillStyle = "rgba(167, 139, 250, 0.55)";
                const dotCount = 3;
                for (let i = 0; i < dotCount; i++) {
                    const dx = plat.x + plat.w * 0.5 + (i - 1) * 16;
                    ctx.beginPath();
                    ctx.arc(dx, plat.y + plat.h * 0.62, 2.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.shadowColor = "rgba(255, 215, 94, 0.78)";
            ctx.shadowBlur = 10;
            const topGrad = ctx.createLinearGradient(plat.x, plat.y, plat.x + plat.w, plat.y);
            topGrad.addColorStop(0, "rgba(255, 215, 94, 0.65)");
            topGrad.addColorStop(0.5, "#fff0a6");
            topGrad.addColorStop(1, "rgba(255, 215, 94, 0.65)");
            ctx.fillStyle = topGrad;
            this._roundRect(ctx, plat.x + 2, plat.y, plat.w - 4, 3.5, 2);
            ctx.fill();

            ctx.restore();
        }
    }

    _drawSprings(ctx) {
        for (const sp of this.springs) {
            ctx.save();
            const stretch = Math.sin(sp.bounceAnim * Math.PI) * 14;
            const h = 14 + stretch;
            const w = 36 - stretch * 0.35;
            const baseY = sp.y;
            const topY = baseY - h;

            ctx.fillStyle = "#1b1d30";
            ctx.fillRect(sp.x - 18, baseY - 5, 36, 5);

            ctx.strokeStyle = "#ffd75e";
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(sp.x - 11, baseY - 5);
            ctx.lineTo(sp.x + 11, baseY - 5 - h * 0.32);
            ctx.lineTo(sp.x - 11, baseY - 5 - h * 0.66);
            ctx.lineTo(sp.x + 11, topY + 3);
            ctx.stroke();

            ctx.shadowColor = "rgba(255, 215, 94, 0.85)";
            ctx.shadowBlur = 12;
            ctx.fillStyle = "#ffe580";
            this._roundRect(ctx, sp.x - w * 0.5, topY - 4, w, 7, 3.5);
            ctx.fill();

            this._drawStarShape(ctx, sp.x, topY - 12 - stretch * 0.3, 5, 6.5, 3.1, "#fff0a6");
            ctx.restore();
        }
    }

    _drawCheckpoints(ctx) {
        for (const cp of this.checkpoints) {
            ctx.save();
            const x = cp.x;
            const y = cp.y;

            ctx.strokeStyle = cp.activated ? "#ffd75e" : "#5d6585";
            ctx.lineWidth = 3.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y - 48);
            ctx.quadraticCurveTo(x, y - 56, x + 10, y - 54);
            ctx.stroke();

            const lx = x + 10;
            const ly = y - 44;

            if (cp.activated) {
                const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 5);
                const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36 * pulse);
                halo.addColorStop(0, "rgba(255, 232, 130, 0.72)");
                halo.addColorStop(0.5, "rgba(255, 215, 94, 0.22)");
                halo.addColorStop(1, "rgba(255, 215, 94, 0)");
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(lx, ly, 36 * pulse, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = cp.activated ? "#ffe47a" : "#252b44";
            ctx.strokeStyle = cp.activated ? "#fff5c2" : "#707a9e";
            ctx.lineWidth = 1.6;
            this._roundRect(ctx, lx - 7, ly - 9, 14, 18, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = cp.activated ? "#ffd75e" : "#495273";
            ctx.beginPath();
            ctx.moveTo(lx - 9, ly - 9);
            ctx.lineTo(lx, ly - 15);
            ctx.lineTo(lx + 9, ly - 9);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }
    }

    _drawPortal(ctx) {
        const px = this.portal.x;
        const py = this.portal.y - 44;
        const pulse = 1 + Math.sin(this.elapsed * 3.2) * 0.065;
        const outerR = 36 * pulse;

        ctx.save();

        ctx.fillStyle = "#161a30";
        this._roundRect(ctx, px - 28, this.portal.y - 8, 56, 8, 4);
        ctx.fill();
        ctx.fillStyle = "#ffd75e";
        ctx.fillRect(px - 22, this.portal.y - 8, 44, 2);

        const glow = ctx.createRadialGradient(px, py, 6, px, py, outerR * 1.9);
        glow.addColorStop(0, "rgba(255, 236, 150, 0.48)");
        glow.addColorStop(0.5, "rgba(255, 215, 94, 0.18)");
        glow.addColorStop(1, "rgba(255, 215, 94, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, outerR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        const core = ctx.createRadialGradient(px, py, 2, px, py, outerR * 0.85);
        core.addColorStop(0, "rgba(255, 248, 205, 0.9)");
        core.addColorStop(0.55, "rgba(255, 215, 94, 0.36)");
        core.addColorStop(1, "rgba(24, 26, 56, 0.5)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(px, py, outerR * 0.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffd75e";
        ctx.lineWidth = 3.2;
        ctx.shadowColor = "rgba(255, 215, 94, 0.9)";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(px, py, outerR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.elapsed * 0.9);
        ctx.strokeStyle = "rgba(255, 240, 166, 0.72)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([8, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, outerR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.28 + Math.sin(this.elapsed * 2) * 0.08);
        ctx.fillStyle = "#fff4bd";
        ctx.shadowColor = "#ffd75e";
        ctx.shadowBlur = 14;
        const mr = 14 * pulse;
        ctx.beginPath();
        ctx.arc(0, 0, mr, 0.45, Math.PI * 2 - 0.45, false);
        ctx.arc(mr * 0.44, 0, mr * 0.82, Math.PI * 2 - 0.58, 0.58, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.restore();
    }

    _drawStars(ctx) {
        for (const st of this.stars) {
            if (st.collected) continue;
            const bobY = st.y + Math.sin(this.elapsed * 3.4 + st.phase) * 5;
            const rot = Math.sin(this.elapsed * 2 + st.phase) * 0.16;

            ctx.save();
            ctx.translate(st.x, bobY);
            ctx.rotate(rot);

            const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
            glow.addColorStop(0, "rgba(255, 232, 130, 0.55)");
            glow.addColorStop(1, "rgba(255, 215, 94, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowColor = "rgba(255, 215, 94, 0.9)";
            ctx.shadowBlur = 10;
            this._drawStarShape(ctx, 0, 0, 5, 11.5, 5.2, "#ffd75e");
            this._drawStarShape(ctx, 0, 0, 5, 6.2, 2.8, "#fff7cc");
            ctx.restore();
        }
    }

    // ==================== KLASİK KIRMIZI SÜPER MARİO ====================
    _drawPlayer(ctx) {
        const p = this.player;
        const cx = p.x + p.w * 0.5;
        const bottomY = p.y + p.h;
        const inAir = !p.onGround;
        const isRunning = p.onGround && Math.abs(p.vx) > 20;
        const swing = isRunning ? Math.sin(p.runCycle) : 0;
        const bob = isRunning ? Math.abs(Math.sin(p.runCycle)) * -2.2 : 0;

        ctx.save();
        ctx.translate(cx, bottomY + bob);

        // Karanlık gece gökyüzünde çok net seçilmesi için yumuşak arka aydınlık parıltı
        const softHalo = ctx.createRadialGradient(0, -23, 5, 0, -23, 34);
        softHalo.addColorStop(0, "rgba(255, 244, 205, 0.24)");
        softHalo.addColorStop(0.55, "rgba(255, 224, 130, 0.08)");
        softHalo.addColorStop(1, "rgba(255, 224, 130, 0)");
        ctx.fillStyle = softHalo;
        ctx.beginPath();
        ctx.arc(0, -23, 34, 0, Math.PI * 2);
        ctx.fill();

        // Yön ve squash-stretch ölçekleme
        ctx.scale(p.facing * p.squashX, p.squashY);

        // Hafif dış parlama (tüm karakter silüetini belirginleştirir)
        ctx.shadowColor = "rgba(255, 245, 214, 0.42)";
        ctx.shadowBlur = 7;

        // --- 1. ARKA KOL (Kırmızı kol + Beyaz eldiven) ---
        ctx.save();
        ctx.translate(-4, -22);
        if (inAir) {
            ctx.rotate(0.75);
        } else {
            ctx.rotate(-swing * 0.72 + 0.12);
        }
        ctx.fillStyle = "#c91d1a";
        this._roundRect(ctx, -3.2, -1, 6.4, 11.5, 3);
        ctx.fill();
        ctx.fillStyle = "#eef2f7";
        ctx.beginPath();
        ctx.arc(0, 11, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // --- 2. ARKA BACAK VE KAHVERENGİ AYAKKABI ---
        ctx.save();
        ctx.translate(-3.5, -10);
        if (inAir) {
            ctx.rotate(0.52);
        } else {
            ctx.rotate(-swing * 0.65);
        }
        // Mavi tulum paçası
        ctx.fillStyle = "#194bb8";
        this._roundRect(ctx, -3.8, -1, 7.6, 8.5, 2.8);
        ctx.fill();
        // Kahverengi ayakkabı
        ctx.fillStyle = "#6e3819";
        this._roundRect(ctx, -4.2, 5.2, 11.2, 5.2, 2.6);
        ctx.fill();
        ctx.fillStyle = "#4d240d";
        ctx.fillRect(-3.6, 9.2, 10, 1.3);
        ctx.restore();

        // --- 3. GÖVDE (Kırmızı uzun kollu üst + Mavi tulum + 2 Sarı düğme) ---
        // Kırmızı üst
        ctx.fillStyle = "#e52521";
        this._roundRect(ctx, -8.8, -25.5, 17.6, 14.5, 6);
        ctx.fill();

        // Mavi tulum alt gövde
        ctx.fillStyle = "#2260e0";
        ctx.strokeStyle = "rgba(255, 245, 220, 0.25)";
        ctx.lineWidth = 0.9;
        this._roundRect(ctx, -9.2, -18.5, 18.4, 11.5, 5);
        ctx.fill();
        ctx.stroke();

        // Tulum askıları
        ctx.fillStyle = "#2260e0";
        this._roundRect(ctx, -6.5, -25, 3.8, 8.5, 1.6);
        ctx.fill();
        this._roundRect(ctx, 2.5, -25, 3.8, 8.5, 1.6);
        ctx.fill();

        // Tulum ön göğüs kısmı
        ctx.fillStyle = "#2b6ef2";
        this._roundRect(ctx, -5.5, -19.5, 11.8, 7, 2.2);
        ctx.fill();

        // İki parlak sarı düğme
        ctx.shadowColor = "rgba(255, 215, 94, 0.7)";
        ctx.shadowBlur = 4;
        ctx.fillStyle = "#ffe047";
        ctx.beginPath();
        ctx.arc(-4.2, -17.3, 1.9, 0, Math.PI * 2);
        ctx.arc(4.6, -17.3, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff9c4";
        ctx.beginPath();
        ctx.arc(-4.7, -17.8, 0.7, 0, Math.PI * 2);
        ctx.arc(4.1, -17.8, 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Hafif dış parlama geri yükle
        ctx.shadowColor = "rgba(255, 245, 214, 0.42)";
        ctx.shadowBlur = 7;

        // --- 4. ÖN BACAK VE KAHVERENGİ AYAKKABI ---
        ctx.save();
        ctx.translate(3.8, -10);
        if (inAir) {
            ctx.rotate(-0.62);
        } else {
            ctx.rotate(swing * 0.65);
        }
        ctx.fillStyle = "#2566eb";
        this._roundRect(ctx, -3.8, -1, 7.6, 8.5, 2.8);
        ctx.fill();
        ctx.fillStyle = "#82431e";
        this._roundRect(ctx, -3.8, 5.2, 11.6, 5.2, 2.6);
        ctx.fill();
        ctx.fillStyle = "#5c2c11";
        ctx.fillRect(-3.2, 9.2, 10.4, 1.3);
        ctx.restore();

        // --- 5. KAFA, SAÇ, YÜZ, BURUN, GÖZLER VE BIYIK ---
        // Arka kahverengi saç
        ctx.fillStyle = "#592c13";
        ctx.beginPath();
        ctx.arc(-6.2, -31.5, 5.8, 0, Math.PI * 2);
        ctx.fill();

        // Ten rengi kafa
        ctx.fillStyle = "#ffcaa0";
        ctx.strokeStyle = "rgba(255, 246, 232, 0.35)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(1.2, -32.2, 9.2, 8.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Kulak
        ctx.fillStyle = "#f7ba8d";
        ctx.beginPath();
        ctx.arc(-6.8, -31.5, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Kahverengi favori (sideburn)
        ctx.fillStyle = "#592c13";
        this._roundRect(ctx, -6.2, -35.8, 3.6, 6.2, 1.6);
        ctx.fill();

        // Net gözler
        ctx.shadowBlur = 0;
        if (p.blinking) {
            ctx.strokeStyle = "#2b1608";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(2.4, -34.2);
            ctx.lineTo(5.6, -34.2);
            ctx.moveTo(7.1, -34.2);
            ctx.lineTo(9.4, -34.2);
            ctx.stroke();
        } else {
            // Sol (arka-iç) göz
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(3.6, -34.3, 1.9, 2.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#162955";
            ctx.beginPath();
            ctx.ellipse(4.1, -34.3, 1.15, 1.9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(3.6, -35.1, 0.65, 0, Math.PI * 2);
            ctx.fill();

            // Sağ (ön) göz
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(8.0, -34.3, 1.65, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#162955";
            ctx.beginPath();
            ctx.ellipse(8.4, -34.3, 1.0, 1.75, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(8.0, -35.0, 0.55, 0, Math.PI * 2);
            ctx.fill();
        }

        // Klasik koyu kahverengi bıyık
        ctx.fillStyle = "#3f1d0b";
        ctx.beginPath();
        ctx.moveTo(2.2, -29.0);
        ctx.quadraticCurveTo(5.2, -31.2, 8.8, -30.2);
        ctx.quadraticCurveTo(11.8, -29.8, 12.6, -28.0);
        ctx.quadraticCurveTo(11.0, -26.4, 8.8, -27.2);
        ctx.quadraticCurveTo(6.8, -26.2, 4.8, -27.2);
        ctx.quadraticCurveTo(2.8, -26.6, 2.0, -28.1);
        ctx.closePath();
        ctx.fill();

        // Yuvarlak burun
        ctx.fillStyle = "#ffbc8a";
        ctx.beginPath();
        ctx.ellipse(10.0, -31.3, 4.1, 3.1, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 240, 224, 0.65)";
        ctx.beginPath();
        ctx.ellipse(9.4, -32.2, 1.5, 0.95, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // --- 6. KIRMIZI SİPERLİKLİ ŞAPKA VE BEYAZ DAİRE İÇİNDE KIRMIZI "M" ---
        ctx.shadowColor = "rgba(255, 245, 214, 0.42)";
        ctx.shadowBlur = 7;

        // Şapka kubbesi
        ctx.fillStyle = "#e52521";
        ctx.beginPath();
        ctx.arc(0.5, -36.5, 10.6, Math.PI * 1.04, Math.PI * 1.98);
        ctx.lineTo(10.8, -35.8);
        ctx.lineTo(-10.2, -35.8);
        ctx.closePath();
        ctx.fill();

        // Şapka üst parlak vurgu
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255, 120, 110, 0.32)";
        ctx.beginPath();
        ctx.ellipse(-1.5, -42.5, 5.2, 2.2, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Kırmızı şapka siperliği (gittiği yöne uzanır)
        ctx.fillStyle = "#c81916";
        ctx.beginPath();
        ctx.moveTo(2.5, -37.2);
        ctx.quadraticCurveTo(11.5, -38.0, 16.2, -35.7);
        ctx.quadraticCurveTo(15.2, -33.7, 7.2, -34.8);
        ctx.lineTo(1.8, -35.6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#f02d28";
        ctx.beginPath();
        ctx.moveTo(2.5, -37.4);
        ctx.quadraticCurveTo(11.2, -38.4, 15.8, -36.2);
        ctx.quadraticCurveTo(11.0, -35.2, 2.2, -35.8);
        ctx.closePath();
        ctx.fill();

        // Şapkanın ön tarafında beyaz daire
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(5.2, -40.8, 4.1, 0, Math.PI * 2);
        ctx.fill();

        // Beyaz daire içinde net küçük kırmızı "M" harfi
        ctx.strokeStyle = "#e52521";
        ctx.lineWidth = 1.45;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(3.1, -39.1);
        ctx.lineTo(3.5, -42.4);
        ctx.lineTo(5.2, -40.4);
        ctx.lineTo(6.9, -42.4);
        ctx.lineTo(7.3, -39.1);
        ctx.stroke();

        // --- 7. ÖN KOL (Zıplarken klasik Mario yumruğu yukarı kalkık poz!) ---
        ctx.shadowColor = "rgba(255, 245, 214, 0.45)";
        ctx.shadowBlur = 6;
        ctx.save();
        if (inAir) {
            // Yukarı kalkık klasik zıplama yumruğu
            ctx.translate(4.5, -22.5);
            ctx.rotate(-2.78);
            ctx.fillStyle = "#f02d28";
            this._roundRect(ctx, -3.4, -1, 6.8, 16.5, 3.2);
            ctx.fill();

            // Beyaz eldivenli yumruk (yukarıda)
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "rgba(210, 220, 235, 0.65)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.arc(0, 16.5, 4.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.translate(3.5, -22);
            ctx.rotate(swing * 0.78 - 0.1);
            ctx.fillStyle = "#f02d28";
            this._roundRect(ctx, -3.3, -1, 6.6, 11.8, 3);
            ctx.fill();

            // Beyaz eldivenli el
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "rgba(210, 220, 235, 0.6)";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.arc(0.4, 11.4, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();

        ctx.restore();
    }

    _drawFireworkRockets(ctx) {
        ctx.save();
        for (const r of this.fireworkRockets) {
            ctx.fillStyle = "#fff4bd";
            ctx.shadowColor = r.palette[0];
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    _drawParticles(ctx, screenSpaceOnly) {
        ctx.save();
        for (const pt of this.particles) {
            if (Boolean(pt.screenSpace) !== screenSpaceOnly) continue;
            const alpha = Math.max(0, pt.life / pt.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pt.color;
            ctx.shadowColor = pt.color;
            ctx.shadowBlur = screenSpaceOnly ? 10 : 6;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    _drawStarShape(ctx, cx, cy, spikes, outerR, innerR, fill) {
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
            rot += step;
            ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
            rot += step;
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
    }

    _roundRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w * 0.5, h * 0.5);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
}