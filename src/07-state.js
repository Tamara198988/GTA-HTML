      /* ==================== 7. GAME STATE & STORAGE ==================== */
      const SAVE_KEY = 'neon_code_city_portal_v1';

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
        lang: 'en',
        cash: 0,
        completedMissions: [],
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
        return d && (d.missions.every(m => State.completedMissions.includes(m.id)) || (idx === 0 && State.completedMissions.includes('1.3')));
      }

      function isDistUnlocked(idx) {
        if (idx === 0) return true;
        return isDistCompleted(idx - 1);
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



