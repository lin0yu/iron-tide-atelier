(function () {
  'use strict';

  var TICK = 0.05;
  var SAVE_KEY = 'ironTideAtelier_proto_v1';
  var $ = function (id) { return document.getElementById(id); };

  /* ============================================================
     1. CONTENT
     ============================================================ */
  var LANE_MODS = {
    narrow: { name: '窄道', chip: '窄道 敌速-5%', desc: '该路敌人移速 -5%', speed: 0.95 },
    wind: { name: '风口', chip: '风口 敌速+10%', desc: '该路敌人移速 +10%', speed: 1.10 },
    oil: { name: '油渍', chip: '油渍 灼烧+25%', desc: '该路灼烧伤害 +25%', burn: 1.25 },
    turbulence: { name: '乱流', chip: '乱流 范围-20%', desc: '该路范围伤害 -20%', aoe: 0.8 }
  };

  var GEAR = {
    repeater: {
      id: 'repeater', name: '连弩·三矢', short: '连弩', kind: 'weapon', family: '连弩', icon: 'assets/c_multi.png', badge: '弩', brief: '三箭连发，可对空；怕重甲。',
      element: 'physical', dmg: [8, 8, 8], interval: 0.55, antiAir: true,
      tags: ['对空', '物理', '三连发'],
      desc: '每次攻击射出三箭，每箭独立计算护甲。射速高、可对空；打重甲会非常吃力。'
    },
    mortar: {
      id: 'mortar', name: '臼炮·震地', short: '臼炮', kind: 'weapon', family: '臼炮', icon: 'assets/c_burst.png', badge: '炮', brief: '范围高伤，不可对空；适合清群。',
      element: 'physical', dmg: [60], interval: 1.4, antiAir: false, aoe: true, aoeRadius: 0.15,
      tags: ['范围', '不可对空', '重击'],
      desc: '范围炮击，单发高；不可对空。乱流会削弱范围伤害，但用来清尸群非常有效。'
    },
    frost: {
      id: 'frost', name: '霜枪·寒流', short: '霜枪', kind: 'weapon', family: '霜枪', icon: 'assets/c_frostbite.png', badge: '霜', brief: '减速；同目标第 3 击冻结。',
      element: 'ice', dmg: [20], interval: 0.5, antiAir: true,
      tags: ['对空', '冰霜', '减速/冻结'],
      desc: '命中减速；同一目标第 3 次命中冻结。伤害低，但能拖住高速、自爆与后排单位。'
    },
    tesla: {
      id: 'tesla', name: '雷鼎·连锁', short: '雷鼎', kind: 'weapon', family: '雷鼎', icon: 'assets/skill_lightning.png', badge: '雷', brief: '连锁 2 个目标；对护盾 ×2。',
      element: 'lightning', dmg: [30], interval: 0.9, antiAir: true, chain: 2,
      tags: ['对空', '连锁', '破盾'],
      desc: '命中后向同甬道最多 2 个其他敌人连锁；雷电直接命中护盾时伤害 ×2。'
    },
    pierce: {
      id: 'pierce', name: '破甲钉', kind: 'support', supportType: 'ammo', icon: 'assets/c_pierce.png', badge: '破', brief: '直接伤害无视 20 护甲；弹种每轨 1 个。',
      tags: ['弹种', '破甲'],
      desc: '该轨道的直接伤害无视 20 点护甲。每条轨道最多 1 个弹种。'
    },
    burn: {
      id: 'burn', name: '燃烧罐', kind: 'support', supportType: 'ammo', icon: 'assets/c_burn.png', badge: '燃', brief: '转火焰并附加灼烧；重甲护甲 -20%；弹种每轨 1 个。',
      tags: ['弹种', '火焰', '持续伤害'],
      desc: '该轨道的直接伤害转为火焰，命中附加灼烧（无视护盾和护甲）；重甲目标护甲 -20%。每条轨道最多 1 个弹种。'
    },
    focus: {
      id: 'focus', name: '聚能环', kind: 'support', supportType: 'ammo', icon: 'assets/c_meteorcore.png', badge: '聚', brief: '每第 4 击追加 20 雷电；对护盾加倍；弹种每轨 1 个。',
      tags: ['弹种', '雷电', '蓄能'],
      desc: '每第 4 次攻击追加 20 点雷电伤害（对护盾加倍）。每条轨道最多 1 个弹种。'
    },
    rapid: {
      id: 'rapid', name: '连发齿轮', kind: 'support', supportType: 'mech', icon: 'assets/c_rapid.png', badge: '速', brief: '该轨射速 +20%。',
      tags: ['机括', '射速'],
      desc: '该轨射速 +20%。'
    },
    valve: {
      id: 'valve', name: '冷凝阀', kind: 'support', supportType: 'mech', icon: 'assets/c_iceorb.png', badge: '冻', brief: '减速与冻结时长 +25%。',
      tags: ['机括', '控制'],
      desc: '该轨造成的减速与冻结持续时间 +25%。'
    },
    scope: {
      id: 'scope', name: '瞄准镜', kind: 'support', supportType: 'mech', icon: 'assets/c_calibrate.png', badge: '镜', brief: '优先攻击后排。',
      tags: ['机括', '后排优先'],
      desc: '没有敌人压到闸门时，优先攻击后排；适合处理躲在尸群后面的巫医。闸门前的敌人永远优先处理。护盾优先会覆盖后排优先。'
    },
    coil: {
      id: 'coil', name: '感应线圈', kind: 'support', supportType: 'mech', icon: 'assets/c_eyefire.png', badge: '感', brief: '优先打护盾；雷电连锁 +1。',
      tags: ['机括', '护盾优先', '连锁'],
      desc: '没有敌人压到闸门时，优先攻击有护盾的敌人；雷电武器的连锁目标 +1。闸门前的敌人仍最先处理。'
    },
    shieldgen: {
      id: 'shieldgen', name: '护盾发生器', kind: 'support', supportType: 'util', icon: 'assets/c_shield.png', badge: '盾', brief: '每潮段开闸时，闸门获得 80 点护盾。',
      tags: ['炉具', '闸门护盾'],
      desc: '开闸时给闸门 80 点护盾；每潮段重新补满。'
    }
  };

  var ENEMY = {
    walk: {
      name: '行尸', short: '行尸', icon: 'assets/zombie.png', hp: 110, armor: 0, speedRate: 0.075, gateDmg: 18, gateInt: 1.2, size: 34,
      tags: ['普通'], desc: '基础尸潮单位，没有特殊能力。'
    },
    runner: {
      name: '疾行尸', short: '疾行', icon: 'assets/imp.png', hp: 65, armor: 0, speedRate: 0.14, gateDmg: 12, gateInt: 0.9, size: 28,
      tags: ['高速'], desc: '速度快，适合用减速和冻结拖住。'
    },
    rot: {
      name: '腐尸群', short: '腐尸群', icon: 'assets/skeleton.png', hp: 30, armor: 0, speedRate: 0.10, gateDmg: 6, gateInt: 0.8, size: 25,
      tags: ['群体'], desc: '低血量、成组出现；范围与连锁清理效率高。'
    },
    armored: {
      name: '铁甲尸', short: '铁甲', icon: 'assets/iron_golem.png', hp: 200, armor: 20, speedRate: 0.065, gateDmg: 24, gateInt: 1.3, size: 42,
      tags: ['重甲'], desc: '护甲 20，会大幅减免每一发直接伤害；需要破甲、高单发或灼烧。'
    },
    bomber: {
      name: '自爆尸', short: '自爆', icon: 'assets/goblin.png', hp: 80, armor: 0, speedRate: 0.10, gateDmg: 80, gateInt: 0.1, size: 31, explode: true,
      tags: ['自爆'], desc: '到达闸门后自爆，造成 80 点伤害。务必在到达前击杀或冻结。'
    },
    bat: {
      name: '血蝠', short: '血蝠', icon: 'assets/bat.png', hp: 45, armor: 0, speedRate: 0.17, gateDmg: 8, gateInt: 0.9, size: 25, flying: true,
      tags: ['飞行'], desc: '飞行单位，只有对空武器能锁定；臼炮无法攻击。'
    },
    guard: {
      name: '盾卫尸', short: '盾卫', icon: 'assets/orc.png', hp: 150, armor: 8, shield: 70, speedRate: 0.08, gateDmg: 20, gateInt: 1.2, size: 37,
      tags: ['护盾'], desc: '拥有 70 点护盾；雷电直接命中护盾时伤害 ×2；持续伤害无视护盾。'
    },
    shaman: {
      name: '巫医', short: '巫医', icon: 'assets/dark_priest.png', hp: 90, armor: 0, speedRate: 0.075, gateDmg: 10, gateInt: 1.2, size: 32, healer: true, heal: 0.05, healInt: 3.2,
      tags: ['治疗', '后排'], desc: '站在队伍后方，每 3.2 秒治疗同甬道其他敌人 5% 最大生命。用“后排优先”或高爆发优先击杀。'
    },
    boss: {
      name: '铁骸巨像', short: '首领', icon: 'assets/boss_golem.png', hp: 1400, armor: 18, speedRate: 0.037, gateDmg: 30, gateInt: 1.3, size: 78, boss: true, shieldAtHalf: 200,
      tags: ['首领', '重甲'], desc: '首领。护甲 18；生命降到 50% 时生成 200 点护盾。移动缓慢，但会持续攻击闸门。'
    }
  };

  function g(type, count, gap, delay) {
    return { type: type, count: count, gap: gap, delay: delay || 0 };
  }

  var NIGHTS = [
    {
      id: 'n1', label: '第一夜', title: '初潮', place: '灰烬边陲', bg: 'assets/bg_meadow.jpg', loadCap: 8, diff: '教学',
      rule: { chip: '教学夜', desc: '先学会把炮摆到正确的轨道', noEffect: true },
      desc: '初潮。学会装配、开闸和两枚炉心指令。',
      phases: [
        {
          mods: [null, null, null, null],
          lanes: [
            [g('walk', 3, 1.15, 0.3)],
            [g('runner', 2, 0.9, 0.4)],
            [],
            []
          ]
        },
        {
          mods: [null, null, null, null],
          lanes: [
            [g('walk', 2, 1.2, 0.2), g('armored', 1, 2, 3.0)],
            [g('rot', 4, 0.55, 0.2)],
            [g('runner', 3, 0.8, 0.3)],
            []
          ]
        },
        {
          mods: [null, null, null, null],
          lanes: [
            [g('armored', 1, 2, 0.3), g('walk', 2, 1.1, 2.2)],
            [g('rot', 5, 0.5, 0.2), g('bomber', 1, 2, 2.4)],
            [g('walk', 2, 1.1, 0.3), g('runner', 2, 0.8, 2.2)],
            [g('walk', 3, 1.1, 0.3)]
          ]
        },
        {
          mods: [null, null, null, null],
          lanes: [
            [g('armored', 2, 2.0, 0.4), g('walk', 2, 1.0, 3.2)],
            [g('rot', 6, 0.45, 0.2), g('bomber', 1, 2, 2.4)],
            [g('runner', 3, 0.8, 0.4), g('bomber', 1, 2, 2.6)],
            [g('walk', 3, 1.0, 0.3), g('rot', 3, 0.5, 2.4)]
          ]
        }
      ]
    },
    {
      id: 'n2', label: '第二夜', title: '逆风', place: '枯骨峡谷', bg: 'assets/bg_snow.jpg', loadCap: 10, diff: '标准',
      rule: { chip: '逆风', desc: '飞行敌人移速 +10%', flyingSpeed: 1.10 },
      desc: '枯骨峡谷的风口之夜。对空、后排与护盾第一次同时出现。',
      phases: [
        {
          mods: [null, null, null, 'wind'],
          lanes: [
            [g('walk', 3, 1.1, 0.3), g('armored', 1, 2, 2.4)],
            [g('rot', 5, 0.5, 0.2)],
            [g('runner', 2, 0.9, 0.4)],
            [g('bat', 2, 1.0, 0.3)]
          ]
        },
        {
          mods: ['narrow', 'oil', 'wind', 'turbulence'],
          lanes: [
            [g('walk', 3, 1.1, 0.3), g('armored', 1, 2, 2.8)],
            [g('rot', 6, 0.45, 0.2), g('bomber', 1, 2, 2.8)],
            [g('runner', 3, 0.8, 0.3), g('shaman', 1, 2, 2.8)],
            [g('bat', 4, 0.8, 0.3), g('guard', 1, 2, 3.0)]
          ]
        },
        {
          mods: [null, 'oil', 'wind', 'turbulence'],
          lanes: [
            [g('armored', 2, 2.2, 0.3)],
            [g('rot', 7, 0.4, 0.2), g('bomber', 1, 2, 2.5)],
            [g('runner', 3, 0.8, 0.3), g('shaman', 1, 2, 2.8)],
            [g('bat', 4, 0.7, 0.3), g('guard', 1, 2, 2.8)]
          ]
        },
        {
          mods: ['narrow', 'oil', 'wind', 'turbulence'],
          lanes: [
            [g('armored', 2, 2.0, 0.3), g('walk', 3, 1.0, 3.0)],
            [g('rot', 7, 0.4, 0.2), g('bomber', 2, 2.2, 2.2)],
            [g('runner', 3, 0.8, 0.3), g('shaman', 1, 2, 2.8), g('walk', 2, 1.1, 4.2)],
            [g('bat', 5, 0.7, 0.3), g('guard', 2, 2.2, 2.6)]
          ]
        }
      ]
    },
    {
      id: 'n3', label: '第三夜', title: '铁骸巨像', place: '熔炉废都', bg: 'assets/bg_volcano.jpg', loadCap: 12, diff: '首领',
      rule: { chip: '首领战', desc: '铁骸巨像会压向闸门', noEffect: true },
      desc: '熔炉废都的最后一夜。铁骸巨像在最后潮段出现。',
      phases: [
        {
          mods: ['narrow', null, 'wind', null],
          lanes: [
            [g('armored', 1, 2, 0.3), g('walk', 3, 1.0, 2.4)],
            [g('rot', 6, 0.45, 0.2), g('bomber', 1, 2, 2.6)],
            [g('runner', 3, 0.8, 0.3), g('shaman', 1, 2, 2.8)],
            [g('bat', 4, 0.8, 0.3), g('guard', 1, 2, 3.0)]
          ]
        },
        {
          mods: [null, 'oil', null, 'turbulence'],
          lanes: [
            [g('armored', 2, 2.0, 0.3), g('walk', 2, 1.0, 2.8)],
            [g('rot', 8, 0.4, 0.2), g('bomber', 1, 2, 2.6)],
            [g('runner', 3, 0.8, 0.3), g('shaman', 1, 2, 2.8)],
            [g('bat', 5, 0.7, 0.3), g('guard', 1, 2, 2.8)]
          ]
        },
        {
          mods: ['narrow', 'oil', 'wind', 'turbulence'],
          lanes: [
            [g('armored', 2, 2.0, 0.3), g('walk', 2, 1.0, 2.8)],
            [g('rot', 8, 0.4, 0.2), g('bomber', 2, 2.2, 2.4)],
            [g('runner', 4, 0.7, 0.3), g('shaman', 1, 2, 2.8)],
            [g('bat', 5, 0.7, 0.3), g('guard', 2, 2.2, 2.6)]
          ]
        },
        {
          mods: [null, 'oil', null, null],
          lanes: [
            [g('armored', 1, 2, 0.3), g('walk', 2, 1.0, 2.4)],
            [g('boss', 1, 1, 1.2)],
            [g('rot', 6, 0.45, 0.2), g('runner', 2, 0.8, 2.6)],
            [g('bat', 4, 0.8, 0.3), g('guard', 1, 2, 2.8)]
          ]
        }
      ]
    }
  ];

  var REFERENCE_BUILDS = {
    n1: [
      ['repeater', 'pierce', null, null],
      ['mortar', 'burn', null, null],
      ['frost', 'valve', null, null],
      ['tesla', 'coil', null, null]
    ],
    n2: [
      ['repeater', 'pierce', 'rapid', null],
      ['mortar', 'burn', null, null],
      ['frost', 'scope', 'valve', null],
      ['tesla', 'coil', null, null]
    ],
    n3: [
      ['repeater', 'pierce', 'rapid', null],
      ['mortar', 'burn', 'shieldgen', null],
      ['frost', 'scope', 'valve', null],
      ['tesla', 'coil', 'focus', null]
    ]
  };

  /* ============================================================
     2. DOM & STATE
     ============================================================ */
  var dom = {
    viewport: $('viewport'), stage: $('stage'), rotateHint: $('rotateHint'),
    nightLabel: $('nightLabel'), phaseLabel: $('phaseLabel'), buffLabel: $('buffLabel'),
    btnSpeed: $('btnSpeed'), btnHelp: $('btnHelp'), btnPause: $('btnPause'),
    tracks: $('tracks'), hintbar: $('hintbar'), loadBar: $('loadBar'), loadText: $('loadText'),
    btnTray: $('btnTray'), btnRecommend: $('btnRecommend'), btnClear: $('btnClear'),
    lockPill: $('lockPill'),
    battleBg: $('battleBg'), fieldTitle: $('fieldTitle'), fieldPhase: $('fieldPhase'),
    fieldRule: $('fieldRule'), btnIntel: $('btnIntel'), fieldBody: $('fieldBody'),
    gateText: $('gateText'), gateFill: $('gateFill'), gateShieldFill: $('gateShieldFill'), gateShieldText: $('gateShieldText'),
    btnFreeze: $('btnFreeze'), btnOverdrive: $('btnOverdrive'), freezeCount: $('freezeCount'), overdriveCount: $('overdriveCount'),
    btnStart: $('btnStart'),
    phaseBanner: $('phaseBanner'), toast: $('toast'), fxFreeze: $('fxFreeze'), fxOverdrive: $('fxOverdrive'),
    modal: $('modal'), modalCard: $('modalCard'),
    screen: $('screen'), screenInner: $('screenInner')
  };

  function blankRig() {
    return [[null, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]];
  }

  var state = {
    mode: 'title',
    nightIndex: 0,
    phaseIndex: 0,
    rig: blankRig(),
    held: null,
    gateHp: 1000,
    gateMaxHp: 1000,
    gateShield: 0,
    freezeCharges: 2,
    overdriveCharges: 1,
    retries: 0,
    nightBattleSeconds: 0,
    speed: 1,
    paused: false,
    modalOpen: false,
    overlayOpen: true,
    battle: null,
    checkpoint: null,
    phaseData: null,
    laneEls: [],
    clearTimer: 0,
    save: { stars: {} }
  };

  var toastTimer = null;
  var flashTimer = null;
  var modalMode = null;

  function readSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return { stars: {} };
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return { stars: {} };
      if (!data.stars || typeof data.stars !== 'object') data.stars = {};
      for (var k in data.stars) {
        data.stars[k] = Math.max(0, Math.min(3, Number(data.stars[k]) || 0));
      }
      return data;
    } catch (e) {
      return { stars: {} };
    }
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.save)); } catch (e) {}
  }
  state.save = readSave();

  function currentNight() { return NIGHTS[state.nightIndex]; }
  function gearOf(id) { return id ? GEAR[id] : null; }

  /* ============================================================
     3. SMALL HELPERS
     ============================================================ */
  function fitStage() {
    var s = Math.min(window.innerWidth / 844, window.innerHeight / 390);
    if (!isFinite(s) || s <= 0) s = 1;
    dom.stage.style.transform = 'translate(-50%,-50%) scale(' + Math.max(0.25, s) + ')';
    var portrait = window.innerHeight > window.innerWidth;
    dom.rotateHint.hidden = !portrait;
  }

  function escaped(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showToast(msg) {
    if (!msg) return;
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { dom.toast.classList.remove('show'); }, 1500);
  }

  function hideToast() {
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    dom.toast.classList.remove('show');
  }

  function openOverlay(kind, html) {
    hideToast();
    if (state.modalOpen) closeModal();
    dom.screen.className = 'overlay ' + kind;
    dom.screenInner.innerHTML = html;
    dom.screen.hidden = false;
    state.overlayOpen = true;
  }
  function closeOverlay() {
    dom.screen.hidden = true;
    dom.screenInner.innerHTML = '';
    state.overlayOpen = false;
  }

  function openModal(html, cls, mode) {
    dom.modalCard.className = 'modal-card ' + (cls || '');
    dom.modalCard.innerHTML = html;
    dom.modal.hidden = false;
    state.modalOpen = true;
    modalMode = mode || null;
  }
  function closeModal() {
    dom.modal.hidden = true;
    dom.modalCard.innerHTML = '';
    state.modalOpen = false;
    modalMode = null;
  }

  function flashOnce(el) {
    if (!el) return;
    el.classList.add('show');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      dom.fxFreeze.classList.remove('show');
      dom.fxOverdrive.classList.remove('show');
    }, 360);
  }

  function now() {
    return state.battle ? state.battle.time : 0;
  }

  function starsFor(id) {
    return (state.save.stars && Number(state.save.stars[id])) || 0;
  }
  function starsHtml(n, total) {
    var html = '';
    for (var i = 0; i < (total || 3); i++) html += i < n ? '★' : '☆';
    return html;
  }
  function loadUsed() {
    var n = 0;
    for (var t = 0; t < 4; t++) for (var s = 0; s < 4; s++) if (state.rig[t][s]) n++;
    return n;
  }
  function laneMods(phase, lane) {
    return (phase && phase.mods && phase.mods[lane]) || null;
  }
  function nightSpeedMod(flying) {
    var n = currentNight();
    if (flying && n.rule && n.rule.flyingSpeed) return n.rule.flyingSpeed;
    return 1;
  }
  function laneSpeedMod(lane) {
    var id = laneMods(state.phaseData, lane);
    return id && LANE_MODS[id] ? LANE_MODS[id].speed || 1 : 1;
  }
  function laneBurnMod(lane) {
    var id = laneMods(state.phaseData, lane);
    return id && LANE_MODS[id] ? LANE_MODS[id].burn || 1 : 1;
  }
  function laneAoeMod(lane) {
    var id = laneMods(state.phaseData, lane);
    return id && LANE_MODS[id] ? LANE_MODS[id].aoe || 1 : 1;
  }

  function tierLabel(gear) {
    if (!gear) return '';
    if (gear.kind === 'weapon') return '炮芯 · ' + gear.family;
    if (gear.supportType === 'ammo') return '支援 · 弹种';
    if (gear.supportType === 'mech') return '支援 · 机括';
    return '支援 · 炉具';
  }

  function gearStatLine(gear) {
    if (!gear) return '';
    if (gear.kind === 'weapon') {
      return '伤害 ' + gear.dmg.join(' × ') + ' · 间隔 ' + gear.interval.toFixed(2) + ' 秒' +
        (gear.antiAir ? ' · 对空' : ' · 不可对空') +
        (gear.aoe ? ' · 范围' : '') +
        (gear.chain ? ' · 连锁 ' + gear.chain : '');
    }
    if (gear.supportType === 'ammo') return '弹种 · 每轨最多 1 个';
    if (gear.supportType === 'mech') return '机括不计入弹种限制';
    return '炉具 · 不占弹种位';
  }

  function gearDps(trackIndex) {
    var rig = state.rig[trackIndex];
    var weapon = gearOf(rig[0]);
    if (!weapon) return null;
    var supports = rig.slice(1).filter(Boolean);
    var interval = weapon.interval;
    if (supports.indexOf('rapid') >= 0) interval = interval / 1.2;
    var base = 0;
    for (var i = 0; i < weapon.dmg.length; i++) base += weapon.dmg[i];
    var dps = base / interval;
    if (supports.indexOf('burn') >= 0) dps += 12;
    if (supports.indexOf('focus') >= 0) dps += 5;
    return Math.round(dps);
  }

  /* ============================================================
     4. TITLE / OVERLAYS
     ============================================================ */
  function nightCardHtml(n, i) {
    var stars = starsFor(n.id);
    var cardStars = stars > 0 ? '<span class="nc-stars">' + starsHtml(stars, 3) + '</span>' : '<span class="nc-stars" style="color:#b09a79;font-size:8px;font-family:var(--ui);">未通关</span>';
    return '<button class="night-card" type="button" data-night="' + i + '" style="background-image:url(\'' + n.bg + '\')">' +
      '<span class="nc-body">' +
      '<span class="nc-eyebrow">' + n.label + ' / ' + n.diff + '</span>' +
      '<h3>' + n.title + '</h3>' +
      '<span class="nc-sub">' + n.place + '</span>' +
      '<span class="nc-meta"><span class="nc-diff">负载 ' + n.loadCap + '</span>' + cardStars + '</span>' +
      '</span><span class="nc-arrow">›</span></button>';
  }

  function showTitle() {
    if (state.modalOpen) closeModal();
    state.mode = 'title';
    state.paused = false;
    state.battle = null;
    state.clearTimer = 0;
    state.held = null;
    dom.phaseBanner.hidden = true;
    dom.stage.dataset.mode = 'title';
    fitStage();
    var cards = '';
    for (var i = 0; i < NIGHTS.length; i++) cards += nightCardHtml(NIGHTS[i], i);
    var html = '<div class="title-panel">' +
      '<div class="title-head"><h1>铁潮工坊</h1><small>IRON TIDE ATELIER · PLAYABLE PROTOTYPE</small></div>' +
      '<div class="title-tag">左边锻装，右边守夜。</div>' +
      '<p class="title-desc">把炮芯和支援装进四条轨道，每条轨道守一条甬道。看清敌情再拉下闸门，撑住四个潮段。<br>没有随机掉落，没有抽卡，没有中途弹窗；失败可以回炉重摆。</p>' +
      '<div class="title-nights">' + cards + '</div>' +
      '<div class="title-foot"><span><b>可玩原型</b> · 3 夜 / 12 兵装 / 8 种敌人 / 1 首领 · 建议横屏</span>' +
      '<button type="button" data-action="help-from-title">玩法说明</button></div>' +
      '</div>';
    openOverlay('title', html);
    renderAll();
    if (readSave) state.save = readSave();
  }

  function showPause() {
    if (state.mode !== 'prep' && state.mode !== 'battle' && state.mode !== 'phaseClear') return;
    state.paused = true;
    var phase = state.mode === 'phaseClear' ? '潮段已清除' : (state.mode === 'battle' ? '迎潮中' : '铸装中');
    openOverlay('pause', '<div class="pause-panel">' +
      '<h2>暂停</h2>' +
      '<p class="pause-sub">' + currentNight().title + ' · 潮段 ' + (state.phaseIndex + 1) + ' / ' + currentNight().phases.length + ' · ' + phase + '</p>' +
      '<div class="overlay-actions center">' +
      '<button type="button" class="btn" data-action="resume">继续</button>' +
      '<button type="button" class="btn primary" data-action="back-title">返回标题</button>' +
      '</div></div>');
    state.overlayOpen = true;
  }
  function resumeFromPause() {
    closeOverlay();
    state.paused = false;
  }

  function showFail() {
    var msg = '第 ' + (state.phaseIndex + 1) + ' 潮段的尸潮压破了闸门。';
    var tips = [];
    if (state.phaseData && state.phaseData.lanes) {
      for (var l = 0; l < 4; l++) {
        var groups = state.phaseData.lanes[l];
        if (!groups || !groups.length) continue;
        var names = groupSummary(groups);
        var hasAir = false, hasArmor = false, hasShield = false, hasHeal = false;
        for (var i = 0; i < groups.length; i++) {
          var d = ENEMY[groups[i].type];
          if (!d) continue;
          if (d.flying) hasAir = true;
          if (d.armor > 8) hasArmor = true;
          if (d.shield) hasShield = true;
          if (d.healer) hasHeal = true;
        }
        var row = state.rig[l];
        var w = gearOf(row[0]);
        var supp = row.slice(1).filter(Boolean).map(function (x) { return GEAR[x] ? GEAR[x].short || GEAR[x].name : x; });
        var need = [];
        if (hasAir && (!w || !w.antiAir)) need.push('对空');
        if (hasArmor && supp.indexOf('破甲钉') < 0 && supp.indexOf('燃烧') < 0 && (!w || w.element !== 'fire')) need.push('破甲/火焰');
        if (hasShield && supp.indexOf('感应线圈') < 0) need.push('破盾优先');
        if (hasHeal && supp.indexOf('瞄准镜') < 0) need.push('后排优先');
        if (need.length) tips.push('第 ' + (l + 1) + ' 路 ' + names + '：考虑补 ' + need.join(' / ') + '。');
      }
    }
    if (!tips.length) tips.push('可以尝试更换炮芯或支援，然后回炉重摆。');
    var html = '<div class="fail-panel">' +
      '<h2>闸门失守</h2>' +
      '<div class="fail-sub">' + msg + ' 回炉会回到本潮段开头；闸门生命与指令次数恢复到那时，机架会保留，你可以改装备。</div>' +
      '<ul class="fail-list">' + tips.slice(0, 4).map(function (x) { return '<li>' + escaped(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="btn" data-action="back-title">返回标题</button>' +
      '<button type="button" class="btn primary" data-action="retry">回炉重摆</button>' +
      '</div></div>';
    state.mode = 'fail';
    state.overlayOpen = true;
    dom.phaseBanner.hidden = true;
    openOverlay('fail', html);
    renderAll();
  }

  function groupSummary(groups) {
    var out = [], map = {};
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i];
      if (!gr) continue;
      var d = ENEMY[gr.type];
      var label = d ? (gr.type === 'boss' ? '首领' : d.short) : gr.type;
      if (!map[label]) {
        map[label] = { label: label, count: 0 };
        out.push(map[label]);
      }
      map[label].count += gr.count || 0;
    }
    return out.map(function (x) { return x.label + '×' + x.count; }).join(' · ');
  }

  function reportStars(nightIdx) {
    var stars = 1;
    if (state.retries === 0) {
      stars = 2;
      if (state.gateHp / state.gateMaxHp >= 0.6) stars = 3;
    }
    return stars;
  }

  function finishNight() {
    var night = currentNight();
    var stars = reportStars();
    if (stars > starsFor(night.id)) {
      state.save.stars[night.id] = stars;
      writeSave();
    }
    state.mode = 'nightClear';
    state.battle = null;
    state.overlayOpen = true;
    dom.phaseBanner.hidden = true;
    var next = state.nightIndex < NIGHTS.length - 1;
    var html = '<div class="report-panel">' +
      '<div class="report-head"><div><div class="eyebrow">NIGHT REPORT</div><h2>' + night.label + ' · ' + night.title + '</h2></div>' +
      '<div class="report-stars">' + starsHtml(stars, 3) + '</div></div>' +
      '<div class="report-sub">' + night.place + ' · 潮段全部清除。' + (stars === 3 ? '无回炉，闸门余量健康。' : (stars === 2 ? '无回炉通关。' : '通关；有回炉记录。')) + '</div>' +
      '<div class="report-stats">' +
      '<div class="stat"><small>剩余闸门</small><b>' + Math.max(0, Math.round(state.gateHp)) + ' / ' + state.gateMaxHp + '</b></div>' +
      '<div class="stat"><small>回炉次数</small><b>' + state.retries + '</b></div>' +
      '<div class="stat"><small>战斗用时</small><b>' + formatTime(state.nightBattleSeconds) + '</b></div>' +
      '</div>' +
      '<div class="report-note">三星条件：无回炉，且通关时闸门生命 ≥ 60%。奖励与解锁规则属于设计案；这个原型专注验证核心战斗与装配手感。</div>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="btn" data-action="back-title">返回标题</button>' +
      (next ? '<button type="button" class="btn primary" data-action="next-night" data-next="' + (state.nightIndex + 1) + '">下一夜 ›</button>'
        : '<button type="button" class="btn primary" data-action="back-title">原型通关 · 返回标题</button>') +
      '</div></div>';
    openOverlay('report', html);
    renderAll();
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.round(sec));
    var m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ============================================================
     5. TITLE HELP / HELP & INTEL MODALS
     ============================================================ */
  function helpHtml() {
    return '<div class="modal-head"><div><h3>怎么玩</h3><small>IRON TIDE ATELIER · 原型规则</small></div><button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<div class="help-grid">' +
      '<div class="help-block">' +
      '<h4>铸装</h4>' +
      '<p>点 <span class="key">零件匣</span> 选装备，再点轨道上发亮的插位。轨道 1–4 分别守同号甬道。</p>' +
      '<p>每条轨道第 1 格只能放炮芯；后 3 格放支援。没有炮芯的轨道不能放支援。</p>' +
      '<p><b>负载</b>限制上阵件数，每夜分别 8 / 10 / 12。支援里的弹种每轨最多 1 个。</p>' +
      '<p>点已经装在轨道上的装备可以看详情并卸下。<span class="key">推荐</span> 会填入一套可用配置，方便刚开始时试玩。</p>' +
      '</div>' +
      '<div class="help-block">' +
      '<h4>开闸与迎潮</h4>' +
      '<p>按 <span class="key">开闸迎潮</span> 后机架锁定。敌人从上方沿甬道向下压，走到闸门后就会持续伤害闸门；闸门归零就回炉。</p>' +
      '<p><b>急冻</b>：全场冻结 2.5 秒（首领更短）。<b>超频</b>：6 秒射速/伤害提升，之后 5 秒过热降速。两者每夜次数有限。</p>' +
      '<p>闸门破裂后点“回炉重摆”，会回到本潮段开头并保留机架；改完装备再次开闸。回炉会影响星级。</p>' +
      '</div>' +
      '<div class="help-block">' +
      '<h4>这一版里的敌情</h4>' +
      '<p>重甲会减免每一发直接伤害；破甲、火焰、高单发和灼烧能处理。飞行只能被有“对空”的武器锁定。护盾先吃伤害，雷电对护盾双倍，持续伤害无视护盾。巫医会给同路敌人回血，用后排优先处理。</p>' +
      '</div>' +
      '<div class="help-block">' +
      '<h4>敌人图例</h4>' +
      '<div class="help-legend">' +
      '<span><b>行尸</b> 110 生命 · 慢</span>' +
      '<span><b>疾行尸</b> 65 生命 · 快</span>' +
      '<span><b>腐尸群</b> 30 生命 · 成群</span>' +
      '<span><b>铁甲尸</b> 200 生命 · 甲 20</span>' +
      '<span><b>自爆尸</b> 到闸门爆炸 80</span>' +
      '<span><b>血蝠</b> 45 生命 · 飞行</span>' +
      '<span><b>盾卫尸</b> 护盾 70</span>' +
      '<span><b>巫医</b> 治疗同路敌人</span>' +
      '<span><b>铁骸巨像</b> 首领 · 半血护盾</span>' +
      '<span><b>夜规 / 环境词缀</b> 开闸前显示在右侧</span>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function enemyLine(e) {
    return '<li><strong>' + e.name + '</strong>：' + e.desc + '</li>';
  }

  function intelHtml() {
    var night = currentNight();
    var phase = currentNight().phases[state.phaseIndex];
    var cols = '';
    var seen = {};
    for (var l = 0; l < 4; l++) {
      var groups = (phase && phase.lanes && phase.lanes[l]) || [];
      var modId = phase && phase.mods ? phase.mods[l] : null;
      var mod = modId && LANE_MODS[modId];
      cols += '<div class="intel-lane"><h4>甬道 ' + '壹贰叁肆'[l] + '</h4>' +
        (mod ? '<div class="intel-mod">' + mod.name + ' · ' + mod.desc + '</div>' : '') +
        (groups.length ? '<ul>' + groups.map(function (gr) {
          var d = ENEMY[gr.type];
          if (d) seen[gr.type] = true;
          return '<li>' + (d ? d.name : gr.type) + ' ×' + gr.count + '</li>';
        }).join('') + '</ul>' : '<div class="intel-mod">本潮段无敌人</div>') +
        '</div>';
    }
    var glossary = '';
    Object.keys(seen).forEach(function (type) {
      var e = ENEMY[type];
      if (e) glossary += enemyLine(e);
    });
    return '<div class="modal-head"><div><h3>敌情 · 潮段 ' + (state.phaseIndex + 1) + '</h3>' +
      '<small>' + night.place + ' · ' + night.title + (night.rule ? ' · 夜规：' + night.rule.chip + '（' + night.rule.desc + '）' : '') + '</small></div>' +
      '<button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<div class="intel-grid">' + cols + '</div>' +
      (glossary ? '<div class="detail-section">本潮段敌人</div><ul class="intel-help" style="padding-left:14px;margin-top:0;">' + glossary + '</ul>' : '') +
      '<div class="intel-help">提示：右侧甬道顶部的小标签会显示每条路的敌人摘要与环境词缀。环境词缀是开闸前就能看到的固定规则；没有随机出现的新敌人。</div>';
  }

  function showHelp() {
    openModal(helpHtml(), '', 'help');
  }

  function showIntel() {
    if (state.mode === 'prep' || state.mode === 'battle' || state.mode === 'phaseClear') {
      openModal(intelHtml(), '', 'intel');
    }
  }

  function showGearDetail(track, slot) {
    if (state.mode !== 'prep') return;
    var id = state.rig[track][slot];
    if (!id) return;
    var g = gearOf(id);
    if (!g) return;
    var html = '<div class="modal-head"><div><h3>装备详情</h3><small>' + tierLabel(g) + '</small></div>' +
      '<button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<div class="detail-hero"><img src="' + g.icon + '" alt=""><div><small>' + tierLabel(g) + '</small><h3>' + g.name + '</h3></div></div>' +
      '<div class="detail-tags">' + g.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '<div class="detail-desc">' + g.desc + '</div>' +
      '<div class="detail-warn">' + gearStatLine(g) + (slot === 0 ? ' · 放在本轨第 1 格' : '') + '</div>' +
      '<div class="detail-actions"><button type="button" class="btn" data-action="close-modal">关闭</button>' +
      '<button type="button" class="btn primary" data-action="unequip" data-track="' + track + '" data-slot="' + slot + '">卸下</button></div>';
    openModal(html, 'detail', 'gear');
  }

  function showEnemyDetail(type) {
    var e = ENEMY[type];
    if (!e) return;
    var tags = e.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    var stats = '<span>生命 ' + e.hp + '</span>';
    if (e.armor) stats += '<span class="danger">护甲 ' + e.armor + '</span>';
    if (e.shield) stats += '<span class="cold">护盾 ' + e.shield + '</span>';
    if (e.flying) stats += '<span class="cold">飞行</span>';
    if (e.healer) stats += '<span class="cold">治疗</span>';
    stats += '<span>移速 ' + (1 / e.speedRate).toFixed(1) + ' 秒穿过</span>';
    var html = '<div class="modal-head"><div><h3>敌情档案</h3><small>' + tierLabelOfEnemy(e) + '</small></div>' +
      '<button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<div class="enemy-title"><img src="' + e.icon + '" alt=""><div><h3>' + e.name + '</h3><small>' + tags + '</small></div></div>' +
      '<div class="enemy-stats">' + stats + '</div>' +
      '<div class="detail-desc">' + e.desc + '</div>' +
      '<div class="detail-actions"><button type="button" class="btn primary" data-action="close-modal">知道了</button></div>';
    openModal(html, 'enemy', 'enemy');
  }

  function tierLabelOfEnemy(e) {
    if (e.boss) return '首领单位';
    if (e.healer || e.shield) return '特殊单位';
    if (e.flying) return '飞行单位';
    if (e.armor >= 15) return '重甲单位';
    return '基础单位';
  }

  /* ============================================================
     6. WORKSHOP
     ============================================================ */
  function hasAmmoInTrack(track, excludeSlot) {
    var rig = state.rig[track];
    for (var s = 1; s < 4; s++) {
      if (s === excludeSlot) continue;
      var g = gearOf(rig[s]);
      if (g && g.supportType === 'ammo') return s;
    }
    return -1;
  }

  function canPlace(gearId, track, slot) {
    var g = gearOf(gearId);
    if (!g) return false;
    if (state.mode !== 'prep') return false;
    if (g.kind === 'weapon') {
      if (slot !== 0) return false;
      if (hasAmmoInTrack(track, -1) >= 0) {
        // replacing weapon is fine, supports stay
      }
      var old = state.rig[track][0];
      var newLoad = loadUsed() - (old ? 1 : 0) + 1;
      return newLoad <= currentNight().loadCap;
    }
    if (slot === 0) return false;
    if (!state.rig[track][0]) return false;
    var oldGear = state.rig[track][slot];
    var newLoad = loadUsed() - (oldGear ? 1 : 0) + 1;
    if (g.supportType === 'ammo') {
      var otherAmmo = hasAmmoInTrack(track, slot);
      if (otherAmmo >= 0) newLoad -= 1;
    }
    return newLoad <= currentNight().loadCap;
  }

  function validSlot(track, slot) {
    if (state.mode !== 'prep' || !state.held) return false;
    return canPlace(state.held, track, slot);
  }

  function placeGear(gearId, track, slot) {
    var g = gearOf(gearId);
    if (!g || !canPlace(gearId, track, slot)) {
      if (state.held) {
        if (g && g.supportType === 'ammo') showToast('不能放置：本轨已有弹种，或该轨道还没有炮芯。');
        else if (slot > 0 && !state.rig[track][0]) showToast('先给这条轨道装一个炮芯。');
        else showToast('不能放置：插位不对，或负载已满。');
      }
      return false;
    }
    // remove target occupant (weapon replacing returns old gear to tray, supports remain)
    state.rig[track][slot] = null;
    // ammo conflict: only one ammo per track
    if (g.supportType === 'ammo') {
      for (var s = 1; s < 4; s++) {
        if (s === slot) continue;
        var other = gearOf(state.rig[track][s]);
        if (other && other.supportType === 'ammo') state.rig[track][s] = null;
      }
    }
    // placing a support on an empty track is rejected by canPlace
    state.rig[track][slot] = gearId;
    state.held = null;
    renderAll();
    return true;
  }

  function unequip(track, slot) {
    if (state.mode !== 'prep') return;
    if (slot === 0) {
      state.rig[track] = [null, null, null, null];
    } else {
      state.rig[track][slot] = null;
    }
    if (state.held) state.held = null;
    closeModal();
    renderAll();
    showToast('已卸下，回到零件匣。');
  }

  function clearRig() {
    if (state.mode !== 'prep') return;
    state.rig = blankRig();
    state.held = null;
    renderAll();
    showToast('机架已清空。');
  }

  function referenceForNight() {
    var ref = REFERENCE_BUILDS[currentNight().id] || blankRig();
    var out = blankRig();
    for (var t = 0; t < 4; t++) {
      for (var s = 0; s < 4; s++) out[t][s] = ref[t] && ref[t][s] ? ref[t][s] : null;
    }
    return out;
  }

  function applyReference() {
    if (state.mode !== 'prep') return;
    var ref = referenceForNight();
    if (loadUsedFromRig(ref) > currentNight().loadCap) {
      showToast('推荐配置超出了本夜负载。');
      return;
    }
    state.rig = ref;
    state.held = null;
    renderAll();
    showToast('已填入推荐配置，可继续修改。');
  }

  function loadUsedFromRig(rig) {
    var n = 0;
    for (var t = 0; t < 4; t++) for (var s = 0; s < 4; s++) if (rig[t][s]) n++;
    return n;
  }

  function slotHtml(track, slot) {
    var id = state.rig[track][slot];
    var g = gearOf(id);
    var isWeapon = slot === 0;
    var cls = 'slot ' + (isWeapon ? 'weapon' : 'support');
    var disabled = state.mode !== 'prep';
    if (!g) cls += ' empty';
    if (validSlot(track, slot)) cls += ' valid';
    var label = (isWeapon ? '轨道' + (track + 1) + ' 炮芯位' : '轨道' + (track + 1) + ' 支援位' + slot);
    var inner;
    if (g) {
      var badgeClass = isWeapon ? '' : (g.supportType === 'ammo' ? 'ammo' : 'supp');
      inner = '<img src="' + g.icon + '" alt="' + escaped(g.name) + '"><span class="badge ' + badgeClass + '">' + g.badge + '</span>';
    } else {
      inner = '＋';
    }
    return '<button type="button" class="' + cls + '" data-track="' + track + '" data-slot="' + slot + '"' +
      (disabled ? ' disabled' : '') + ' title="' + escaped(g ? g.name : label) + '" aria-label="' + escaped(g ? g.name : label) + '">' + inner + '</button>';
  }

  function renderTracks() {
    var html = '';
    for (var t = 0; t < 4; t++) {
      var dps = gearDps(t);
      html += '<div class="track track-' + t + '">' +
        '<div class="track-mark"><span class="lane-glyph">' + '壹贰叁肆'[t] + '</span>' +
        '<span class="dps"><b>' + (dps == null ? '—' : dps) + '</b><small>DPS</small></span></div>' +
        '<div class="chain">' +
        slotHtml(t, 0) + slotHtml(t, 1) + slotHtml(t, 2) + slotHtml(t, 3) +
        '</div></div>';
    }
    dom.tracks.innerHTML = html;
  }

  function renderHint() {
    var txt = '';
    if (state.mode === 'prep') {
      if (state.held) {
        var g = gearOf(state.held);
        txt = '已选：' + (g ? g.name : state.held) + ' → 点高亮插位；再点这里取消';
      } else {
        txt = '点「零件匣」选装备，再点轨道插位；每条轨道守同号甬道';
      }
    } else if (state.mode === 'battle') {
      txt = '迎潮中 · 机架锁定；急冻 / 超频在闸门上方';
    } else if (state.mode === 'phaseClear') {
      txt = '潮段清除，准备下一段。';
    } else if (state.mode === 'fail') {
      txt = '闸门失守。回炉后会从本潮段开头重来。';
    } else if (state.mode === 'nightClear') {
      txt = '一夜结束。';
    }
    dom.hintbar.textContent = txt;
    dom.hintbar.classList.toggle('holding', !!state.held && state.mode === 'prep');
  }

  function renderFoot() {
    var used = loadUsed();
    var cap = currentNight ? currentNight().loadCap : 8;
    dom.loadText.textContent = used + ' / ' + cap;
    dom.loadBar.style.width = Math.min(100, Math.round(used / Math.max(1, cap) * 100)) + '%';
    dom.loadBar.classList.toggle('full', used >= cap);
    var locked = state.mode !== 'prep';
    dom.btnTray.disabled = locked;
    dom.btnRecommend.disabled = locked;
    dom.btnClear.disabled = locked;
  }

  function renderHeader() {
    var inRun = state.mode !== 'title';
    if (!inRun) {
      dom.nightLabel.textContent = '可玩原型';
      dom.phaseLabel.textContent = '选择一夜';
      dom.fieldTitle.textContent = '长夜';
      dom.fieldPhase.textContent = '';
      dom.fieldRule.textContent = '';
      dom.lockPill.textContent = '未开夜';
      dom.lockPill.classList.remove('locked');
      dom.btnSpeed.disabled = true;
      dom.btnSpeed.textContent = '×1';
      dom.buffLabel.textContent = '';
      return;
    }
    var night = currentNight();
    dom.nightLabel.textContent = night.label + ' · ' + night.title;
    dom.phaseLabel.textContent = '潮段 ' + (state.phaseIndex + 1) + ' / ' + night.phases.length;
    dom.fieldTitle.textContent = night.place;
    dom.fieldRule.textContent = night.rule ? night.rule.chip + ' · ' + night.rule.desc : '';
    if (state.mode === 'prep') {
      dom.fieldPhase.textContent = '铸装阶段';
      dom.lockPill.textContent = '铸装中';
      dom.lockPill.classList.remove('locked');
    } else if (state.mode === 'battle') {
      dom.fieldPhase.textContent = '迎潮中';
      dom.lockPill.textContent = '迎潮中 · 锁定';
      dom.lockPill.classList.add('locked');
    } else if (state.mode === 'phaseClear') {
      dom.fieldPhase.textContent = '潮段清除';
      dom.lockPill.textContent = '结算中';
      dom.lockPill.classList.add('locked');
    } else if (state.mode === 'fail') {
      dom.fieldPhase.textContent = '闸门失守';
      dom.lockPill.textContent = '已失守';
      dom.lockPill.classList.add('locked');
    } else if (state.mode === 'nightClear') {
      dom.fieldPhase.textContent = '夜完成';
      dom.lockPill.textContent = '已完成';
      dom.lockPill.classList.remove('locked');
    }
    var speedOn = state.mode === 'battle' && !state.paused;
    dom.btnSpeed.disabled = !(state.mode === 'battle' || state.mode === 'phaseClear');
    dom.btnSpeed.textContent = state.speed > 1 ? '×2' : '×1';
    // start button
    var start = dom.btnStart;
    start.classList.remove('busy', 'hidden');
    if (state.mode === 'prep') {
      start.disabled = false;
      start.textContent = '开闸迎潮';
    } else if (state.mode === 'battle') {
      start.disabled = true;
      start.textContent = '迎潮中';
      start.classList.add('busy');
    } else if (state.mode === 'phaseClear') {
      start.disabled = true;
      start.textContent = '潮段清除';
      start.classList.add('busy');
    } else {
      start.disabled = true;
      start.textContent = '—';
      start.classList.add('busy');
    }
    // buff label
    if (state.mode === 'battle' && state.battle) {
      var b = state.battle;
      if (b.freezeAllUntil > b.time) dom.buffLabel.textContent = '冻结 ' + Math.max(0, b.freezeAllUntil - b.time).toFixed(1) + 's';
      else if (b.overdriveUntil > b.time) dom.buffLabel.textContent = '超频 ' + Math.max(0, b.overdriveUntil - b.time).toFixed(1) + 's';
      else if (b.overheatUntil > b.time) dom.buffLabel.textContent = '过热 ' + Math.max(0, b.overheatUntil - b.time).toFixed(1) + 's';
      else dom.buffLabel.textContent = '';
    } else {
      dom.buffLabel.textContent = '';
    }
  }

  function renderCommands() {
    var inBattle = state.mode === 'battle' && !state.modalOpen && !state.overlayOpen && !state.paused;
    var b = state.battle;
    var overActive = inBattle && b && b.overdriveUntil > b.time;
    dom.freezeCount.textContent = '×' + state.freezeCharges;
    dom.overdriveCount.textContent = '×' + state.overdriveCharges;
    dom.btnFreeze.disabled = !inBattle || state.freezeCharges <= 0;
    dom.btnOverdrive.disabled = !inBattle || state.overdriveCharges <= 0 || overActive;
    dom.btnFreeze.classList.remove('active');
    dom.btnOverdrive.classList.toggle('active', !!overActive);
    var hasFreeze = inBattle && b && b.freezeAllUntil > b.time;
    dom.btnFreeze.classList.toggle('active', !!hasFreeze);
    var moving = (state.mode === 'battle' || state.mode === 'phaseClear' || state.mode === 'prep');
    dom.btnSpeed.disabled = !(state.mode === 'battle' || state.mode === 'phaseClear');
    dom.btnSpeed.textContent = state.speed > 1 ? '×2' : '×1';
    // gate
    var shield = Math.max(0, Math.min(state.gateShield, state.gateMaxHp));
    dom.gateText.textContent = Math.max(0, Math.round(state.gateHp)) + ' / ' + state.gateMaxHp;
    dom.gateFill.style.width = Math.max(0, Math.min(100, state.gateHp / state.gateMaxHp * 100)) + '%';
    dom.gateShieldFill.style.width = Math.min(100, state.gateShield / state.gateMaxHp * 100) + '%';
    dom.gateShieldText.textContent = state.gateShield > 0 ? '屏障 +' + Math.round(state.gateShield) : '';
  }

  function renderAll() {
    renderHeader();
    renderTracks();
    renderHint();
    renderFoot();
    renderCommands();
  }

  /* ============================================================
     7. FIELD PREVIEW & BATTLE TOKENS
     ============================================================ */
  function laneSummaryHtml(groups) {
    if (!groups || !groups.length) return '—';
    return groupSummary(groups);
  }

  function renderFieldPreview() {
    var phase = state.phaseData;
    var html = '';
    for (var l = 0; l < 4; l++) {
      var groups = (phase && phase.lanes[l]) || [];
      var modId = phase && phase.mods ? phase.mods[l] : null;
      var mod = modId && LANE_MODS[modId];
      html += '<div class="lane lane-' + l + '" style="--lc:var(--lane' + (l + 1) + ')">' +
        '<div class="lane-head"><div class="lane-name"><span class="lane-num">' + '壹贰叁肆'[l] + '</span>' +
        '<span class="lane-sum">' + escaped(laneSummaryHtml(groups)) + '</span></div>' +
        (mod ? '<span class="lane-mod" title="' + escaped(mod.desc) + '">' + (mod.chip || mod.name) + '</span>' : '') +
        '</div>' +
        '<div class="lane-body">' +
        '<div class="preview-layer">' + previewTokensHtml(groups) + '</div>' +
        '<div class="battle-layer"></div>' +
        '</div></div>';
    }
    dom.fieldBody.innerHTML = html;
    dom.fieldBody.classList.remove('fighting');
    state.laneEls = [];
    var lanes = dom.fieldBody.querySelectorAll('.lane');
    for (var i = 0; i < lanes.length; i++) {
      state.laneEls.push({
        root: lanes[i],
        body: lanes[i].querySelector('.lane-body'),
        preview: lanes[i].querySelector('.preview-layer'),
        battle: lanes[i].querySelector('.battle-layer')
      });
    }
    dom.battleBg.style.backgroundImage = 'url("' + currentNight().bg + '")';
  }

  function previewTokensHtml(groups) {
    if (!groups || !groups.length) return '';
    var html = '';
    var n = groups.length;
    for (var i = 0; i < n; i++) {
      var gr = groups[i];
      var def = ENEMY[gr.type];
      if (!def) continue;
      var top = n === 1 ? 42 : 14 + (i * 60 / (n - 1));
      var offset = n > 1 ? ((i % 2 === 0) ? -11 : 11) : 0;
      if (def.boss) offset = 0;
      var w = Math.min(def.size + 8, def.boss ? 64 : 52);
      html += '<div class="ghost-token' + (def.boss ? ' boss' : '') + '" style="top:' + top.toFixed(1) + '%;left:calc(50% + ' + offset + 'px);--w:' + w + 'px" title="' + escaped(def.name) + '">' +
        '<img src="' + def.icon + '" alt="">' +
        (gr.count > 1 ? '<span class="count">×' + gr.count + '</span>' : '') +
        (def.boss ? '<span class="g-name boss">' + def.name + '</span>' : '') +
        '</div>';
    }
    return html;
  }

  function createBattleToken(e) {
    var def = ENEMY[e.type];
    if (!def) return null;
    var el = document.createElement('div');
    el.className = 'enemy-token' + (def.boss ? ' boss' : '');
    el.style.setProperty('--w', (def.size || 34) + 'px');
    el.style.left = 'calc(50% + ' + (e.offset || 0) + 'px)';
    el.style.display = 'none';
    el.style.top = '6%';
    el.innerHTML = '<span class="e-name">' + (def.boss ? def.name : '') + '</span>' +
      '<span class="e-hp"><i></i></span>' +
      '<img src="' + def.icon + '" alt="">' +
      '<span class="e-icon"></span>';
    if (state.laneEls[e.lane] && state.laneEls[e.lane].battle) {
      state.laneEls[e.lane].battle.appendChild(el);
    }
    e.el = el;
    return el;
  }

  function buildBattleEnemies(phase) {
    var enemies = [];
    var id = 0;
    for (var lane = 0; lane < 4; lane++) {
      var groups = (phase.lanes[lane] || []);
      for (var gi = 0; gi < groups.length; gi++) {
        var gr = groups[gi];
        var def = ENEMY[gr.type];
        if (!def) continue;
        for (var i = 0; i < gr.count; i++) {
          enemies.push({
            id: id++,
            type: gr.type,
            lane: lane,
            spawnAt: (gr.delay || 0) + i * (gr.gap || 1),
            progress: 0,
            hp: def.hp,
            maxHp: def.hp,
            armor: def.armor || 0,
            shield: def.shield || 0,
            speed: def.speedRate,
            atGate: false,
            spawned: false,
            dead: false,
            offset: def.boss ? 0 : ((id % 3) - 1) * 11,
            slowUntil: 0,
            freezeUntil: 0,
            burnUntil: 0,
            burnDps: 0,
            armorDebuffUntil: 0,
            lastFrostAt: -9,
            frostHits: 0,
            attackCd: def.gateInt || 1,
            healCd: def.healInt || 0,
            halfTriggered: false,
            el: null
          });
        }
      }
    }
    return enemies;
  }

  /* ============================================================
     8. GAME FLOW
     ============================================================ */
  function startNight(index, keepRig, carryLoadCap) {
    if (state.modalOpen) closeModal();
    if (dom.screen.hidden === false) closeOverlay();
    state.nightIndex = index;
    if (!keepRig) state.rig = blankRig();
    state.held = null;
    var night = currentNight();
    if (loadUsed() > night.loadCap) {
      // safety: drop excess if any
      for (var t = 0; t < 4; t++) for (var s = 0; s < 4; s++) if (loadUsed() > night.loadCap) state.rig[t][s] = null;
    }
    state.gateMaxHp = 1000;
    state.gateHp = state.gateMaxHp;
    state.gateShield = 0;
    state.freezeCharges = 2;
    state.overdriveCharges = 1;
    state.retries = 0;
    state.nightBattleSeconds = 0;
    state.speed = 1;
    state.paused = false;
    state.battle = null;
    state.clearTimer = 0;
    state.save = readSave();
    enterPhase(0);
  }

  function enterPhase(idx) {
    state.phaseIndex = idx;
    state.mode = 'prep';
    state.gateShield = 0;
    state.paused = false;
    state.held = null;
    state.clearTimer = 0;
    state.battle = null;
    state.phaseData = currentNight().phases[idx];
    dom.phaseBanner.hidden = true;
    state.checkpoint = {
      gateHp: state.gateHp,
      freezeCharges: state.freezeCharges,
      overdriveCharges: state.overdriveCharges
    };
    dom.stage.dataset.mode = 'prep';
    if (state.modalOpen) closeModal();
    renderFieldPreview();
    renderAll();
  }

  function startBattle() {
    if (state.mode !== 'prep') return;
    state.held = null;
    if (state.modalOpen) closeModal();
    if (state.paused) state.paused = false;
    state.battle = {
      time: 0,
      enemies: buildBattleEnemies(state.phaseData),
      freezeAllUntil: 0,
      overdriveUntil: 0,
      overheatUntil: 0,
      fireCd: [0, 0, 0, 0],
      focusCount: [0, 0, 0, 0],
      damageByLane: [0, 0, 0, 0]
    };
    state.gateShield = hasEquipped('shieldgen') ? 80 : 0;
    state.mode = 'battle';
    hideToast();
    dom.stage.dataset.mode = 'battle';
    dom.fieldBody.classList.add('fighting');
    if (state.laneEls && state.laneEls.length) {
      for (var i = 0; i < state.laneEls.length; i++) {
        state.laneEls[i].battle.innerHTML = '';
      }
    }
    for (var j = 0; j < state.battle.enemies.length; j++) createBattleToken(state.battle.enemies[j]);
    renderAll();
    updateBattleHud();
    if (!hasAnyWeapon()) showToast('机架上一门炮都没有，尸潮会直接压到闸门。');
  }

  function hasEquipped(gearId) {
    for (var t = 0; t < 4; t++) for (var s = 0; s < 4; s++) if (state.rig[t][s] === gearId) return true;
    return false;
  }
  function hasAnyWeapon() {
    for (var t = 0; t < 4; t++) if (state.rig[t][0]) return true;
    return false;
  }

  function retryPhase() {
    if (state.mode !== 'fail') return;
    state.retries++;
    state.gateHp = state.checkpoint ? state.checkpoint.gateHp : state.gateMaxHp;
    state.freezeCharges = state.checkpoint ? state.checkpoint.freezeCharges : 2;
    state.overdriveCharges = state.checkpoint ? state.checkpoint.overdriveCharges : 1;
    state.gateShield = 0;
    closeOverlay();
    state.mode = 'prep';
    state.paused = false;
    state.battle = null;
    dom.phaseBanner.hidden = true;
    dom.stage.dataset.mode = 'prep';
    // rebuild this phase, keeping the checkpoint values just restored
    var oldCheckpoint = state.checkpoint;
    enterPhase(state.phaseIndex);
    // enterPhase stores current gateHp/charges, which equal old checkpoint; preserve retries
    state.retries = Math.max(state.retries, 0);
    renderAll();
  }

  function phaseClear() {
    if (state.mode !== 'battle') return;
    state.mode = 'phaseClear';
    state.paused = false;
    state.held = null;
    state.clearTimer = 1.15;
    dom.stage.dataset.mode = 'phaseClear';
    var final = state.phaseIndex >= currentNight().phases.length - 1;
    var hasBoss = false;
    if (state.battle) {
      for (var bi = 0; bi < state.battle.enemies.length; bi++) if (ENEMY[state.battle.enemies[bi].type].boss) { hasBoss = true; break; }
    }
    var bannerTitle = final ? (hasBoss ? '首领已倒下' : '本夜结束') : '潮段清除';
    dom.phaseBanner.innerHTML = bannerTitle + '<small>' + (final ? '正在整理夜报' : '准备下一潮段') + '</small>';
    dom.phaseBanner.hidden = false;
    renderAll();
  }

  function advanceAfterClear() {
    dom.phaseBanner.hidden = true;
    if (state.phaseIndex >= currentNight().phases.length - 1) {
      finishNight();
    } else {
      enterPhase(state.phaseIndex + 1);
    }
  }

  function failPhase() {
    if (state.mode !== 'battle') return;
    state.mode = 'fail';
    state.paused = false;
    state.held = null;
    showFail();
  }

  function handleBattleEnd() {
    if (state.mode !== 'battle') return;
    if (state.gateHp <= 0) {
      failPhase();
      return;
    }
    var allDead = true;
    for (var i = 0; i < state.battle.enemies.length; i++) {
      if (!state.battle.enemies[i].dead) { allDead = false; break; }
    }
    if (allDead) phaseClear();
  }

  /* ============================================================
     9. COMBAT SIMULATION
     ============================================================ */
  function effectiveArmor(e, pierce, t) {
    var armor = e.armor;
    if (e.armorDebuffUntil > t) armor *= 0.8;
    armor = Math.max(0, armor - (pierce || 0));
    return armor;
  }

  function getLaneEnemies(lane, includeDead) {
    var out = [];
    if (!state.battle) return out;
    for (var i = 0; i < state.battle.enemies.length; i++) {
      var e = state.battle.enemies[i];
      if (e.lane !== lane) continue;
      if (!includeDead && (e.dead || !e.spawned)) continue;
      out.push(e);
    }
    return out;
  }

  function enemyBlock(e) {
    var sup = currentSupports()[e.lane]; // not used
  }

  function killEnemy(e) {
    if (!e || e.dead) return;
    e.dead = true;
    e.atGate = false;
    if (e.el) e.el.style.display = 'none';
  }

  function dealGateDamage(amount, lane) {
    if (!state.battle) return;
    var before = state.gateHp + state.gateShield;
    var remain = amount;
    if (state.gateShield > 0) {
      var absorbed = Math.min(state.gateShield, remain);
      state.gateShield -= absorbed;
      remain -= absorbed;
    }
    if (remain > 0) state.gateHp = Math.max(0, state.gateHp - remain);
    if (lane != null) state.battle.damageByLane[lane] += Math.max(0, before - (state.gateHp + state.gateShield));
  }

  function applyStatusOnHit(e, element, opts, t) {
    if (!e || e.dead) return;
    if (element === 'fire' || opts.burn) {
      e.burnUntil = Math.max(e.burnUntil || 0, t + 4);
      e.burnDps = Math.max(e.burnDps || 0, opts.burnDps || 12);
      e.armorDebuffUntil = Math.max(e.armorDebuffUntil || 0, t + 4);
    }
    if (element === 'ice') {
      var valve = opts.valve ? 1.25 : 1;
      e.slowUntil = Math.max(e.slowUntil || 0, t + 2.0 * valve);
      if (e.lastFrostAt == null || t - e.lastFrostAt > 4) e.frostHits = 0;
      e.frostHits = (e.frostHits || 0) + 1;
      e.lastFrostAt = t;
      if (e.frostHits >= 3) {
        var def = ENEMY[e.type];
        var freezeDur = (def && def.boss) ? 0.5 : 1.2 * valve;
        e.freezeUntil = Math.max(e.freezeUntil || 0, t + freezeDur);
        e.frostHits = 0;
      }
    }
  }

  function hitEnemy(e, raw, element, opts, t) {
    if (!e || e.dead) return 0;
    var armor = effectiveArmor(e, opts.pierce || 0, t);
    var dmg = Math.max(raw * 0.1, raw - armor);
    if (opts.aoe) dmg *= opts.aoeMult || 1;
    if (dmg < 0) dmg = 0;
    var before = e.hp + e.shield;
    if (e.shield > 0) {
      var mul = element === 'lightning' ? 2 : 1;
      var toShield = Math.min(e.shield, dmg * mul);
      var used = toShield / mul;
      e.shield = Math.max(0, e.shield - toShield);
      dmg -= used;
    }
    if (dmg > 0) e.hp -= dmg;
    applyStatusOnHit(e, element, opts, t);
    if (e.hp <= 0) killEnemy(e);
    return Math.max(0, before - (e.hp + e.shield));
  }

  function findTarget(lane, weapon, supports, t) {
    var candidates = getLaneEnemies(lane, false).filter(function (e) {
      return weapon.antiAir || !ENEMY[e.type].flying;
    });
    if (!candidates.length) return null;
    // Safety rule: an enemy already pounding the gate is always handled first.
    // Backline / shield priority only decides who to shoot before anyone reaches the gate.
    var gateAttackers = candidates.filter(function (e) { return e.atGate; });
    if (gateAttackers.length) candidates = gateAttackers;
    var shieldFirst = supports.indexOf('coil') >= 0;
    var back = supports.indexOf('scope') >= 0;
    if (shieldFirst) {
      var shielded = candidates.filter(function (e) { return e.shield > 0; });
      if (shielded.length) {
        shielded.sort(function (a, b) {
          if (b.progress !== a.progress) return b.progress - a.progress;
          return a.id - b.id;
        });
        return shielded[0];
      }
    }
    if (back) {
      candidates.sort(function (a, b) {
        if (a.progress !== b.progress) return a.progress - b.progress;
        return a.id - b.id;
      });
      return candidates[0];
    }
    candidates.sort(function (a, b) {
      if (b.progress !== a.progress) return b.progress - a.progress;
      return a.id - b.id;
    });
    return candidates[0];
  }

  function effectiveInterval(weapon, supports, t, b) {
    var interval = weapon.interval;
    if (supports.indexOf('rapid') >= 0) interval /= 1.2;
    if (b.overdriveUntil > t) interval /= 1.6;
    else if (b.overheatUntil > t) interval /= 0.7;
    return interval;
  }

  function fireTrack(track, t) {
    var rig = state.rig[track];
    var weapon = gearOf(rig[0]);
    if (!weapon) return;
    var supports = rig.slice(1).filter(Boolean);
    var b = state.battle;
    var target = findTarget(track, weapon, supports, t);
    if (!target) return;
    b.fireCd[track] = effectiveInterval(weapon, supports, t, b);
    var element = supports.indexOf('burn') >= 0 ? 'fire' : weapon.element;
    var pierce = supports.indexOf('pierce') >= 0 ? 20 : 0;
    var overdriveMult = b.overdriveUntil > t ? 1.2 : 1;
    var opts = {
      pierce: pierce,
      burn: supports.indexOf('burn') >= 0,
      burnDps: 12,
      valve: supports.indexOf('valve') >= 0,
      aoe: !!weapon.aoe,
      aoeMult: laneAoeMod(track)
    };
    var focusNow = supports.indexOf('focus') >= 0;
    // primary hits
    var totalShown = 0;
    var floatProgress = target.progress;
    for (var i = 0; i < weapon.dmg.length; i++) {
      if (target.dead) break;
      totalShown += hitEnemy(target, weapon.dmg[i] * overdriveMult, element, opts, t);
    }
    if (totalShown > 0) {
      addFloaty(track, String(Math.max(1, Math.round(totalShown))), element === 'ice' ? 'ice' : (element === 'lightning' ? 'electric' : ''), floatProgress);
    }
    // mortar area splash to neighbours in same lane
    if (weapon.aoe) {
      var splashTargets = getLaneEnemies(track, false).filter(function (e) {
        return e !== target && !ENEMY[e.type].flying && Math.abs(e.progress - target.progress) <= (weapon.aoeRadius || 0.15);
      });
      for (var si = 0; si < splashTargets.length; si++) {
        var st = splashTargets[si];
        hitEnemy(st, weapon.dmg[0] * 0.55 * overdriveMult, element, opts, t);
      }
    }
    // tesla chain
    if (weapon.chain) {
      var chainCount = weapon.chain + (supports.indexOf('coil') >= 0 ? 1 : 0);
      var others = getLaneEnemies(track, false).filter(function (e) { return e !== target; });
      others.sort(function (a, b) {
        var da = Math.abs(a.progress - target.progress), db = Math.abs(b.progress - target.progress);
        if (da !== db) return da - db;
        return b.progress - a.progress;
      });
      for (var ci = 0; ci < Math.min(chainCount, others.length); ci++) {
        var ce = others[ci];
        hitEnemy(ce, weapon.dmg[0] * 0.5 * overdriveMult, element, { pierce: pierce, burn: false, valve: false, aoe: false }, t);
      }
    }
    // focus extra lightning on every 4th attack
    if (focusNow) {
      b.focusCount[track] = (b.focusCount[track] || 0) + 1;
      if (b.focusCount[track] % 4 === 0 && !target.dead) {
        hitEnemy(target, 20 * overdriveMult, 'lightning', { pierce: pierce, burn: false, valve: false, aoe: false }, t);
      }
    }
  }

  function stepBattle(dt) {
    var b = state.battle;
    if (!b) return;
    b.time += dt;
    var t = b.time;
    state.nightBattleSeconds += dt;
    // spawn due enemies
    for (var i = 0; i < b.enemies.length; i++) {
      var e = b.enemies[i];
      if (e.spawned || e.dead) continue;
      if (e.spawnAt <= t) {
        e.spawned = true;
        if (b.freezeAllUntil > t) {
          var def = ENEMY[e.type];
          e.freezeUntil = def && def.boss ? Math.min(b.freezeAllUntil, t + 0.8) : b.freezeAllUntil;
        }
        if (!e.el) createBattleToken(e);
        if (e.el) {
          e.el.style.display = '';
          e.el.style.top = (6 + e.progress * 84) + '%';
        }
      }
    }
    // movement
    for (var m = 0; m < b.enemies.length; m++) {
      var en = b.enemies[m];
      if (!en.spawned || en.dead || en.atGate) continue;
      if (en.freezeUntil > t) continue;
      var def = ENEMY[en.type];
      var sm = laneSpeedMod(en.lane);
      var nm = nightSpeedMod(def.flying);
      var slow = en.slowUntil > t ? 0.7 : 1;
      en.progress += en.speed * sm * nm * slow * dt;
      if (en.progress >= 1) {
        en.progress = 1;
        if (def.explode) {
          dealGateDamage(def.gateDmg || 80, en.lane);
          killEnemy(en);
          continue;
        }
        en.atGate = true;
        en.attackCd = Math.min(0.5, def.gateInt || 1);
      }
    }
    // enemies at gate attack
    for (var a = 0; a < b.enemies.length; a++) {
      var ae = b.enemies[a];
      if (!ae.spawned || ae.dead || !ae.atGate) continue;
      if (ae.freezeUntil > t) continue;
      var adef = ENEMY[ae.type];
      ae.attackCd -= dt;
      if (ae.attackCd <= 0) {
        dealGateDamage(adef.gateDmg || 1, ae.lane);
        ae.attackCd = adef.gateInt || 1;
      }
    }
    // healers
    for (var h = 0; h < b.enemies.length; h++) {
      var he = b.enemies[h];
      if (!he.spawned || he.dead) continue;
      var hdef = ENEMY[he.type];
      if (!hdef.healer) continue;
      if (he.freezeUntil > t) continue;
      he.healCd -= dt;
      if (he.healCd <= 0) {
        he.healCd = hdef.healInt;
        var laneAllies = getLaneEnemies(he.lane, false).filter(function (x) { return x !== he && !x.dead; });
        for (var hi = 0; hi < laneAllies.length; hi++) {
          var ally = laneAllies[hi];
          ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * (hdef.heal || 0.05));
        }
        if (he.el) addFloaty(he.lane, '治疗', 'heal', he.progress);
      }
    }
    // weapons
    for (var tr = 0; tr < 4; tr++) {
      if (b.fireCd[tr] > 0) b.fireCd[tr] = Math.max(0, b.fireCd[tr] - dt);
      if (!state.rig[tr][0]) continue;
      if (b.fireCd[tr] > 0) continue;
      fireTrack(tr, t);
    }
    // status ticks (burn)
    for (var bt = 0; bt < b.enemies.length; bt++) {
      var be = b.enemies[bt];
      if (!be.spawned || be.dead) continue;
      if (be.burnUntil > t) {
        be.hp -= (be.burnDps || 12) * laneBurnMod(be.lane) * dt;
        if (be.hp <= 0) killEnemy(be);
      }
    }
    // boss half shield trigger
    for (var bi = 0; bi < b.enemies.length; bi++) {
      var boss = b.enemies[bi];
      if (boss.dead || boss.halfTriggered) continue;
      var bdef = ENEMY[boss.type];
      if (bdef.boss && bdef.shieldAtHalf && boss.hp <= boss.maxHp * 0.5) {
        boss.shield += bdef.shieldAtHalf;
        boss.halfTriggered = true;
        if (boss.el) boss.el.classList.add('boss-half');
      }
    }
    handleBattleEnd();
  }

  function tick() {
    if (state.mode !== 'battle' || state.paused || state.modalOpen) return;
    stepBattle(TICK);
  }

  /* ============================================================
     10. COMMANDS
     ============================================================ */
  function useFreeze() {
    if (state.mode !== 'battle' || state.paused || state.modalOpen) return;
    if (state.freezeCharges <= 0) return;
    state.freezeCharges--;
    var b = state.battle;
    if (!b) return;
    var t = b.time;
    b.freezeAllUntil = Math.max(b.freezeAllUntil || 0, t + 2.5);
    for (var i = 0; i < b.enemies.length; i++) {
      var e = b.enemies[i];
      if (!e.spawned || e.dead) continue;
      var def = ENEMY[e.type];
      var dur = def && def.boss ? 0.8 : 2.5;
      e.freezeUntil = Math.max(e.freezeUntil || 0, t + dur);
    }
    dom.fxFreeze.classList.add('show');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { dom.fxFreeze.classList.remove('show'); }, 380);
    renderCommands();
    updateBattleHud();
  }

  function useOverdrive() {
    if (state.mode !== 'battle' || state.paused || state.modalOpen) return;
    if (state.overdriveCharges <= 0) return;
    var b = state.battle;
    if (!b) return;
    if (b.overdriveUntil > b.time) return;
    state.overdriveCharges--;
    var t = b.time;
    b.overdriveUntil = t + 6;
    b.overheatUntil = t + 11;
    dom.fxOverdrive.classList.add('show');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { dom.fxOverdrive.classList.remove('show'); }, 380);
    renderCommands();
    updateBattleHud();
  }

  /* ============================================================
     11. BATTLE DOM
     ============================================================ */
  function addFloaty(lane, text, cls, progress) {
    if (!state.laneEls[lane] || !state.laneEls[lane].body) return;
    var el = document.createElement('span');
    el.className = 'floaty ' + (cls || '');
    el.textContent = text;
    el.style.top = (6 + Math.min(1, Math.max(0, progress)) * 84) + '%';
    el.style.left = '50%';
    el.style.transform = 'translate(-50%,-50%)';
    state.laneEls[lane].body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 680);
  }

  function updateBattleHud() {
    if (!state.battle) return;
    var b = state.battle;
    var t = b.time;
    for (var i = 0; i < b.enemies.length; i++) {
      var e = b.enemies[i];
      if (!e.el) continue;
      if (!e.spawned || e.dead) {
        e.el.style.display = 'none';
        continue;
      }
      e.el.style.display = '';
      e.el.style.top = (6 + Math.min(1, e.progress) * 84) + '%';
      var def = ENEMY[e.type];
      e.el.classList.toggle('frozen', e.freezeUntil > t);
      e.el.classList.toggle('burning', e.burnUntil > t);
      var hp = e.el.querySelector('.e-hp');
      var bar = hp && hp.querySelector('i');
      if (bar) {
        bar.style.width = Math.max(0, Math.min(100, e.hp / e.maxHp * 100)) + '%';
        hp.classList.toggle('shield', e.shield > 0);
      }
      var icon = e.el.querySelector('.e-icon');
      if (icon) {
        var badge = '';
        if (e.shield > 0) badge += '盾';
        if (e.freezeUntil > t) badge += '冻';
        if (e.burnUntil > t) badge += '燃';
        icon.textContent = badge;
      }
    }
    renderHeader();
    renderCommands();
  }

  /* ============================================================
     12. EVENTS
     ============================================================ */
  dom.btnFreeze.addEventListener('click', useFreeze);
  dom.btnOverdrive.addEventListener('click', useOverdrive);
  dom.btnStart.addEventListener('click', startBattle);
  dom.btnSpeed.addEventListener('click', function () {
    if (state.mode !== 'battle' && state.mode !== 'phaseClear') return;
    state.speed = state.speed > 1 ? 1 : 2;
    renderHeader();
    renderCommands();
  });
  dom.btnPause.addEventListener('click', function () {
    if (state.overlayOpen) return;
    if (state.mode === 'title') return;
    showPause();
  });
  dom.btnHelp.addEventListener('click', showHelp);
  dom.btnIntel.addEventListener('click', showIntel);
  dom.btnTray.addEventListener('click', openTray);
  dom.btnRecommend.addEventListener('click', applyReference);
  dom.btnClear.addEventListener('click', clearRig);
  dom.hintbar.addEventListener('click', function () {
    if (state.held && state.mode === 'prep') {
      state.held = null;
      renderAll();
      showToast('已取消选择。');
    }
  });

  dom.tracks.addEventListener('click', function (ev) {
    var slot = ev.target.closest ? ev.target.closest('.slot') : null;
    if (!slot) return;
    var track = Number(slot.getAttribute('data-track'));
    var s = Number(slot.getAttribute('data-slot'));
    if (state.mode !== 'prep') return;
    if (state.held) {
      placeGear(state.held, track, s);
    } else {
      if (state.rig[track][s]) showGearDetail(track, s);
      else showToast('先点「零件匣」选择一件兵装。');
    }
  });

  dom.modal.addEventListener('click', function (ev) {
    if (ev.target === dom.modal) { closeModal(); return; }
    var act = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!act) return;
    var action = act.getAttribute('data-action');
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'pick-gear') {
      var id = act.getAttribute('data-gear');
      if (!id || !GEAR[id]) return;
      if (isEquipped(id)) { showToast('这件兵装已经在机架上。'); return; }
      state.held = id;
      closeModal();
      renderAll();
      return;
    }
    if (action === 'unequip') {
      var tr = Number(act.getAttribute('data-track'));
      var sl = Number(act.getAttribute('data-slot'));
      unequip(tr, sl);
    }
  });

  dom.screen.addEventListener('click', function (ev) {
    var act = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!act) {
      var card = ev.target.closest ? ev.target.closest('[data-night]') : null;
      if (card) startNight(Number(card.getAttribute('data-night')), false);
      return;
    }
    var action = act.getAttribute('data-action');
    if (action === 'help-from-title') { showHelp(); return; }
    if (action === 'resume') { resumeFromPause(); return; }
    if (action === 'back-title') { state.paused = false; showTitle(); return; }
    if (action === 'retry') { retryPhase(); return; }
    if (action === 'next-night') {
      var n = Number(act.getAttribute('data-next'));
      closeOverlay();
      startNight(n, true);
      return;
    }
    var nightCard = ev.target.closest ? ev.target.closest('[data-night]') : null;
    if (nightCard) startNight(Number(nightCard.getAttribute('data-night')), false);
  });

  function isEquipped(id) {
    for (var t = 0; t < 4; t++) for (var s = 0; s < 4; s++) if (state.rig[t][s] === id) return true;
    return false;
  }

  function openTray() {
    if (state.mode !== 'prep') return;
    state.held = null;
    var weapons = [], supports = [];
    Object.keys(GEAR).forEach(function (id) {
      if (GEAR[id].kind === 'weapon') weapons.push(id); else supports.push(id);
    });
    function card(id) {
      var g = GEAR[id];
      var equipped = isEquipped(id);
      return '<button type="button" class="p-item' + (equipped ? ' equipped' : '') + '" ' + (equipped ? 'disabled' : '') +
        ' data-action="pick-gear" data-gear="' + id + '" title="' + escaped(g.name + '：' + g.desc) + '">' +
        '<img src="' + g.icon + '" alt="">' +
        '<span class="p-info"><strong>' + g.name + '</strong><em>' + tierLabel(g) + '</em><span>' + (g.brief || g.desc) + '</span></span>' +
        (equipped ? '<span class="equipped-mark">已上阵</span>' : '') +
        '</button>';
    }
    var html = '<div class="modal-head"><div><h3>零件匣</h3><small>先选一件，再点轨道上的发亮插位。负载 ' + loadUsed() + ' / ' + currentNight().loadCap + '</small></div>' +
      '<button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<div class="detail-section">炮芯</div><div class="parts-grid">' + weapons.map(card).join('') + '</div>' +
      '<div class="detail-section">支援</div><div class="parts-grid">' + supports.map(card).join('') + '</div>';
    openModal(html, 'parts', 'parts');
    renderAll();
  }

  // clicks on preview tokens for enemy detail (optional, delegates)
  dom.fieldBody.addEventListener('click', function (ev) {
    var token = ev.target.closest ? ev.target.closest('.ghost-token') : null;
    if (!token) return;
    // no direct data type yet; intel modal has full enemy details
    showIntel();
  });

  /* ============================================================
     13. MAIN LOOP
     ============================================================ */
  var lastTs = 0;
  var acc = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var delta = (ts - lastTs) / 1000;
    lastTs = ts;
    if (delta > 0.12) delta = 0.12;
    var blocked = state.paused || state.modalOpen || state.overlayOpen || window.innerHeight > window.innerWidth;
    if (state.mode === 'battle' && !blocked) {
      acc += delta * state.speed;
      var guard = 0;
      while (acc >= TICK && state.mode === 'battle' && guard < 10) {
        tick();
        acc -= TICK;
        guard++;
      }
      if (state.mode === 'battle') updateBattleHud();
    } else if (state.mode === 'phaseClear') {
      if (!blocked) {
        state.clearTimer -= delta;
        if (state.clearTimer <= 0) {
          state.clearTimer = 0;
          advanceAfterClear();
        }
      }
    } else {
      acc = 0;
    }
    if (state.mode === 'battle' || state.mode === 'phaseClear') updateBattleHud();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', fitStage);
  window.addEventListener('orientationchange', function () { setTimeout(fitStage, 100); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (state.modalOpen) closeModal();
      else if (!dom.screen.hidden && (state.mode === 'title' || state.mode === 'nightClear' || state.mode === 'fail')) {
        // no implicit navigation; leave overlay as is
      }
    }
  });

  // Debug / automated test bridge
  window.ITG = {
    state: state,
    startNight: startNight,
    enterPhase: enterPhase,
    startBattle: startBattle,
    tick: tick,
    applyReference: applyReference,
    useFreeze: useFreeze,
    useOverdrive: useOverdrive,
    finishNight: finishNight,
    retryPhase: retryPhase,
    debugAdvance: function (sec) {
      if (state.mode !== 'battle') return state.mode;
      var steps = Math.round(sec / TICK);
      for (var i = 0; i < steps && state.mode === 'battle'; i++) tick();
      return state.mode;
    },
    debugPhaseClearNow: function () {
      if (state.mode === 'phaseClear') { if (state.phaseIndex >= currentNight().phases.length - 1) finishNight(); else enterPhase(state.phaseIndex + 1); }
    },
    gear: GEAR,
    enemy: ENEMY,
    nights: NIGHTS
  };

  /* ============================================================
     14. INIT
     ============================================================ */
  fitStage();
  renderAll();
  showTitle();
  requestAnimationFrame(frame);
})();
