      /* ==================== 7. GAME STATE & STORAGE ==================== */
      const AUTHOR_MODE = typeof window !== 'undefined' && !!window.location && /(?:^|[?&])author=1(?:&|$)/.test(window.location.search || '');
      const SAVE_KEY = AUTHOR_MODE ? 'neon_code_city_author_v1' : 'neon_code_city_portal_v1';

      function defaultGarage() {
        return {
          color: '#ffd166',
          underglow: 'none',
          spoiler: 'none',
          rims: 'classic',
          bodyStyle: 'standard', bumper: 'standard', windows: 'dark',
          owned: ['color:#ffd166', 'underglow:none', 'spoiler:none', 'rims:classic']
        };
      }

      const State = {
        lang: AUTHOR_MODE ? 'ru' : 'en',
        cash: 0,
        completedMissions: [],
        legacyUnlockedThrough: 0,
        manualCompletedMissions: [],
        completedBugs: [],
        chaseBest: 0,
        unlockedAchievements: [],
        visitedCityMarker: false,
        garage: defaultGarage(),
        graffiti: {},
        graffitiRewarded: [],
        graffitiColorsOwned: [],
        graffitiStencilsOwned: [],
        bankCompleted: false,

        view: 'menu',
        distIdx: 0,
        misIdx: 0,
        misEarned: 0,
        misPlaced: [],
        misPool: [],
        misSolved: false,
        misWriteMode: false,
        misDraft: '',
        briefFromMission: false,

        bugIdx: 0,
        bugEarned: 0,
        bugSolved: false,

        chTime: 60,
        chShields: 3,
        chScore: 0,
        chStreak: 0,
        chCorrect: 0,
        chTimer: null,
        chLocked: false,
        chLastIdx: -1,

        phoneTab: 'cheatsheet',
        resetArmed: false
      };

      function loadState() {
        try {
          const raw = SafeStore.get(SAVE_KEY);
          if (!raw) return;
          const d = JSON.parse(raw);
          if (d.lang === 'en' || d.lang === 'ru') State.lang = d.lang;
          if (typeof d.cash === 'number') State.cash = d.cash;
          if (Array.isArray(d.completedMissions)) State.completedMissions = d.completedMissions;
          if (Array.isArray(d.manualCompletedMissions)) State.manualCompletedMissions = d.manualCompletedMissions.filter(id => typeof id === 'string');
          if (d.districtOrderVersion === 2) {
            State.legacyUnlockedThrough = Math.max(0, Math.min(10, Number(d.legacyUnlockedThrough) || 0));
          } else {
            const done = State.completedMissions;
            const firstDone = ['1.1', '1.2'].every(id => done.includes(id)) &&
              (done.includes('1.3') || ['1.link', '1.image'].every(id => done.includes(id)));
            State.legacyUnlockedThrough = firstDone ? 1 : 0;
            for (let level = 2; level <= 10; level++) {
              if ([1, 2, 3].every(n => done.includes(level + '.' + n))) State.legacyUnlockedThrough = level;
            }
          }
          if (Array.isArray(d.completedBugs)) State.completedBugs = d.completedBugs;
          if (typeof d.chaseBest === 'number') State.chaseBest = d.chaseBest;
          if (Array.isArray(d.unlockedAchievements)) State.unlockedAchievements = d.unlockedAchievements;
          if (typeof d.visitedCityMarker === 'boolean') State.visitedCityMarker = d.visitedCityMarker;
          if (d.garage && typeof d.garage === 'object') {
            State.garage = Object.assign(defaultGarage(), d.garage);
          }
          if (d.graffiti && typeof d.graffiti === 'object') State.graffiti = d.graffiti;
          if (Array.isArray(d.graffitiRewarded)) State.graffitiRewarded = d.graffitiRewarded;
          if (Array.isArray(d.graffitiColorsOwned)) State.graffitiColorsOwned = d.graffitiColorsOwned.filter(item => typeof item === 'string');
          if (Array.isArray(d.graffitiStencilsOwned)) State.graffitiStencilsOwned = d.graffitiStencilsOwned.filter(item => typeof item === 'string');
          if (typeof d.bankCompleted === 'boolean') State.bankCompleted = d.bankCompleted;
        } catch (e) {}
      }

      function saveState() {
        try {
          SafeStore.set(SAVE_KEY, JSON.stringify({
            lang: State.lang,
            cash: State.cash,
            completedMissions: State.completedMissions,
            manualCompletedMissions: State.manualCompletedMissions,
            districtOrderVersion: 2,
            legacyUnlockedThrough: State.legacyUnlockedThrough,
            completedBugs: State.completedBugs,
            chaseBest: State.chaseBest,
            unlockedAchievements: State.unlockedAchievements,
            visitedCityMarker: State.visitedCityMarker,
            garage: State.garage,
            graffiti: State.graffiti,
            graffitiRewarded: State.graffitiRewarded,
            graffitiColorsOwned: State.graffitiColorsOwned,
            graffitiStencilsOwned: State.graffitiStencilsOwned,
            bankCompleted: State.bankCompleted
          }));
        } catch (e) {}
      }

      function isDistCompleted(idx) {
        const d = DISTRICTS[idx];
        return d && (d.missions.every(m => State.completedMissions.includes(m.id)) ||
          (idx === 0 && State.completedMissions.includes('1.3')) ||
          (idx === 2 && ['3.1', '3.2', '3.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 3 && ['2.1', '2.2', '2.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 4 && ['5.1', '5.2', '5.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 5 && ['6.1', '6.2', '6.3'].every(id => State.completedMissions.includes(id))));
      }

      function isDistUnlocked(idx) {
        if (AUTHOR_MODE) return !!DISTRICTS[idx];
        if (idx === 6) return firstChapterWrittenComplete();
        if (idx === 13) return isDistCompleted(5) || State.legacyUnlockedThrough >= 6;
        if (idx === 11) return firstChapterWrittenComplete() && isDistCompleted(6);
        if (idx === 12) return firstChapterWrittenComplete() && isDistCompleted(11);
        if (idx === 14) return firstChapterWrittenComplete() && isDistCompleted(12);
        if (idx === 15) return firstChapterWrittenComplete() && isDistCompleted(14);
        if (idx === 16) return firstChapterWrittenComplete() && isDistCompleted(15);
        if (idx === 17) return firstChapterWrittenComplete() && isDistCompleted(16);
        if (idx === 18) return firstChapterWrittenComplete() && isDistCompleted(17);
        if (idx === 0 || idx <= State.legacyUnlockedThrough) return true;
        if (idx === 7) return isDistCompleted(18);
        return isDistCompleted(idx - 1);
      }

      function firstChapterWrittenComplete() {
        if (AUTHOR_MODE) return true;
        return [...DISTRICTS.slice(0, 6), DISTRICTS[13]].every(d => d.missions.every(m => State.manualCompletedMissions.includes(m.id)));
      }

      function getCapturedCount() {
        return DISTRICTS.filter((_, i) => isDistCompleted(i)).length;
      }

      function getStarsCount() {
        const cap = getCapturedCount();
        if (cap >= 11) return 5;
        if (cap >= 8)  return 4;
        if (cap >= 5)  return 3;
        if (cap >= 2)  return 2;
        if (cap >= 1)  return 1;
        return 0;
      }

      function addCash(amount, skipAch) {
        State.cash = Math.max(0, State.cash + amount);
        saveState();
        updateAllUI();
        if (!skipAch && typeof AchievementSystem !== 'undefined') {
          AchievementSystem.checkAll();
        }
      }


