(() => {
  'use strict';
  const tr = window.rvText;
  const get = id => document.getElementById(id);
  const $ = selector => document.querySelector(selector);
  const scene = window.FIFTH;
  const screen = $('.screen');
  const stage = get('stage');
  const cinema = get('cinema');
  const controls = get('choices');
  const rail = get('track');
  const modes = [...document.querySelectorAll('.modes button')];
  const order = modes.map(button => button.dataset.mode);
  const poses = {
    taxi:tr('出租车'), bus:tr('巴士'), home:tr('后视跟车'), next:tr('跟车下一帧'),
    front:tr('正前方'), side:tr('车侧'), down:tr('低机位 8°'), up:tr('高机位 60°'), sky:tr('正前低角')
  };
  const models = {4:tr('局部一步'),5:tr('局部两步'),6:tr('噪声一步'),7:tr('噪声两步')};
  const descriptions = {
    chase:tr('左右拖动画面进入第 64 帧定点环视。两版跟车的背景、方法和分辨率不同。'),
    motion:tr('拖动画面回看行驶。前 4 秒后追，后 8 秒沿同一街段绕车一周。此片为较早版本。'),
    turn:tr('左右拖动绕车，镜头自动抬高避开遮挡。固定在第 64 帧，使用局部一步。'),
    pitch:tr('上下拖动调整高度。固定在第 64 帧、水平 90°，使用分区直接。'),
    compare:tr('拖动分界线比较同一机位。左侧固定为 A，右侧显示所选画面。')
  };
  const ranges = {chase:119, motion:359, turn:119, pitch:52, compare:100};
  const trackLabels = {chase:tr('后视跟车帧'), motion:tr('行驶环绕帧'), turn:tr('水平角'), pitch:tr('俯仰角'), compare:tr('A 画面占比')};
  const presets = {
    motion:[[tr('跟车'),0],[tr('开始环绕'),120],[tr('车头'),240],[tr('回正'),359]],
    turn:[[tr('车后'),0],['90°',30],[tr('车头'),60],['270°',90]],
    pitch:[['8°',0],['18°',10],['35°',27],['55°',47],['60°',52]]
  };
  const clamp = (v, hi, lo = 0) => Math.min(hi, Math.max(lo, v));
  const wrap = n => ((n % 120) + 120) % 120;
  const degrees = n => Number(n.toFixed(1)) + '°';
  const fps = 30000 / 1001;
  const rates = [1, 0.5, 0.25];
  const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode = 'chase', index = 0, rear = false, pose = 'taxi', model = 4;
  let speed = 1, playing = false, direction = 1, lastTick = 0, timer = 0;
  let video = null, seekTo = null, drag = null, banner = 0;
  let difference = false, preserveAnchor = false;

  function buttonIcon(id, icon, label) {
    const el = get(id);
    el.querySelector('use').setAttribute('href', '#i-' + icon);
    el.setAttribute('aria-label', label);
  }
  function tell(message) {
    clearTimeout(banner);
    get('notice').textContent = message;
    get('notice').hidden = false;
    banner = setTimeout(() => { get('notice').hidden = true; }, 1900);
  }
  function failed(message) {
    pause();
    get('reason').textContent = message;
    get('error').hidden = false;
    stage.removeAttribute('aria-busy');
  }
  if (!scene || !scene.views) {
    get('reason').textContent = tr('镜头数据未载入，请刷新页面');
    get('error').hidden = false;
    get('retry').onclick = () => location.reload();
    get('useStills').hidden = true;
    return;
  }

  function camera() {
    switch (mode) {
      case 'motion': {
        if (index < 120) return [12002 + index, 0, 18];
        const [yaw, tilt] = scene.motion[index - 120];
        return [12002 + Math.floor((index - 120) / 2), yaw, tilt];
      }
      case 'turn': return [12065, index * 3, scene.turnPitch[index]];
      case 'pitch': return [12065, 90, index + 8];
      case 'compare': return scene.views[pose];
      default: return [12002 + index, 0, 18];
    }
  }

  function remember() {
    if (preserveAnchor) return;
    const suffix = mode === 'compare' ? [pose, model, index].join('/') + (difference ? '/diff' : '') :
      mode === 'turn' ? index * 3 : mode === 'pitch' ? 8 + index :
      mode === 'chase' && rear ? index + '/rear' : index;
    const hash = '#' + mode + '/' + suffix;
    if (hash !== location.hash) {
      // Some file viewers disallow History changes. Playback is independent of the URL.
      try { history.replaceState(null, '', hash); } catch { /* file URL */ }
    }
  }

  function fromHash(start = false) {
    const [name, raw, variant, wipe, visual] = location.hash.slice(1).split('/');
    if (!order.includes(name)) {
      if (start) {
        preserveAnchor = ['#top', '#viewer'].includes(location.hash);
        enter('chase');
        preserveAnchor = false;
      }
      return;
    }
    const valid = (text, fallback) => /^\d{1,5}$/.test(text || '') ? Number(text) : fallback;
    if (name === 'compare') {
      pose = Object.hasOwn(poses, raw) ? raw : 'taxi';
      model = Object.hasOwn(models, variant) ? Number(variant) : 4;
      difference = visual === 'diff';
      enter(name, valid(wipe, 50));
    } else if (name === 'turn') enter(name, wrap(Math.round(valid(raw, 0) / 3)));
    else if (name === 'pitch') enter(name, valid(raw, 55) - 8);
    else {
      if (name === 'chase') rear = variant === 'rear';
      enter(name, valid(raw, 0));
    }
  }

  function sync() {
    const [frame, yaw, tilt] = camera();
    get('yaw').textContent = degrees(yaw);
    get('pitch').textContent = degrees(tilt);
    get('source').textContent = frame;
    get('needle').setAttribute('transform', 'rotate(' + (-yaw) + ')');
    get('coverWarning').hidden = mode !== 'pitch' || !scene.hiddenPitch.includes(tilt);
    rail.value = index;
    rail.style.setProperty('--progress', (100 * index / ranges[mode]) + '%');
    let status;
    if (mode === 'turn') status = yaw + '° / 360°';
    else if (mode === 'pitch') status = tilt + '° / 60°';
    else if (mode === 'compare') {
      stage.style.setProperty('--wipe', index + '%');
      status = 'A ' + index + '% · B ' + (100 - index) + '%';
      get('split').querySelector('.left').hidden = index < 8;
      get('split').querySelector('.right').hidden = index > 92;
    } else {
      status = (index / fps).toFixed(2) + ' / ' + ((ranges[mode] + 1) / fps).toFixed(2) + ' s';
    }
    get('counter').textContent = status;
    rail.setAttribute('aria-valuetext', status);
    for (const btn of controls.querySelectorAll('[data-step]')) {
      btn.setAttribute('aria-pressed', String(index === Number(btn.dataset.step)));
    }
    get('prev').disabled = mode !== 'turn' && !index;
    get('next').disabled = mode !== 'turn' && index === ranges[mode];
  }

  function makeButton(label, action, selected) {
    const button = document.createElement('button');
    button.textContent = label;
    if (selected !== undefined) button.setAttribute('aria-pressed', String(selected));
    button.onclick = action;
    controls.append(button);
    return button;
  }
  function chooser(name, options, selected, action) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', name);
    for (const [value, label] of Object.entries(options)) select.add(new Option(label, value));
    select.value = selected;
    select.onchange = () => action(select.value);
    controls.append(select);
  }
  function showDifference() {
    stage.classList.toggle('difference', mode === 'compare' && difference);
    if (mode !== 'compare') return;
    get('modelName').textContent = difference ? tr('差异 ×4 · ') + models[model] : 'B · ' + models[model];
    get('diff').setAttribute('aria-pressed', String(difference));
    get('tip').textContent = difference
      ? tr('左边为 A，右边显示 B 与 A 的 RGB 绝对差，亮度放大 4 倍。越亮表示变化越大。')
      : descriptions.compare;
  }
  function comparison(reset = false) {
    showDifference();
    if (reset && (index < 8 || index > 92)) index = 50;
    sync();
    requestPictures();
    remember();
  }
  function configure() {
    const comparing = mode === 'compare';
    const film = mode === 'chase' || mode === 'motion';
    stage.dataset.mode = mode;
    get('tip').textContent = descriptions[mode];
    stage.setAttribute('aria-label', descriptions[mode]);
    get('kind').textContent = mode === 'chase' && rear ? tr('局部一步回放')
      : film ? tr('离线回放') : mode === 'turn' ? tr('定点环视') : tr('定点俯仰');
    get('resolution').textContent = film && !(mode === 'chase' && rear) ? '960 × 540' : '320 × 180';
    get('labels').hidden = comparing;
    get('split').hidden = !comparing;
    get('viewIndex').textContent = '0' + (order.indexOf(mode) + 1) + ' / 05';
    rail.max = ranges[mode];
    rail.setAttribute('aria-label', trackLabels[mode]);
    modes.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode)));
    controls.replaceChildren();
    if (mode === 'chase') {
      const version = flag => () => {
        if (rear === flag && get('error').hidden) return;
        rear = flag;
        enter('chase', index, playing);
        controls.children[flag ? 1 : 0].focus({preventScroll:true});
      };
      makeButton(tr('双向合成 · 540p'), version(false), !rear);
      makeButton(tr('局部一步 · 180p'), version(true), rear);
    } else if (comparing) {
      chooser(tr('机位'), poses, pose, value => { pause(); pose = value; comparison(true); });
      chooser(tr('对照模型 B'), models, model, value => { pause(); model = Number(value); comparison(true); });
      makeButton(tr('差异 ×4'), () => {
        pause(false);
        difference = !difference;
        showDifference();
        if (difference && index >= 50) move(20);
        else if (!difference && index === 20) move(50);
        else remember();
      }, difference).id = 'diff';
      makeButton(tr('居中'), () => move(50));
    } else {
      for (const [label, step] of presets[mode]) {
        const btn = makeButton(label, () => move(step), false);
        btn.dataset.step = step;
      }
    }
    showDifference();
    sync();
  }

  // Decode at most one requested pose at once. A newer drag replaces the waiting
  // pose, never the visible one. Keep only the next two neighbouring images.
  let queued = null, inFlight = false, pictureRevision = 0;
  const neighbours = new Map();
  function imageAt(src) {
    const existing = neighbours.get(src);
    if (existing) { neighbours.delete(src); return existing; }
    const picture = new Image();
    picture.className = 'picture';
    picture.decoding = 'async';
    picture.draggable = false;
    picture.src = src;
    return picture;
  }
  function imagePath(kind, i) {
    return 'media/' + kind + '/' + String(i).padStart(3, '0') + '.png';
  }
  function prime() {
    if (mode !== 'turn' && mode !== 'pitch') return;
    const wanted = new Set();
    for (const offset of [direction, 2 * direction]) {
      const j = mode === 'turn' ? wrap(index + offset) : clamp(index + offset, 52);
      if (j !== index) wanted.add(imagePath(mode, j));
    }
    for (const path of neighbours.keys()) if (!wanted.has(path)) neighbours.delete(path);
    for (const path of wanted) if (!neighbours.has(path)) neighbours.set(path, imageAt(path));
  }
  function decode(image) {
    if (image.decode) return image.decode();
    if (image.complete) return image.naturalWidth ? Promise.resolve() : Promise.reject();
    return new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
  }
  async function pump() {
    if (inFlight || !queued) return;
    inFlight = true;
    const task = queued;
    queued = null;
    try {
      const frames = task.paths.map(imageAt);
      await Promise.all(frames.map(decode));
      if (task.id !== pictureRevision) return;
      frames.forEach((img, i) => { img.alt = task.alts[i]; });
      if (frames.length === 2) {
        // Keep A as the movable left half. Isolate B and its same-pose copy of A
        // for a file-safe difference blend, without reading a cross-origin canvas.
        const layer = document.createElement('div');
        layer.className = 'pair';
        const baseline = frames[1].cloneNode();
        baseline.alt = '';
        baseline.classList.add('heat');
        layer.append(frames[0], baseline);
        frames[1].classList.add('a');
        cinema.replaceChildren(layer, frames[1]);
      } else cinema.replaceChildren(...frames);
      stage.removeAttribute('aria-busy');
      get('error').hidden = true;
      prime();
    } catch {
      if (task.id === pictureRevision) failed(tr('这组镜头未能载入'));
    } finally {
      inFlight = false;
      if (queued) pump();
    }
  }
  function requestPictures() {
    const pair = mode === 'compare';
    const prefix = 'media/compare/' + pose + '-';
    const [, yaw, tilt] = camera();
    queued = {
      id:++pictureRevision,
      paths:pair ? [prefix + model + '.png', prefix + '1.png'] : [imagePath(mode, index)],
      alts:pair ? [poses[pose] + tr('，') + models[model], poses[pose] + tr('，分区直接')]
        : [tr('第五大道定点镜头，水平 ') + degrees(yaw) + tr('，俯仰 ') + degrees(tilt)]
    };
    stage.setAttribute('aria-busy', 'true');
    pump();
  }

  function seek() {
    if (!video || !video.readyState || seekTo === null) return;
    const target = seekTo;
    seekTo = null;
    // Seek into the frame rather than the previous side of its fractional PTS.
    video.currentTime = (target + 0.125) / fps;
  }
  function openFilm() {
    const file = mode === 'chase' && rear ? 'rear' : mode;
    const player = document.createElement('video');
    video = player;
    player.className = 'picture';
    player.setAttribute('aria-label', mode === 'motion' ? tr('第五大道行驶环绕影片') : tr('第五大道后视跟车影片'));
    player.playsInline = player.loop = player.muted = true;
    player.preload = 'metadata';
    player.poster = 'media/' + file + '.png';
    player.onloadedmetadata = () => {
      if (video !== player) return;
      if (player.videoWidth !== (file === 'rear' ? 320 : 960) ||
          Math.abs(player.duration * fps - ranges[mode] - 1) > 0.2) {
        failed(tr('视频规格与镜头记录不一致'));
        return;
      }
      seek();
    };
    player.onerror = () => {
      if (video === player) failed(tr('影片不可用，请检查文件和浏览器的 H.264 支持'));
    };
    player.onpause = () => { if (player === video && playing && player.paused) pause(); };
    cinema.replaceChildren(player);
    if (index) seekTo = index;
    player.src = 'media/' + file + '.mp4';
    player.playbackRate = speed;
  }
  function dropFilm() {
    if (!video) return;
    const old = video;
    video = null;
    old.onpause = old.onerror = old.onloadedmetadata = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
    old.remove();
    seekTo = null;
  }
  function enter(target, at, autoplay = false) {
    if (!order.includes(target)) return;
    pause(false);
    dropFilm();
    pictureRevision++;
    queued = null;
    neighbours.clear();
    stage.removeAttribute('aria-busy');
    get('error').hidden = get('notice').hidden = true;
    mode = target;
    index = clamp(at ?? (mode === 'compare' ? 50 : mode === 'pitch' ? 47 : 0), ranges[mode]);
    direction = 1;
    configure();
    if (mode === 'chase' || mode === 'motion') openFilm();
    else if (mode === 'compare') comparison();
    else requestPictures();
    remember();
    if (autoplay && get('error').hidden) play();
  }
  function change(next) {
    const val = mode === 'turn' ? wrap(next) : clamp(next, ranges[mode]);
    if (index === val) return;
    const delta = next - index;
    if (mode !== 'compare') direction = Math.sign(delta) || direction;
    index = val;
    sync();
    if (video) {
      seekTo = index;
      seek();
    } else if (mode !== 'compare') {
      requestPictures();
    }
  }
  function move(next) { pause(false); change(next); remember(); }

  function tick(now) {
    if (!playing) return;
    if (video) {
      const actual = clamp(Math.floor(video.currentTime * fps + 0.0001), ranges[mode]);
      if (actual !== index && !video.seeking && seekTo === null) { index = actual; sync(); }
    } else {
      const interval = 1000 / ((mode === 'compare' ? 36 : mode === 'pitch' ? 12 : 15) * speed);
      if (now - lastTick >= interval && !inFlight) {
        lastTick = now;
        if (mode !== 'turn') {
          if (index === 0) direction = 1;
          if (index === ranges[mode]) direction = -1;
        }
        change(index + direction);
      }
    }
    if (playing) timer = requestAnimationFrame(tick);
  }
  function pause(save = true) {
    playing = false;
    cancelAnimationFrame(timer);
    if (video && !video.paused) video.pause();
    buttonIcon('play', 'play', tr('播放'));
    if (save) remember();
  }
  function play() {
    if (playing || document.hidden || get('guide').open) return;
    if (!get('error').hidden) { enter(mode, index); return; }
    playing = true;
    buttonIcon('play', 'pause', tr('暂停'));
    direction = mode !== 'turn' && index === ranges[mode] ? -1 : 1;
    lastTick = performance.now();
    if (video) {
      const player = video;
      const attempt = player.play();
      if (attempt) attempt.catch(error => {
        if (video !== player || !playing || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') { pause(); tell(tr('请点击播放')); }
        else failed(tr('无法播放，请检查 H.264 支持'));
      });
    }
    timer = requestAnimationFrame(tick);
  }
  function toggle() { if (playing) pause(); else play(); }
  function home() { rear = false; enter('chase'); }
  function activate(target) {
    if (mode === target && get('error').hidden) return;
    enter(target, undefined, target === 'motion' && !prefersStill);
  }

  // All five modes support the keyboard, the native slider and touch gestures.
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !get('error').hidden || event.target.closest('button')) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, i:index, mode, moved:false};
    stage.setPointerCapture(event.pointerId);
    if (mode === 'compare') {
      pause(false);
      const rect = stage.getBoundingClientRect();
      change(Math.round((event.clientX - rect.left) * 100 / rect.width));
    }
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = drag.y - event.clientY;
    const vertical = mode === 'pitch';
    if (!drag.moved && Math.abs(vertical ? dy : dx) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      pause(false);
      if (drag.mode === 'chase') {
        enter('turn', 0);
        drag.i = 0;
        tell(tr('定点环视 · 第 64 帧'));
      }
    }
    const box = stage.getBoundingClientRect();
    if (mode === 'compare') change(Math.round((event.clientX - box.left) * 100 / box.width));
    else if (mode === 'turn') change(drag.i + Math.round(dx * 120 / box.width));
    else if (vertical) change(drag.i + Math.round(dy * 52 / box.height));
    else change(drag.i + Math.round(dx * 360 / box.width));
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const tap = !drag.moved && event.type === 'pointerup' && mode !== 'compare';
    drag = null;
    if (tap) toggle(); else remember();
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  rail.addEventListener('input', () => { pause(false); change(Number(rail.value)); });
  rail.addEventListener('change', remember);
  get('play').onclick = toggle;
  get('prev').onclick = () => move(index - 1);
  get('next').onclick = () => move(index + 1);
  get('raise').onclick = () => move(47);
  get('home').onclick = home;
  get('speed').onclick = () => {
    speed = rates[(rates.indexOf(speed) + 1) % rates.length];
    get('speed').textContent = speed + '×';
    get('speed').setAttribute('aria-label', tr('切换回放速度，当前 ') + speed + tr(' 倍'));
    if (video) video.playbackRate = speed;
  };
  modes.forEach(button => { button.onclick = () => activate(button.dataset.mode); });
  get('retry').onclick = () => enter(mode, index);
  get('useStills').onclick = () => enter('turn', 60);
  const dialog = get('guide');
  get('help').onclick = () => { pause(); dialog.showModal(); };
  get('closeHelp').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
  function expand(active) {
    screen.classList.toggle('expanded', active);
    document.body.classList.toggle('full', active);
    buttonIcon('expand', active ? 'exit' : 'full', active ? tr('退出全屏') : tr('全屏'));
    get('expand').setAttribute('aria-pressed', String(active));
  }
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => expand(false));
    } else if (screen.classList.contains('expanded')) expand(false);
    else if (screen.requestFullscreen) {
      try { await screen.requestFullscreen(); } catch { expand(true); }
    } else expand(true);
  }
  document.addEventListener('fullscreenchange', () => expand(document.fullscreenElement === screen));
  get('expand').onclick = fullscreen;
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || dialog.open ||
        ['SELECT','TEXTAREA'].includes(event.target.tagName)) return;
    const key = event.key.toLowerCase();
    if (key === 'escape' && !document.fullscreenElement) { expand(false); return; }
    if (key === ' ' && !event.target.closest('button,a,summary')) toggle();
    else if (key === 'h') home();
    else if (key === 'f') fullscreen();
    else if (key === '?' && !document.fullscreenElement) get('help').click();
    else if (/^[1-5]$/.test(key)) activate(order[Number(key) - 1]);
    else if (event.target !== rail && (key === 'arrowleft' || key === 'arrowright')) {
      move(index + (key === 'arrowright' ? 1 : -1) * (event.shiftKey ? 10 : 1));
    } else return;
    event.preventDefault();
  });
  function suspend() {
    pause();
    drag = null;
    neighbours.clear();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', suspend);
  window.addEventListener('hashchange', () => {
    fromHash();
  });

  fromHash(true);
})();
