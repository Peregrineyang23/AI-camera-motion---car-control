// Rig and voice runtime adapted from the project’s PetOS character prototype.
// pet:paths
var publicAsset = () => "./riverside/voice/mic.js";

// PetOS / voice/gate.ts
var SpeechGate = class {
  pending = [];
  noise = 3e-3;
  warmup = 26;
  above = 0;
  clear = 0;
  quiet = 0;
  active = false;
  onset = 0;
  lastVoice = 0;
  n = 0;
  reset() {
    this.pending = [];
    this.clear = this.above = this.quiet = this.n = 0;
    this.active = false;
  }
  accept(block, time, playing, meter) {
    let rms = meter;
    if (rms === void 0) {
      let sum = 0;
      for (let i = 0; i < block.length; i++) sum += block[i] ** 2;
      rms = Math.sqrt(sum / Math.max(1, block.length)) / 32768;
    }
    const level = Math.min(1, rms * 9);
    const floor = Math.min(0.032, this.warmup * 185e-5);
    if (this.warmup > 0) this.warmup--;
    const threshold = Math.min(0.055, Math.max(this.active ? 0 : floor, playing ? 32e-4 : 3e-3, this.noise * (playing ? 3.3 : 2.65)));
    const result = (mark, blocks) => ({ mark, blocks, level, onset: this.onset, lastVoice: this.lastVoice });
    if (!this.active) {
      this.pending.push(block);
      if (this.pending.length > 13) this.pending.shift();
      if (rms > threshold) {
        if (!this.above) this.onset = time - 20;
        this.above++;
        this.clear = rms > Math.max(0.01, this.noise * 6) ? this.clear + 1 : 0;
      } else {
        this.clear = this.above = 0;
        const ambient = Math.min(rms, Math.max(4e-3, this.noise * 2));
        this.noise += (ambient - this.noise) * 0.032;
      }
      if (this.above < (playing && this.clear < 2 ? 3 : 2)) return result("waiting", []);
      this.lastVoice = time;
      this.active = true;
      this.n = 0;
      const blocks = this.pending;
      this.pending = [];
      return result("start", blocks);
    }
    this.n++;
    if (rms > threshold * 0.72) {
      this.quiet = 0;
      this.lastVoice = time;
    } else this.quiet++;
    if (this.quiet >= 28 || this.n >= 1450) {
      const tail = result("finish", [block]);
      this.reset();
      return tail;
    }
    return result("audio", [block]);
  }
};
function normalizeMandarin(raw, interrupting = false, spokenMs = Infinity) {
  if (interrupting && spokenMs > 0 && spokenMs < 450 && /^停{2,3}[。！!]?$/.test(raw.trim())) return "停";
  if (interrupting && /^[停婷亭庭廷听挺][。！!]?$/.test(raw.trim())) return "停";
  return raw.trim().replace(/\s+/g, "")
    .replace(/^(?:因|嗯|啊)?(?:诺[瓦娃华哇]|[若洛罗]瓦)(?=车|你|，|$|帮|我|看|还|请|检查|查一下|测|表演)/, "诺瓦")
    .replace(/^(?:谋私|妙思|缪斯|苗思|穆思|慕斯)(?=跳|来|你|放|播|，|$|帮|通勤|上班|下班|歌单|表演)/, "缪思")
    .replace(/汉[保宝]/g, "汉堡")
    .replace(/(检查|查一下|看看|看看四轮|测一下)(?:莎|沙|台|太|抬)(?:亚|压|牙|呀)$/, "$1胎压")
    .replace(/^(?:寥寥|了了|聊了|聊辽)(?=音乐|美食|旅行|新闻|今天|笑话|歌)/, "聊聊")
    .replace(/^(阿[拓托拖妥](?:来|去|再)?练[习练])(?:摩|滑|滑吧|华版|滑版)$/, "$1滑板")
    .replace(/^下雨去市内$/, "下雨去室内")
    .replace(/^(阿[托拓拖])?刷帅$/, "$1耍帅")
    .replace(/^(?:阿[托拓拖]儿?|啊拓|阿妥)/, "阿托").replace(/^(让|请|叫|换|切到)?(?:谋思|谋斯|谋私)(?=跳|出来|你好|你在|陪我|说句|来一|来聊)/, "$1缪思").replace(/^(?:米[若落罗]|咪罗)(?=你|在|，|,|我|帮|来|今天|有|想|$)/, "米洛").replace(/^(?:毛司|缪斯|苗思|谬思|妙思)(?=你|在|，|,|我|帮|跳|来|今天|有|想|放|$)/, "缪思").replace(/^诺娃/, "诺瓦").replace(/走高[价家]/g, "走高架").replace(/^(选|走|换|选中)帝(?=[一二三123]条)/, "$1第").replace(/^(等等|等一下|先|请)?患(?=(?:一条|成)?不收费)/, "$1换").replace(/(换|走|选|来)(?:换)?(一条|个|条|成|那条)?部收费/g, "$1$2不收费").replace(/最快地(?=$|换|[。！？])/g, "最快的").replace(/^(走)?地面[。！]?$/, "走地面").replace(/(车.*多少)店/, "$1电");
}
function echoOf(text, assistant) {
  const clean = (s) => s.replace(/[\s\p{P}]/gu, "").replace(/的|地/g, "的");
  const heard = clean(text), voice = clean(assistant);
  if (!voice || heard.length < 4) return false;
  if (voice.includes(heard)) return true;
  let hits = 0;
  for (let i = 0; i < heard.length - 1; i++) if (voice.includes(heard.slice(i, i + 2))) hits++;
  return heard.length >= 7 && hits / (heard.length - 1) > 0.72;
}

