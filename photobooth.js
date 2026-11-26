/* Sharu's Photobooth: 8 poses, 1 song, 2 strips. Self-contained (styles are injected).
   Open with PB.open(), close with PB.stop().
   Optional song: drop a file at assets/audio/mistletoe.mp3 (or set window.PB_AUDIO before this loads).
   Tune timing with PB.cfg.beat (seconds per photo). */
(function () {
  var PB = window.PB = {
    cfg: {
      audio: window.PB_AUDIO || "assets/audio/mistletoe.mp3",
      beat: 1.6,
      poses: ["Big smile", "Look at the mistletoe", "Blow a kiss", "Cheek kiss", "Silly face", "Heart hands", "Forehead touch", "Final cheesy smile"]
    }
  };
  var SHOTS = 8, PER = 4, PW = 464, PH = 560;
  var st = { stream: null, audio: null, ac: null, shots: [], strips: [], running: false, token: 0, blobP: null, demo: false, mode: "camera", imgs: [] };
  var root = null;

  var STAR = '<svg viewBox="-50 -50 100 100" width="1em" height="1em" fill="currentColor"><polygon points="0,-46 13,-16 45,-14 20,8 28,40 0,22 -28,40 -20,8 -45,-14 -13,-16"/></svg>';
  var TREE = '<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="currentColor"><path d="M12 1l5 6h-3l4 5h-3l4 5H5l4-5H6l4-5H7z"/><rect x="10.5" y="17" width="3" height="5"/></svg>';

  var CSS = `
#pbScr{position:fixed;inset:0;z-index:8;overflow-y:auto;overflow-x:hidden;background:#ece7df;color:#141210;font-family:"Archivo",system-ui,sans-serif;opacity:0;transition:opacity .6s;-webkit-overflow-scrolling:touch}
#pbScr.on{opacity:1}
#pbScr .pbw{max-width:520px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 74px) 20px calc(env(safe-area-inset-bottom,0px) + 44px)}
#pbScr .pbh{display:flex;align-items:center;gap:12px;margin:0 0 16px;font-family:"Anton","Impact","Arial Narrow",sans-serif;font-weight:400;font-size:clamp(26px,8vw,36px);line-height:1;letter-spacing:-.01em;text-transform:uppercase;white-space:nowrap}
#pbScr .pbh svg{flex:none;width:36px;height:36px}
#pbScr button{font-family:inherit;text-transform:uppercase;cursor:pointer;-webkit-tap-highlight-color:transparent}
#pbScr .pbf{position:relative;margin:22px auto 0;padding:34px;filter:drop-shadow(0 22px 26px rgba(60,40,20,.22))}
#pbScr .pbf::before{content:"";position:absolute;inset:9px;background:#f5f0e6;border-radius:12px}
#pbScr .pbf .e{position:absolute;pointer-events:none;background-image:radial-gradient(circle,#cfc8ba 0 2.2px,transparent 2.8px),radial-gradient(circle,#f5f0e6 0 9.4px,transparent 9.9px);background-size:19px 19px,19px 19px}
#pbScr .pbf .e.t{left:0;right:0;top:0;height:19px;background-repeat:repeat-x}
#pbScr .pbf .e.b{left:0;right:0;bottom:0;height:19px;background-repeat:repeat-x}
#pbScr .pbf .e.l{top:0;bottom:0;left:0;width:19px;background-repeat:repeat-y}
#pbScr .pbf .e.r{top:0;bottom:0;right:0;width:19px;background-repeat:repeat-y}
#pbScr .pbf .ring{position:absolute;inset:22px;border:2.5px dotted #cfc7b8;border-radius:6px;pointer-events:none}
#pbScr .pbv{position:relative;aspect-ratio:5/6;background:#000;overflow:hidden;box-shadow:0 0 0 3px #e4ddcf}
#pbScr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);background:#000;filter:grayscale(1) contrast(1.15) brightness(1.02)}
#pbScr .pbg{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.34;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")}
#pbScr .pbk{position:absolute;right:14px;top:10px;z-index:2;color:#f5f0e6;font-family:"Anton",sans-serif;font-size:26px;letter-spacing:.02em;text-shadow:0 2px 8px rgba(0,0,0,.5)}
#pbScr .pbm{position:absolute;left:12px;right:12px;bottom:26px;text-align:center;color:#f5f0e6;font-family:"Anton",sans-serif;font-size:clamp(22px,6.4vw,32px);line-height:1.05;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.6);z-index:2}
#pbScr .pbn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-family:"Anton",sans-serif;font-size:150px;text-shadow:0 4px 30px rgba(0,0,0,.55);z-index:2;pointer-events:none}
#pbScr .pbn b{font-weight:400;animation:pbn .9s ease-out both}@keyframes pbn{from{transform:scale(1.5);opacity:0}25%{opacity:1}to{transform:scale(.9);opacity:.9}}
#pbScr .pbl{position:absolute;left:0;bottom:0;height:4px;width:0;background:#f5f0e6;z-index:2}
#pbScr .pbfl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4}
#pbScr .pbfl.go{animation:pbfl .5s ease-out}@keyframes pbfl{0%{opacity:1}100%{opacity:0}}
#pbScr .pbcap{min-height:42px;margin:18px 0 0;text-align:center;font-family:"Anton",sans-serif;font-size:clamp(24px,7vw,32px);line-height:1.1;letter-spacing:-.005em;text-transform:uppercase}
#pbScr .pbseg{display:flex;gap:6px;margin:10px 4px 0}
#pbScr .pbseg i{flex:1;height:12px;border-radius:999px;background:rgba(20,18,16,.15);overflow:hidden}
#pbScr .pbseg i:nth-child(5){margin-left:14px}
#pbScr .pbseg b{display:block;height:100%;width:0;background:#141210;border-radius:999px}
#pbScr .pbimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;display:none;background:#000;filter:grayscale(1) contrast(1.15) brightness(1.02)}
#pbScr .pbs.o{background:transparent;color:#141210;border:3px solid #141210;font-size:18px;padding:13px 26px}
#pbScr .pbs.o:disabled{background:transparent;color:#a29d97;border-color:#a29d97}
#pbScr .pbup{margin-top:14px}
#pbScr .pbnote{display:none;margin:16px 4px 0;padding:14px 16px;border-radius:16px;background:#fff;color:#5c0a2e;font-size:15px;line-height:1.4;text-align:center;box-shadow:0 6px 18px rgba(60,40,20,.15)}
#pbScr .pbnote.on{display:block}
#pbScr .pbnote button{display:inline-block;margin-top:10px;padding:10px 18px;border-radius:999px;border:2px solid #141210;background:transparent;color:#141210;font-size:14px;font-weight:800}
#pbScr .pbgo{text-align:center;margin-top:26px}
#pbScr .pbs{display:inline-flex;align-items:center;gap:12px;padding:18px 34px;border-radius:999px;border:0;background:#141210;color:#f4efe6;font-size:23px;font-weight:800;letter-spacing:.02em;transition:transform .12s,background .2s}
#pbScr .pbs:active{transform:scale(.95)}
#pbScr .pbs:disabled{background:#a29d97;color:#ece7df;cursor:default;transform:none}
#pbScr .pbsub{margin:-4px 0 0;font-size:19px;color:#4a3f3a;min-height:26px}
#pbScr .pbact{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:14px;min-height:62px;visibility:hidden;opacity:0;transition:opacity .6s}
#pbScr .pbact.on{visibility:visible;opacity:1}
#pbScr .pbact button{padding:16px 28px;border-radius:999px;border:3px solid #141210;background:#141210;color:#f4efe6;font-size:19px;font-weight:800;letter-spacing:.02em}
#pbScr .pbact button.o{background:transparent;color:#141210}
#pbScr .pbact button.u{border:0;background:none;color:#141210;padding:10px 6px;border-bottom:3px solid #141210;border-radius:0;margin-left:6px}
#pbScr .pbact button:active{transform:scale(.95)}
#pbScr .mach{position:relative;margin:26px auto 0;width:34em;height:65.8em;font-size:calc(min(86vw,400px)/34)}
#pbScr .mach .mt{background:repeating-linear-gradient(90deg,rgba(255,255,255,.38) 0 .14em,rgba(0,0,0,.035) .14em .28em),linear-gradient(#eceff1,#cfd3d8 55%,#b5bac0);box-shadow:0 .5em 1em rgba(60,40,20,.28),inset 0 .12em 0 #fff,inset 0 -.12em .2em rgba(0,0,0,.18)}
#pbScr .mach .head{position:absolute;left:0;top:0;width:34em;height:7.2em;border-radius:1em;z-index:1}
#pbScr .mach .head span{position:absolute;left:2.9em;top:3.5em;font-size:1.15em;font-weight:500;color:#8c9299;text-shadow:0 .08em 0 #fff;text-transform:none;letter-spacing:.02em}
#pbScr .mach .slot{position:absolute;left:10.8em;top:4.2em;width:12.4em;height:1em;border-radius:1em;background:linear-gradient(#000,#202327);box-shadow:inset 0 .15em .3em #000,0 .08em 0 rgba(255,255,255,.7)}
#pbScr .mach .scr{position:absolute;top:3.7em;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#e6e9ec,#9aa0a6);box-shadow:0 .06em .1em rgba(0,0,0,.4)}
#pbScr .mach .scr::after{content:"";position:absolute;left:.12em;right:.12em;top:.43em;height:.1em;background:#6d7379;transform:rotate(-35deg)}
#pbScr .mach .led{position:absolute;left:29.7em;top:3.8em;width:.95em;height:.95em;border-radius:50%;background:#aeb4ba;box-shadow:inset 0 .08em .12em rgba(0,0,0,.35);transition:background .4s,box-shadow .4s}
#pbScr .mach .led.on{background:radial-gradient(circle at 40% 40%,#d6ffd9,#7ddc8b);box-shadow:0 0 .9em .25em rgba(125,220,139,.7);animation:pbled 1s ease-in-out infinite}
@keyframes pbled{50%{box-shadow:0 0 .5em .1em rgba(125,220,139,.45)}}
#pbScr .mach .rail{position:absolute;top:7.2em;width:1em;height:47.8em;background:linear-gradient(90deg,#868c92,#eef0f2 42%,#aeb4ba 70%,#7f858b);box-shadow:.2em 0 .5em rgba(60,40,20,.25)}
#pbScr .mach .ledge{position:absolute;left:2em;top:55em;width:30em;height:2.1em;border-radius:.6em .6em 0 0;background:linear-gradient(#80858b,#5a5e63);z-index:1}
#pbScr .mach .stage{position:absolute;left:0;top:4.7em;width:34em;height:52.3em;overflow:hidden;z-index:2;pointer-events:none}
#pbScr .mach .sp{position:absolute;left:50%;top:0;width:10em;margin-left:-5em;transform:translate(0,-44em);filter:drop-shadow(0 .3em .5em rgba(40,30,20,.35));pointer-events:auto;-webkit-user-drag:none;user-select:none}
#pbScr .mach .sp.fall{animation:pbfall 3.4s both}
#pbScr .mach .sp.tap{cursor:pointer}
@keyframes pbfall{
 0%{transform:translate(0,-44em) rotate(0deg);animation-timing-function:linear}
 50%{transform:translate(0,0) rotate(0deg);animation-timing-function:cubic-bezier(.55,0,.85,.45)}
 86%{transform:translate(var(--fx),calc(var(--fy) + .9em)) rotate(var(--fr));animation-timing-function:ease-out}
 100%{transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}}
#pbScr .mach .front{position:absolute;left:1.3em;top:57em;width:31.4em;height:7em;border-radius:.8em;z-index:3}
#pbScr .mach .lip{position:absolute;left:0;top:64em;width:34em;height:1.8em;border-radius:1em;z-index:3}
#pbLb{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(20,18,16,.82);opacity:0;transition:opacity .3s}
#pbLb.on{opacity:1}
#pbLb img{max-height:88vh;max-width:88vw;border-radius:4px;filter:drop-shadow(0 18px 30px rgba(0,0,0,.5))}
`;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function $(id) { return document.getElementById(id); }

  function build() {
    if (!document.getElementById("pbCss")) {
      var s = el("style"); s.id = "pbCss"; s.textContent = CSS; document.head.appendChild(s);
      var l = el("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@500;800&display=swap"; document.head.appendChild(l);
    }
    var scr = el("div"); scr.id = "pbScr";
    var segs = ""; for (var i = 0; i < SHOTS; i++) segs += "<i><b></b></i>";
    scr.innerHTML =
      '<div class="pbw">' +
      '<div id="pbS1">' +
      '<h2 class="pbh">' + STAR + '<span>8 poses 1 song 2 strips</span></h2>' +
      '<div class="pbf"><i class="e t"></i><i class="e b"></i><i class="e l"></i><i class="e r"></i><i class="ring"></i>' +
      '<div class="pbv"><video id="pbVid" playsinline muted autoplay></video><img class="pbimg" id="pbImg" alt=""><div class="pbg"></div>' +
      '<div class="pbk" id="pbK"></div><div class="pbn" id="pbNum"></div>' +
      '<div class="pbm" id="pbMsg">Press start when you\'re ready</div><div class="pbl" id="pbLine"></div><div class="pbfl" id="pbFlash"></div></div></div>' +
      '<div class="pbcap" id="pbCap" aria-live="polite"></div>' +
      '<div class="pbseg" id="pbSeg">' + segs + '</div>' +
      '<div class="pbnote" id="pbNote"><span id="pbNoteT"></span><br><button type="button" id="pbDemo" style="display:none">Try without camera</button></div>' +
      '<div class="pbgo"><button type="button" class="pbs" id="pbGo">Start ' + TREE + '</button>' +
      '<div class="pbup"><button type="button" class="pbs o" id="pbUp">Upload from gallery</button></div>' +
      '<input type="file" id="pbFile" accept="image/*" multiple hidden></div>' +
      '</div>' +
      '<div id="pbS2" hidden>' +
      '<h2 class="pbh">' + TREE + '<span>Your strips</span></h2>' +
      '<p class="pbsub" id="pbSub">Printing your strips...</p>' +
      '<div class="pbact" id="pbAct"><button type="button" id="pbShare">Share</button><button type="button" class="o" id="pbSave">Save image</button><button type="button" class="u" id="pbAgain">Take again</button></div>' +
      '<div class="mach"><i class="rail mt" style="left:2.4em"></i><i class="rail mt" style="left:30.6em"></i>' +
      '<div class="head mt"><i class="scr" style="left:1.3em"></i><i class="scr" style="left:32.1em"></i><span>mistletoe</span><i class="slot"></i><i class="led on" id="pbLed"></i></div>' +
      '<div class="ledge"></div><div class="stage" id="pbStage"></div><div class="front mt"></div><div class="lip mt"></div></div>' +
      '</div>' +
      '</div>';
    return scr;
  }

  /* ---------- sounds (synthesised, no files needed) ---------- */
  function ac() {
    if (!st.ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) st.ac = new C(); }
    if (st.ac && st.ac.state === "suspended") st.ac.resume();
    return st.ac;
  }
  function noise(a, dur) {
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
    var s = a.createBufferSource(); s.buffer = b; return s;
  }
  function click(a, t, f, vol, dur) {
    var s = noise(a, dur), bp = a.createBiquadFilter(), g = a.createGain();
    bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = .8; g.gain.value = vol;
    s.connect(bp); bp.connect(g); g.connect(a.destination); s.start(t);
  }
  function shutter() { // camera "ka-chk"
    var a = ac(); if (!a) return; var t = a.currentTime;
    click(a, t, 2600, 1.0, .05); click(a, t + .075, 1500, .9, .09);
    var o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .09);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .13);
  }
  function tick() {
    var a = ac(); if (!a) return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.value = 880; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .13);
  }
  function whirr() { // printer feed
    var a = ac(); if (!a) return; var t = a.currentTime, s = noise(a, 1.6), bp = a.createBiquadFilter(), g = a.createGain();
    bp.type = "bandpass"; bp.frequency.setValueAtTime(500, t); bp.frequency.linearRampToValueAtTime(900, t + 1.4); bp.Q.value = 3; g.gain.value = .05;
    s.connect(bp); bp.connect(g); g.connect(a.destination); s.start(t);
  }

  /* ---------- camera ---------- */
  function msg(t) { var m = $("pbMsg"); if (m) m.textContent = t; }

  function prepCamera() {
    return new Promise(function (res) {
      if (st.stream) return res(true);
      var md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) { camFail(); return res(false); }
      md.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1600 } }, audio: false }).then(function (s) {
        if (!root) { s.getTracks().forEach(function (t) { t.stop(); }); return res(false); }
        st.stream = s; var v = $("pbVid"); v.srcObject = s; var p = v.play(); if (p && p.catch) p.catch(function () {});
        res(true);
      }).catch(function () { camFail(); res(false); });
    });
  }
  function note(t, demo) { var n = $("pbNote"); if (!n) return; $("pbNoteT").textContent = t; $("pbDemo").style.display = demo ? "" : "none"; n.classList.add("on"); }
  function camFail() { msg("Camera unavailable"); note("Can't reach the camera. Allow camera access for this page, then press start again.", /pbdemo/.test(location.search)); }
  function releaseCamera() { if (st.stream) { st.stream.getTracks().forEach(function (t) { t.stop(); }); st.stream = null; } }

  PB.open = function () {
    if (root) return;
    root = build(); document.body.appendChild(root);
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("on"); }); });
    $("pbGo").onclick = begin;
    $("pbDemo").onclick = function () { st.demo = true; $("pbNote").classList.remove("on"); begin(); };
    $("pbUp").onclick = function () { if (st.running) return; $("pbFile").value = ""; $("pbFile").click(); };
    $("pbFile").onchange = function () {
      var fs = Array.prototype.slice.call(this.files || []); if (!fs.length) return;
      if (fs.length < SHOTS) { note("Please pick " + SHOTS + " photos (you picked " + fs.length + ").", false); return; }
      Promise.all(fs.slice(0, SHOTS).map(function (f) {
        return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = URL.createObjectURL(f); });
      })).then(function (a) {
        a = a.filter(Boolean); if (a.length < SHOTS) { note("Some photos couldn't be opened. Please try again.", false); return; }
        beginGallery(a);
      });
    };
    $("pbAgain").onclick = again;
    $("pbSave").onclick = function () { out(false); };
    $("pbShare").onclick = function () { out(true); };
    if (!navigator.share) $("pbShare").style.display = "none";
    prepCamera();
  };

  /* ---------- shooting ---------- */
  function sleep(ms, tok) { return new Promise(function (r) { setTimeout(function () { r(tok === st.token); }, ms); }); }

  function setRunning(on) { st.running = on; $("pbGo").disabled = on; $("pbUp").disabled = on; }

  function resetShootUI() {
    $("pbCap").textContent = ""; $("pbK").textContent = ""; $("pbNum").innerHTML = ""; $("pbLine").style.width = "0";
    Array.prototype.forEach.call($("pbSeg").querySelectorAll("b"), function (b) { b.style.width = "0"; });
    msg("Press start when you're ready");
  }

  function begin() {
    if (st.running) return;
    ac(); // unlock audio inside the tap
    var tok = ++st.token;
    (st.demo ? Promise.resolve(true) : prepCamera()).then(function (ok) {
      if (!ok || tok !== st.token) return;
      st.mode = "camera"; $("pbImg").style.display = "none"; $("pbNote").classList.remove("on");
      setRunning(true); st.shots = []; resetShootUI(); msg(""); startAudio();
      run(tok);
    });
  }

  function startAudio() {
    try {
      if (!st.audio) { st.audio = new Audio(PB.cfg.audio); st.audio.preload = "auto"; }
      st.audio.currentTime = 0; var pl = st.audio.play(); if (pl && pl.catch) pl.catch(function () {});
    } catch (e) {}
  }

  function beginGallery(imgs) {
    if (st.running) return;
    ac(); var tok = ++st.token; releaseCamera();
    st.mode = "gallery"; st.imgs = imgs; $("pbNote").classList.remove("on");
    setRunning(true); st.shots = []; resetShootUI(); msg(""); startAudio();
    run(tok);
  }

  function run(tok) {
    var cfg = PB.cfg, num = $("pbNum"), segs = $("pbSeg").querySelectorAll("b"), line = $("pbLine");
    (async function () {
      var gal = st.mode === "gallery", pi = $("pbImg");
      if (gal) { pi.src = st.imgs[0].src; pi.style.display = "block"; }
      for (var c = 3; c >= 1; c--) { num.innerHTML = "<b>" + c + "</b>"; tick(); if (!(await sleep(950, tok))) return; }
      num.innerHTML = "";
      for (var i = 0; i < SHOTS; i++) {
        if (gal) pi.src = st.imgs[i].src;
        $("pbK").textContent = (i + 1) + "/" + SHOTS; $("pbCap").textContent = cfg.poses[i] || "Smile";
        var ok = await fill(segs[i], line, cfg.beat * 1000, tok); if (!ok) return;
        flash(); shutter(); capture(gal ? st.imgs[i] : null);
      }
      if (!(await sleep(700, tok))) return;
      finish();
    })();
  }

  function fill(seg, line, ms, tok) {
    return new Promise(function (resolve) {
      var t0 = performance.now();
      (function tick(now) {
        if (tok !== st.token) return resolve(false);
        var p = Math.min(1, (now - t0) / ms), w = (p * 100) + "%";
        seg.style.width = w; line.style.width = w;
        if (p >= 1) return resolve(true);
        requestAnimationFrame(tick);
      })(t0);
    });
  }

  function flash() { var f = $("pbFlash"); if (!f) return; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }

  function capture(src) {
    var v = $("pbVid"), c = document.createElement("canvas"); c.width = PW; c.height = PH;
    var x = c.getContext("2d"), vw = src ? src.naturalWidth : v && v.videoWidth, vh = src ? src.naturalHeight : v && v.videoHeight;
    if (!vw || !vh) {
      var gd = x.createLinearGradient(0, 0, PW, PH); gd.addColorStop(0, "#8a8a8a"); gd.addColorStop(1, "#303030"); x.fillStyle = gd; x.fillRect(0, 0, PW, PH);
      if (st.demo) { x.fillStyle = "#f2f2f2"; x.textAlign = "center"; x.font = '120px "Anton",Impact,sans-serif'; x.fillText(String(st.shots.length + 1), PW / 2, PH / 2 + 40); }
      st.shots.push(c); return;
    }
    var tr = PW / PH, sr = vw / vh, sx, sy, sw, sh;
    if (sr > tr) { sh = vh; sw = vh * tr; sx = (vw - sw) / 2; sy = 0; } else { sw = vw; sh = vw / tr; sx = 0; sy = (vh - sh) / 2; }
    if (!src) { x.translate(PW, 0); x.scale(-1, 1); } // camera is mirrored like the preview; gallery photos are not
    x.drawImage(src || v, sx, sy, sw, sh, 0, 0, PW, PH);
    // black & white, a touch of contrast and film grain (done by hand so it works on every browser)
    var im = x.getImageData(0, 0, PW, PH), d = im.data;
    for (var i = 0; i < d.length; i += 4) {
      var g = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
      g = (g - 128) * 1.15 + 130 + (Math.random() - .5) * 22;
      d[i] = d[i + 1] = d[i + 2] = g < 0 ? 0 : g > 255 ? 255 : g;
    }
    x.putImageData(im, 0, 0);
    st.shots.push(c);
  }

  /* ---------- strips (deckled paper edge + silver star sticker) ---------- */
  function strip(shots, starY, starRight) {
    var M = 30, pad = 18, gap = 12, W = PW + pad * 2 + M * 2, H = pad * 2 + 4 * PH + 3 * gap + M * 2;
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var l = M, t = M, r = W - M, b = H - M, j = function () { return Math.random() * 4.5; }, step = 13, p = [], k;
    for (k = l; k < r; k += step) p.push([k, t + j()]);
    for (k = t; k < b; k += step) p.push([r - j(), k]);
    for (k = r; k > l; k -= step) p.push([k, b - j()]);
    for (k = b; k > t; k -= step) p.push([l + j(), k]);
    x.beginPath(); p.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath();
    x.fillStyle = "#f7f4ec"; x.fill();
    shots.forEach(function (s, i) {
      var y = t + pad + i * (PH + gap);
      if (s) x.drawImage(s, l + pad, y, PW, PH); else { x.fillStyle = "#222"; x.fillRect(l + pad, y, PW, PH); }
    });
    // silver star sticker sitting on the edge between two photos
    var sy = t + pad + starY * (PH + gap) - gap / 2, sx = starRight ? r - 6 : l + 6, R = 36, r2 = 15;
    x.save(); x.translate(sx, sy); x.rotate(starRight ? .35 : -.3);
    x.beginPath(); for (k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r2 : R; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath();
    var gr = x.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.45, "#b9bfd0"); gr.addColorStop(.7, "#f3f5fb"); gr.addColorStop(1, "#8f96ab");
    x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = gr; x.fill();
    x.shadowColor = "transparent"; x.lineWidth = 3; x.strokeStyle = "rgba(255,255,255,.85)"; x.lineJoin = "round"; x.stroke();
    x.restore();
    return c;
  }

  function finish() {
    setRunning(false); releaseCamera(); $("pbImg").style.display = "none";
    if (st.audio) { try { st.audio.pause(); } catch (e) {} }
    var a = strip(st.shots.slice(0, PER), 1, false), b = strip(st.shots.slice(PER, SHOTS), 3, true);
    st.strips = [a, b]; st.blobP = null;
    $("pbS1").hidden = true; $("pbS2").hidden = false; root.scrollTop = 0;
    var stage = $("pbStage"); stage.innerHTML = "";
    $("pbSub").textContent = "Printing your strips..."; $("pbAct").classList.remove("on"); $("pbLed").classList.add("on");
    var defs = [{ c: a, fx: "-5.6em", fr: "-3.5deg", dl: .3 }, { c: b, fx: "2.7em", fr: "-2deg", dl: 2.0 }];
    defs.forEach(function (d, i) {
      var im = new Image(); im.alt = "photo strip " + (i + 1); im.draggable = false; im.src = d.c.toDataURL("image/png");
      im.className = "sp"; im.style.setProperty("--fx", d.fx); im.style.setProperty("--fy", "19.2em"); im.style.setProperty("--fr", d.fr);
      im.style.animationDelay = d.dl + "s"; stage.appendChild(im);
      setTimeout(function () { if (root) { im.classList.add("fall"); whirr(); } }, 30);
      im.onclick = function () { if (im.classList.contains("tap")) lightbox(im.src); };
    });
    var tok = st.token;
    setTimeout(function () {
      if (!root || tok !== st.token) return;
      $("pbLed").classList.remove("on"); $("pbSub").textContent = "Tap a strip to see it on its own.";
      $("pbAct").classList.add("on"); Array.prototype.forEach.call(stage.children, function (i) { i.classList.add("tap"); });
    }, 5700);
  }

  function lightbox(src) {
    var lb = el("div"); lb.id = "pbLb"; lb.innerHTML = '<img alt="photo strip" src="' + src + '">';
    lb.onclick = function () { lb.classList.remove("on"); setTimeout(function () { if (lb.parentNode) lb.parentNode.removeChild(lb); }, 300); };
    document.body.appendChild(lb); requestAnimationFrame(function () { lb.classList.add("on"); });
  }

  /* ---------- save / share ---------- */
  function combined() {
    if (st.blobP) return st.blobP;
    var s = st.strips, W = s[0].width * 2 + 60, H = s[0].height + 60, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"); x.fillStyle = "#ece7df"; x.fillRect(0, 0, W, H);
    x.drawImage(s[0], 20, 30); x.drawImage(s[1], 40 + s[0].width, 30);
    st.blobP = new Promise(function (res) { c.toBlob(function (b) { res(b); }, "image/png"); });
    return st.blobP;
  }
  function out(share) {
    combined().then(function (blob) {
      if (!blob) return;
      var file; try { file = new File([blob], "sharu-photobooth.png", { type: "image/png" }); } catch (e) {}
      var canShare = file && navigator.canShare && navigator.canShare({ files: [file] });
      if (canShare && (share || /iPhone|iPad|Android/i.test(navigator.userAgent))) {
        navigator.share({ files: [file], title: "Sharu's photobooth" }).catch(function () {}); return;
      }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sharu-photobooth.png";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    });
  }

  function again() {
    st.token++; st.shots = []; st.strips = []; st.blobP = null;
    $("pbS2").hidden = true; $("pbS1").hidden = false; root.scrollTop = 0;
    st.demo = false; st.mode = "camera"; st.imgs = []; $("pbImg").style.display = "none"; setRunning(false); resetShootUI(); prepCamera();
  }

  PB.stop = function () {
    st.token++; st.running = false; releaseCamera();
    if (st.audio) { try { st.audio.pause(); st.audio.currentTime = 0; } catch (e) {} }
    var lb = $("pbLb"); if (lb) lb.remove();
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null; st.shots = []; st.strips = []; st.blobP = null;
  };
})();
