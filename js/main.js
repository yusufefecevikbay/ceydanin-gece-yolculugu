// js/main.js
(() => {
    const SAVE_KEY = "ceyda_night_journey_save_v1";

    // DOM Elemanları
    const menuScreen = document.getElementById("menu-screen");
    const gameScreen = document.getElementById("game-screen");
    const chaptersContainer = document.getElementById("chapters-container");
    const unlockedMsgCount = document.getElementById("unlocked-msg-count");

    const canvas = document.getElementById("game-canvas");
    const hudLevelName = document.getElementById("hud-level-name");
    const hudStars = document.getElementById("hud-stars");

    const btnOpenMessages = document.getElementById("btn-open-messages");
    const btnCloseMessages = document.getElementById("btn-close-messages");
    const btnAudioMenu = document.getElementById("btn-audio-menu");
    const btnAudioGame = document.getElementById("btn-audio-game");
    const btnBackMenu = document.getElementById("btn-back-menu");
    const btnRestart = document.getElementById("btn-restart");

    const btnLeft = document.getElementById("btn-left");
    const btnRight = document.getElementById("btn-right");
    const btnJump = document.getElementById("btn-jump");

    const levelCompleteOverlay = document.getElementById("level-complete-overlay");
    const completeBadge = document.getElementById("complete-badge");
    const completeStars = document.getElementById("complete-stars");
    const completeFinalName = document.getElementById("complete-final-name");
    const finalPhotoWrap = document.getElementById("final-photo-wrap");
    const completeMessage = document.getElementById("complete-message");
    const completeButtons = document.getElementById("complete-buttons");
    const btnNextLevel = document.getElementById("btn-next-level");
    const btnCompleteMenu = document.getElementById("btn-complete-menu");

    const messagesModal = document.getElementById("messages-modal");
    const messagesList = document.getElementById("messages-list");

    // Durum
    let saveData = loadSaveData();
    let currentLevel = null;
    let revealTimerId = null;

    const leftPointers = new Set();
    const rightPointers = new Set();
    const jumpPointers = new Set();

    // ==================== KAYIT SİSTEMİ ====================
    function createDefaultSave() {
        return {
            unlockedLevel: 1,
            stars: {},
            unlockedMessages: []
        };
    }

    function loadSaveData() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return createDefaultSave();
            const parsed = JSON.parse(raw);
            return {
                unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
                stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
                unlockedMessages: Array.isArray(parsed.unlockedMessages)
                    ? [...new Set(parsed.unlockedMessages.map(Number).filter((n) => n >= 1 && n <= LEVELS.length))]
                    : []
            };
        } catch (e) {
            return createDefaultSave();
        }
    }

    function persistSaveData() {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        } catch (e) {
            // Depolama dolu veya gizli moddaysa sessizce devam et
        }
    }

    // ==================== OYUN MOTORU ====================
    function onHudUpdate(collected, total, levelName) {
        hudStars.textContent = `${collected} / ${total}`;
        hudLevelName.textContent = levelName;
    }

    function onLevelComplete(level, earnedStars) {
        // Kaydı güncelle
        const prevBest = Number(saveData.stars[level.id]) || 0;
        if (earnedStars > prevBest) {
            saveData.stars[level.id] = earnedStars;
        }
        if (level.id < LEVELS.length && saveData.unlockedLevel < level.id + 1) {
            saveData.unlockedLevel = level.id + 1;
        }
        if (!saveData.unlockedMessages.includes(level.id)) {
            saveData.unlockedMessages.push(level.id);
            saveData.unlockedMessages.sort((a, b) => a - b);
        }
        persistSaveData();
        updateMessageBadge();

        // Sinematik bölüm sonu ekranını hazırla
        if (revealTimerId !== null) {
            clearTimeout(revealTimerId);
            revealTimerId = null;
        }

        completeMessage.classList.remove("reveal");
        completeButtons.classList.remove("reveal");
        completeFinalName.classList.remove("reveal");
        finalPhotoWrap.classList.remove("reveal");

        completeBadge.textContent = level.isFinale
            ? "✦ Büyük Final Tamamlandı ✦"
            : `${level.id}. Bölüm Tamamlandı`;

        completeStars.innerHTML = "";
        for (let i = 1; i <= 3; i++) {
            const span = document.createElement("span");
            span.textContent = i <= earnedStars ? "★" : "☆";
            if (i <= earnedStars) {
                span.className = "earned";
            }
            completeStars.appendChild(span);
        }

        completeMessage.textContent = LEVEL_MESSAGES[level.id] || "";

        if (level.isFinale) {
            levelCompleteOverlay.classList.add("finale-mode");
            completeFinalName.textContent = FINAL_PERSON_NAME;
            finalPhotoWrap.classList.remove("hidden");
            completeFinalName.classList.remove("hidden");
            btnNextLevel.classList.add("hidden");

        } else {
            levelCompleteOverlay.classList.remove("finale-mode");
            completeFinalName.classList.add("hidden");
            finalPhotoWrap.classList.add("hidden");
            btnNextLevel.classList.remove("hidden");
        }

        levelCompleteOverlay.classList.remove("hidden");

        // Tarayıcı başlangıç bulanık/küçük halini işledikten sonra animasyonu başlat
        requestAnimationFrame(() => {

            revealTimerId = setTimeout(() => {
                if (level.isFinale) {
                    completeFinalName.classList.add("reveal");
                    finalPhotoWrap.classList.add("reveal");
                }
                completeMessage.classList.add("reveal");
                completeButtons.classList.add("reveal");
                revealTimerId = null;
            }, 80);
        });
    }

    const game = new NightJourneyGame(canvas, onHudUpdate, onLevelComplete);

    // ==================== SES SENKRONİZASYONU ====================
    function syncAudioButtons() {
        const icon = audio.muted ? "🔇" : "🔊";
        btnAudioMenu.textContent = icon;
        btnAudioGame.textContent = icon;
    }

    function handleToggleAudio() {
        audio.toggleMute();
        syncAudioButtons();
    }

    // ==================== MENÜ & EKRAN GEÇİŞLERİ ====================
    function updateMessageBadge() {
        unlockedMsgCount.textContent = `${saveData.unlockedMessages.length}/${LEVELS.length}`;
    }

    function renderMenu() {
        updateMessageBadge();
        chaptersContainer.innerHTML = "";

        CHAPTERS.forEach((chapter) => {
            const card = document.createElement("section");
            card.className = `chapter-card theme-${chapter.theme}`;

            const top = document.createElement("div");
            top.className = "chapter-top";

            const title = document.createElement("h2");
            title.className = "chapter-title";
            title.textContent = chapter.name;

            const desc = document.createElement("p");
            desc.className = "chapter-desc";
            desc.textContent = chapter.desc;

            top.appendChild(title);
            top.appendChild(desc);

            const row = document.createElement("div");
            row.className = "levels-row";

            chapter.levels.forEach((levelId) => {
                const levelData = LEVELS.find((l) => l.id === levelId);
                if (!levelData) return;

                const isLocked = levelData.id > saveData.unlockedLevel;
                const bestStars = Number(saveData.stars[levelData.id]) || 0;

                const tile = document.createElement("button");
                tile.type = "button";
                tile.className = `level-tile${isLocked ? " locked" : ""}`;
                tile.disabled = isLocked;

                const num = document.createElement("span");
                num.className = "level-num";
                num.textContent = isLocked ? "🔒" : String(levelData.id);

                const label = document.createElement("span");
                label.className = "level-label";
                label.textContent = levelData.name;

                const starsEl = document.createElement("div");
                starsEl.className = "tile-stars";
                for (let i = 1; i <= 3; i++) {
                    const s = document.createElement("span");
                    s.textContent = "★";
                    if (!isLocked && i <= bestStars) {
                        s.className = "earned";
                    }
                    starsEl.appendChild(s);
                }

                tile.appendChild(num);
                tile.appendChild(label);
                tile.appendChild(starsEl);

                if (!isLocked) {
                    tile.addEventListener("click", () => startLevel(levelData.id));
                }

                row.appendChild(tile);
            });

            card.appendChild(top);
            card.appendChild(row);
            chaptersContainer.appendChild(card);
        });
    }

    function hideCompleteOverlay() {
        if (revealTimerId !== null) {
            clearTimeout(revealTimerId);
            revealTimerId = null;
        }
        levelCompleteOverlay.classList.add("hidden");
        levelCompleteOverlay.classList.remove("finale-mode");
        completeMessage.classList.remove("reveal");
        completeButtons.classList.remove("reveal");
        completeFinalName.classList.remove("reveal");
        completeFinalName.classList.add("hidden");
        finalPhotoWrap.classList.remove("reveal");
        finalPhotoWrap.classList.add("hidden");
    }

    function resetInputs() {
        game.keys.left = false;
        game.keys.right = false;
        leftPointers.clear();
        rightPointers.clear();
        jumpPointers.clear();
        btnLeft.classList.remove("pressed");
        btnRight.classList.remove("pressed");
        btnJump.classList.remove("pressed");
    }

    function startLevel(levelId) {
        const levelData = LEVELS.find((l) => l.id === levelId);
        if (!levelData) return;

        currentLevel = levelData;
        audio.init();
        if (!audio.muted) {
            audio.startMusic();
        }

        hideCompleteOverlay();
        resetInputs();

        menuScreen.classList.remove("active");
        gameScreen.classList.add("active");

        game.handleResize();
        game.loadLevel(levelData);
    }

    function goToMenu() {
        game.stop();
        hideCompleteOverlay();
        resetInputs();

        gameScreen.classList.remove("active");
        menuScreen.classList.add("active");
        renderMenu();
    }

    function restartCurrentLevel() {
        if (!currentLevel) return;
        hideCompleteOverlay();
        resetInputs();
        game.loadLevel(currentLevel);
    }

    // ==================== MESAJLARIM MODALI ====================
    function openMessagesModal() {
        messagesList.innerHTML = "";

        LEVELS.forEach((level) => {
            const unlocked = saveData.unlockedMessages.includes(level.id);

            const item = document.createElement("article");
            item.className = `msg-item${unlocked ? "" : " locked"}`;

            const title = document.createElement("div");
            title.className = "msg-item-title";
            title.textContent = level.isFinale
                ? `✦ 9. Bölüm — ${level.name} (Final)`
                : `${level.id}. Bölüm — ${level.name}`;

            const text = document.createElement("p");
            text.className = "msg-item-text";
            text.textContent = unlocked
                ? LEVEL_MESSAGES[level.id] || ""
                : `🔒 Bu mesajı açmak için ${level.id}. bölümü tamamla.`;

            item.appendChild(title);
            item.appendChild(text);
            messagesList.appendChild(item);
        });

        messagesModal.classList.remove("hidden");
    }

    function closeMessagesModal() {
        messagesModal.classList.add("hidden");
    }

    // ==================== KLAVYE KONTROLLERİ ====================
    function isGamePlayable() {
        return (
            gameScreen.classList.contains("active") &&
            levelCompleteOverlay.classList.contains("hidden") &&
            messagesModal.classList.contains("hidden")
        );
    }

    window.addEventListener("keydown", (e) => {
        if (e.code === "Escape" && !messagesModal.classList.contains("hidden")) {
            closeMessagesModal();
            return;
        }

        if (!isGamePlayable()) return;

        if (
            e.code === "ArrowLeft" ||
            e.code === "ArrowRight" ||
            e.code === "ArrowUp" ||
            e.code === "ArrowDown" ||
            e.code === "Space"
        ) {
            e.preventDefault();
        }

        if (e.code === "ArrowLeft" || e.code === "KeyA") {
            game.keys.left = true;
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            game.keys.right = true;
        } else if ((e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") && !e.repeat) {
            audio.init();
            game.triggerJump();
        } else if (e.code === "KeyR" && !e.repeat) {
            restartCurrentLevel();
        }
    });

    window.addEventListener("keyup", (e) => {
        if (e.code === "ArrowLeft" || e.code === "KeyA") {
            game.keys.left = leftPointers.size > 0;
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            game.keys.right = rightPointers.size > 0;
        }
    });

    // ==================== MOBİL ÇOKLU DOKUNMA KONTROLLERİ ====================
    function bindHoldTouchButton(button, keyName, pointerSet) {
        const press = (e) => {
            e.preventDefault();
            audio.init();
            pointerSet.add(e.pointerId);
            game.keys[keyName] = true;
            button.classList.add("pressed");
        };

        const release = (e) => {
            e.preventDefault();
            pointerSet.delete(e.pointerId);
            if (pointerSet.size === 0) {
                game.keys[keyName] = false;
                button.classList.remove("pressed");
            }
        };

        button.addEventListener("pointerdown", press);
        button.addEventListener("pointerup", release);
        button.addEventListener("pointerleave", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    bindHoldTouchButton(btnLeft, "left", leftPointers);
    bindHoldTouchButton(btnRight, "right", rightPointers);

    btnJump.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        audio.init();
        jumpPointers.add(e.pointerId);
        btnJump.classList.add("pressed");
        if (isGamePlayable()) {
            game.triggerJump();
        }
    });

    const releaseJump = (e) => {
        e.preventDefault();
        jumpPointers.delete(e.pointerId);
        if (jumpPointers.size === 0) {
            btnJump.classList.remove("pressed");
        }
    };

    btnJump.addEventListener("pointerup", releaseJump);
    btnJump.addEventListener("pointerleave", releaseJump);
    btnJump.addEventListener("pointercancel", releaseJump);
    btnJump.addEventListener("contextmenu", (e) => e.preventDefault());

    // ==================== BUTON VE PENCERE OLAYLARI ====================
    btnAudioMenu.addEventListener("click", handleToggleAudio);
    btnAudioGame.addEventListener("click", handleToggleAudio);

    btnBackMenu.addEventListener("click", goToMenu);
    btnCompleteMenu.addEventListener("click", goToMenu);
    btnRestart.addEventListener("click", restartCurrentLevel);

    btnNextLevel.addEventListener("click", () => {
        if (!currentLevel) return;
        const nextId = currentLevel.id + 1;
        if (nextId <= LEVELS.length) {
            startLevel(nextId);
        } else {
            goToMenu();
        }
    });

    btnOpenMessages.addEventListener("click", openMessagesModal);
    btnCloseMessages.addEventListener("click", closeMessagesModal);
    messagesModal.addEventListener("click", (e) => {
        if (e.target === messagesModal) {
            closeMessagesModal();
        }
    });

    window.addEventListener("blur", resetInputs);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            resetInputs();
        }
    });

    window.addEventListener("resize", () => game.handleResize());
    window.addEventListener("orientationchange", () => {
        setTimeout(() => game.handleResize(), 120);
    });

    // İlk kurulum
    syncAudioButtons();
    renderMenu();
})();
let lastTouchEnd = 0;
document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, { passive: false });