// PetOS / voice/input.ts
function explain(error) {
  const code = error instanceof DOMException ? error.name : String(error);
  if (/NotAllowed|denied|not-allowed|SecurityError/.test(code)) return "没有麦克风权限，可在浏览器地址栏允许后重试，或直接打字。";
  if (/NotFound|NotReadable|audio-capture/.test(code)) return "麦克风不可用，请检查设备或改用文字。";
  return "语音连接中断，请重试或改用文字。";
}
var Listener = class {
  session = 0;
  stream = null;
  capture = null;
  context = null;
  socket = null;
  gate = new SpeechGate();
  sequence = 0;
  answer = "";
  lastSpeech = 0;
  firstSpeech = 0;
  launched = false;
  uttering = false;
  connected = false;
  startup = [];
  measured = 0;
  timeout = 0;
  settle = 0;
  handlers;
  constructor(hooks) {
    this.handlers = hooks;
  }
  error(reason) {
    this.close();
    this.handlers.fail(reason);
  }
  close() {
    this.session++;
    this.startup.length = 0;
    this.cancel();
    clearTimeout(this.timeout);
    this.socket?.close();
    this.socket = null;
    this.capture?.disconnect();
    if (this.capture) this.capture.port.onmessage = null;
    this.capture = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    void this.context?.close().catch(() => {
    });
    this.context = null;
    this.launched = false;
    this.connected = false;
  }
  cancel() {
    this.sequence++;
    this.gate.reset();
    this.answer = "";
    this.uttering = false;
    this.lastSpeech = 0;
    clearTimeout(this.settle);
    if (this.socket?.readyState === WebSocket.OPEN)
      this.socket.send(JSON.stringify({ type: "cancel" }));
  }
  async start() {
    this.close();
    const token = this.session;
    this.gate = new SpeechGate();
    this.timeout = window.setTimeout(() => {
      if (this.session === token && !this.launched) this.error("还没连上麦克风，确认权限后可以再试。");
    }, 17e3);
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
        this.error("请用支持麦克风的浏览器在本机地址或 HTTPS 打开。");
        return;
      }
      const ctx = new AudioContext({ latencyHint: "interactive" });
      this.context = ctx;
      void ctx.resume().catch(() => {
      });
      await ctx.audioWorklet.addModule(publicAsset("petos/mic.js"));
      if (token !== this.session) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      } });
      if (token !== this.session) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      stream.getTracks().forEach((t) => {
        t.onended = () => {
          if (token === this.session) this.error("麦克风已断开。");
        };
      });
      await ctx.resume();
      if (token !== this.session) return;
      const node = new AudioWorkletNode(ctx, "petos-capture", { numberOfInputs: 2, numberOfOutputs: 1, outputChannelCount: [1] });
      const muted = ctx.createGain();
      muted.gain.value = 0;
      const highPass = ctx.createBiquadFilter();
      highPass.type = "highpass";
      highPass.frequency.value = 132;
      highPass.Q.value = -3;
      const lowPass = ctx.createBiquadFilter();
      lowPass.type = "lowpass";
      lowPass.frequency.value = Math.min(7300, ctx.sampleRate * 0.45);
      lowPass.Q.value = -3;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(node, 0, 0);
      source.connect(highPass).connect(lowPass).connect(node, 0, 1);
      node.connect(muted).connect(ctx.destination);
      this.capture = node;
      node.onprocessorerror = () => {
        if (this.session === token) this.error("音频输入已停止，请重试。");
      };
      node.port.onmessage = (e) => {
        if (this.session !== token) return;
        if (this.connected) this.audio(e.data.pcm, e.data.rms);
        else {
          // Only after microphone permission. Retain at most 960 ms while loopback opens.
          if (this.startup.length >= 48) this.startup.shift();
          this.startup.push([e.data.pcm, e.data.rms, performance.now()]);
        }
      };
      this.connect(token);
    } catch (e) {
      if (this.session === token) this.error(explain(e));
    }
  }
  ready() {
    clearTimeout(this.timeout);
    this.connected = true;
    if (!this.launched) {
      this.launched = true;
      this.handlers.ready();
      for (const block of this.startup.splice(0)) {
        if (!this.connected) break;
        this.audio(...block);
      }
    }
  }
  begin(at) {
    clearTimeout(this.settle);
    this.answer = this.handlers.talking();
    this.uttering = true;
    this.firstSpeech = at;
    this.lastSpeech = 0;
    this.handlers.begin(at);
  }
  complete(raw) {
    if (!this.uttering) return;
    this.uttering = false;
    clearTimeout(this.settle);
    const text = echoOf(raw, this.answer) ? "" : normalizeMandarin(raw, Boolean(this.answer), this.lastSpeech - this.firstSpeech);
    this.handlers.final(text, raw, this.lastSpeech || performance.now());
    this.answer = "";
  }
  audio(block, rms, now = performance.now()) {
    const gate = this.gate.accept(block, now, Boolean(this.handlers.talking()), rms);
    if (now - this.measured > 50) {
      this.measured = now;
      this.handlers.level(gate.level);
    }
    const ws = this.socket;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (gate.mark === "start") {
      this.sequence++;
      this.begin(gate.onset);
      ws.send(JSON.stringify({ type: "start", turn: this.sequence }));
    }
    if (!this.uttering) return;
    if (ws.bufferedAmount > 192e3) {
      this.error("语音连接延迟过高，请重试。");
      return;
    }
    for (const part of gate.blocks) ws.send(part);
    if (gate.mark === "finish") {
      this.lastSpeech = gate.lastVoice;
      ws.send(JSON.stringify({ type: "finish", turn: this.sequence }));
      this.settle = window.setTimeout(() => {
        this.complete("");
      }, 1700);
    }
  }
  connect(token) {
    const ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/api/petos/asr");
    this.socket = ws;
    const live = () => this.session === token && this.socket === ws;
    const fail = () => {
      if (live()) this.error("没连上语音识别服务，请重试或改用文字。");
    };
    ws.onerror = ws.onclose = fail;
    ws.onmessage = (e) => {
      if (!live()) return;
      try {
        const packet = JSON.parse(e.data);
        if (packet.type === "open") {
          this.ready();
          return;
        }
        if (packet.type === "error" || packet.type === "closed") {
          fail();
          return;
        }
        if (packet.type !== "asr" || !this.uttering || packet.turn !== this.sequence) return;
        const text = String(packet.asr?.text ?? "");
        if (packet.asr?.definite) {
          this.complete(text);
        } else if (text) this.handlers.partial(normalizeMandarin(text));
      } catch {
        fail();
      }
    };
  }
};
export { Listener, normalizeMandarin };
