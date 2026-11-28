/* Sharu's Photobooth: 8 poses, 1 song, 2 strips. Self-contained (styles are injected).
   Open with PB.open(), close with PB.stop().
   Optional song: drop a file at assets/audio/mistletoe.mp3 (or set window.PB_AUDIO before this loads).
   Tune timing with PB.cfg.beat (seconds per photo). */
(function () {
  var PB = window.PB = {
    cfg: {
      audio: window.PB_AUDIO || "last-christmas-audio.mp3",
      beat: 1.6,
      poses: ["Big smile", "Look at the mistletoe", "Blow a kiss", "Cheek kiss", "Silly face", "Heart hands", "Forehead touch", "Final cheesy smile"]
    }
  };
  var SHOTS = 8, PER = 4, PW = 464, PH = 560;
  var st = { stream: null, audio: null, ac: null, shots: [], strips: [], running: false, token: 0, blobP: null, demo: false, mode: "camera", imgs: [], want: false, fade: null, facing: "user", switching: false, swT: null };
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
#pbScr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);background:#000;filter:sepia(.18) saturate(1.2) contrast(1.04) brightness(1.06) hue-rotate(-6deg)}
#pbScr .pbv::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse at center,rgba(255,170,90,0) 55%,rgba(70,30,10,.38) 100%),linear-gradient(90deg,rgba(255,110,40,.20),rgba(255,110,40,0) 38%)}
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
#pbScr .pbimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;display:none;background:#000;filter:sepia(.18) saturate(1.2) contrast(1.04) brightness(1.06) hue-rotate(-6deg)}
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
#pbScr .mach{position:relative;margin:26px auto 3.2em;width:34em;height:65.8em;font-size:calc(min(86vw,400px)/34)}
#pbScr .mach::after{content:"";position:absolute;left:1.5em;right:1.5em;top:65.2em;height:2.8em;border-radius:50%;background:radial-gradient(ellipse at center,rgba(50,35,20,.42),rgba(50,35,20,0) 70%);filter:blur(.35em);z-index:0}
#pbScr .mach .mt{background:linear-gradient(90deg,rgba(0,0,0,.15),rgba(0,0,0,0) 9%,rgba(255,255,255,.2) 30%,rgba(0,0,0,0) 56%,rgba(0,0,0,.06) 90%,rgba(0,0,0,.17)),repeating-linear-gradient(90deg,rgba(255,255,255,.34) 0 .11em,rgba(0,0,0,.03) .11em .22em),linear-gradient(#f4f6f8,#d6dade 42%,#c3c8ce 70%,#b2b8be);box-shadow:0 .8em 1.4em rgba(50,35,20,.3),0 .15em 0 #9aa0a6,inset 0 .14em 0 rgba(255,255,255,.95),inset 0 -.25em .35em rgba(0,0,0,.22)}
#pbScr .mach .head{position:absolute;left:0;top:0;width:34em;height:7.2em;border-radius:1em;z-index:1}
#pbScr .mach .head::before{content:"";position:absolute;left:.35em;right:.35em;top:.3em;height:1.4em;border-radius:.8em;background:linear-gradient(rgba(255,255,255,.75),rgba(255,255,255,0));pointer-events:none}
#pbScr .mach .head span{position:absolute;left:2.9em;top:2.95em;font-size:1.25em;font-weight:500;color:#858b92;text-shadow:0 .08em 0 #fff,0 -.05em 0 rgba(0,0,0,.18);text-transform:none;letter-spacing:.02em}
#pbScr .mach .head small{position:absolute;left:2.95em;top:5.1em;font-size:.58em;font-weight:800;letter-spacing:.24em;color:#9aa0a7;text-shadow:0 .1em 0 rgba(255,255,255,.9);text-transform:uppercase}
#pbScr .mach .bez{position:absolute;left:9.8em;top:3.3em;width:14.4em;height:2.8em;border-radius:1.4em;background:linear-gradient(#a7adb4,#eef0f2);box-shadow:inset 0 .22em .45em rgba(0,0,0,.38),0 .1em 0 rgba(255,255,255,.95)}
#pbScr .mach .slot{position:absolute;left:10.8em;top:4.2em;width:12.4em;height:1em;border-radius:1em;background:linear-gradient(#000,#23262a);box-shadow:inset 0 .18em .35em #000,0 .06em 0 rgba(255,255,255,.55)}
#pbScr .mach .slot::after{content:"";position:absolute;left:.7em;right:.7em;bottom:-.02em;height:.22em;border-radius:1em;background:linear-gradient(90deg,transparent,#ffd9a0 25%,#ffe9c4 50%,#ffd9a0 75%,transparent);opacity:0}
#pbScr .mach.print .slot::after{opacity:1;animation:pbglow .45s ease-in-out infinite alternate}
@keyframes pbglow{from{opacity:.45}to{opacity:1}}
#pbScr .mach .scr{position:absolute;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f1f3f5,#9aa0a6 75%);box-shadow:0 .06em .12em rgba(0,0,0,.45),inset 0 0 0 .06em rgba(0,0,0,.12)}
#pbScr .mach .scr::after{content:"";position:absolute;left:.12em;right:.12em;top:.42em;height:.11em;background:#666c72;transform:rotate(-35deg);box-shadow:0 .05em 0 rgba(255,255,255,.5)}
#pbScr .mach .grille{position:absolute;left:25.7em;top:3.9em;width:3.2em;height:1.5em;background:radial-gradient(circle,#6f757b 0 .11em,transparent .17em) 0 0/.62em .62em;opacity:.8}
#pbScr .mach .led{position:absolute;left:30em;top:4.15em;width:.95em;height:.95em;border-radius:50%;background:#aeb4ba;box-shadow:inset 0 .08em .12em rgba(0,0,0,.35),0 0 0 .2em #8c9298,0 0 0 .28em rgba(255,255,255,.7);transition:background .4s,box-shadow .4s}
#pbScr .mach .led.on{background:radial-gradient(circle at 40% 40%,#d6ffd9,#7ddc8b);box-shadow:0 0 .9em .25em rgba(125,220,139,.7),0 0 0 .2em #8c9298,0 0 0 .28em rgba(255,255,255,.7);animation:pbled 1s ease-in-out infinite}
@keyframes pbled{50%{opacity:.7}}
#pbScr .mach .rail{position:absolute;top:7.2em;width:1em;height:47.8em;background:linear-gradient(90deg,#6c7278,#b9bec4 18%,#f7f9fa 40%,#cbd0d5 62%,#8c9298 85%,#686e74);box-shadow:.25em .1em .55em rgba(50,35,20,.3)}
#pbScr .mach .rail::before,#pbScr .mach .rail::after{content:"";position:absolute;left:-.35em;width:1.7em;background:linear-gradient(90deg,#6c7278,#c6cbd0 25%,#f7f9fa 45%,#b4babf 75%,#6c7278);box-shadow:0 .1em .2em rgba(0,0,0,.3)}
#pbScr .mach .rail::before{top:0;height:.9em;border-radius:.3em .3em 0 0}
#pbScr .mach .rail::after{bottom:0;height:.7em;border-radius:.3em}
#pbScr .mach .ledge{position:absolute;left:2em;top:55em;width:30em;height:2.1em;border-radius:.6em .6em 0 0;background:linear-gradient(#5b5f64,#868b91 55%,#5c6065);box-shadow:inset 0 .5em .8em rgba(0,0,0,.4);z-index:1}
#pbScr .mach .stage{position:absolute;left:0;top:4.7em;width:34em;height:52.3em;overflow:hidden;z-index:2;pointer-events:none}
#pbScr .mach .stage::before,#pbScr .mach .stage::after{content:"";position:absolute;left:0;right:0;z-index:5;pointer-events:none}
#pbScr .mach .stage::before{top:0;left:10em;right:10em;height:2.6em;background:linear-gradient(rgba(25,18,10,.42),rgba(25,18,10,0))}
#pbScr .mach .stage::after{bottom:0;left:2em;right:2em;height:3.4em;background:linear-gradient(rgba(25,18,10,0),rgba(25,18,10,.3))}
#pbScr .mach .sp{position:absolute;left:50%;top:0;width:10em;margin-left:-5em;transform:translate(0,-44em);filter:drop-shadow(0 .25em .3em rgba(30,20,10,.45)) drop-shadow(0 1.1em 1.3em rgba(30,20,10,.2));pointer-events:auto;-webkit-user-drag:none;user-select:none}
#pbScr .mach .sp.fall{animation:pbfall 3.4s both}
#pbScr .mach .sp.tap{cursor:pointer}
@keyframes pbfall{
 0%{transform:translate(0,-44em) rotate(0deg);animation-timing-function:linear}
 10%{transform:translate(.08em,-35.2em) rotate(.22deg);animation-timing-function:linear}
 20%{transform:translate(-.08em,-26.4em) rotate(-.2deg);animation-timing-function:linear}
 30%{transform:translate(.06em,-17.6em) rotate(.18deg);animation-timing-function:linear}
 40%{transform:translate(-.06em,-8.8em) rotate(-.15deg);animation-timing-function:linear}
 50%{transform:translate(0,0) rotate(0deg);animation-timing-function:linear}
 54%{transform:translate(0,0) rotate(0deg);animation-timing-function:cubic-bezier(.55,0,.85,.45)}
 84%{transform:translate(var(--fx),calc(var(--fy) + 1.1em)) rotate(calc(var(--fr)*1.25));animation-timing-function:ease-out}
 92%{transform:translate(var(--fx),calc(var(--fy) - .45em)) rotate(calc(var(--fr)*.92));animation-timing-function:ease-in-out}
 100%{transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}}
#pbScr .mach .front{position:absolute;left:1.3em;top:57em;width:31.4em;height:7em;border-radius:.8em;z-index:3}
#pbScr .mach .front::before{content:"";position:absolute;left:2.4em;right:2.4em;top:1.5em;bottom:1.5em;border-radius:.5em;background:linear-gradient(rgba(0,0,0,.06),rgba(255,255,255,.22));box-shadow:inset 0 .16em .3em rgba(0,0,0,.28),0 .08em 0 rgba(255,255,255,.85)}
#pbScr .mach .front .eng{position:absolute;left:2.4em;right:2.4em;top:1.5em;bottom:1.5em;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-family:"Great Vibes","Caveat",cursive;font-size:2.6em;line-height:1;letter-spacing:.01em;color:#8c939a;text-shadow:0 .05em 0 rgba(255,255,255,.95),0 -.03em 0 rgba(0,0,0,.3);z-index:1;pointer-events:none}
#pbScr .mach .front .eng b{font-weight:400;color:#b98593;margin-left:.15em}
#pbScr .mach .lip{position:absolute;left:0;top:64em;width:34em;height:1.8em;border-radius:1em;z-index:3}
#pbScr .mach .foot{position:absolute;top:65.4em;width:4.2em;height:.8em;border-radius:.3em;background:linear-gradient(#53575c,#2f3236);z-index:0}
#pbLb{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(20,18,16,.82);opacity:0;transition:opacity .3s}
#pbLb.on{opacity:1}
#pbLb img{max-height:88vh;max-width:88vw;border-radius:4px;filter:drop-shadow(0 18px 30px rgba(0,0,0,.5))}

/* ---- greyish flash-photobooth live preview + camera flip badge ---- */
#pbScr video.back{transform:none}
#pbScr .pbv{touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
#pbScr .pbsw{position:absolute;left:10px;top:10px;z-index:3;padding:5px 11px;border-radius:20px;background:rgba(20,15,12,.62);color:#f5f0e6;font-size:12px;letter-spacing:.04em;opacity:0;transition:opacity .3s;pointer-events:none}
#pbScr .pbsw.on{opacity:1}
/* ---- fit-to-screen: no scrolling, everything scales to the phone ---- */
#pbScr{overflow:hidden}
#pbScr .pbw{box-sizing:border-box;height:100%;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 14px) 20px calc(env(safe-area-inset-bottom,0px) + 14px)}
#pbScr #pbS1,#pbScr #pbS2{flex:1;min-height:0;display:flex;flex-direction:column}
#pbScr #pbS1[hidden],#pbScr #pbS2[hidden]{display:none}
#pbScr .pbh{height:46px;margin:0 0 6px 58px;gap:8px;font-size:clamp(18px,5.4vw,28px)}
#pbScr .pbh svg{width:26px;height:26px}
#pbScr .pbf{box-sizing:border-box;flex:none;align-self:center;margin:6px 0 0;padding:28px}
#pbScr .pbf .ring{inset:17px}
#pbScr .pbcap{min-height:30px;margin:8px 0 0;font-size:clamp(18px,5.2vw,26px)}
#pbScr .pbseg{margin:8px 4px 0}
#pbScr .pbseg i{height:10px}
#pbScr .pbnote{margin:8px 4px 0;padding:10px 12px;font-size:14px}
#pbScr .pbgo{margin-top:12px}
#pbScr .pbs{padding:13px 30px;font-size:19px}
#pbScr .pbs.o{padding:10px 22px;font-size:15px;border-width:2px}
#pbScr .pbup{margin-top:8px}
#pbScr .pbsub{margin:0;font-size:15px;min-height:20px}
#pbScr .pbact{gap:8px;margin-top:8px;min-height:0}
#pbScr .pbact button{padding:11px 18px;font-size:14px;border-width:2px}
#pbScr .pbact button.u{padding:6px 4px;margin-left:2px;border-bottom-width:2px}
#pbScr .mach{margin:6px auto 2.2em}
`;

  /* scale the booth so each screen fits the phone without scrolling */
  function fit() {
    if (!root) return;
    var pbw = root.firstChild, cs = getComputedStyle(pbw);
    var aw = pbw.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var ah = pbw.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var s = !$("pbS1").hidden ? $("pbS1") : $("pbS2"), main = s.id === "pbS1" ? root.querySelector(".pbf") : $("pbMach"), used = 0;
    Array.prototype.forEach.call(s.children, function (c) {
      var m = getComputedStyle(c); if (c === main || m.display === "none") return;
      used += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom);
    });
    var eg = root.querySelector(".eng");
    if (eg && eg.clientWidth) { var k = 2.6; eg.style.fontSize = k + "em"; while (eg.scrollWidth > eg.clientWidth && k > 1.3) { k -= .1; eg.style.fontSize = k + "em"; } }
    var mm = getComputedStyle(main);
    if (s.id === "pbS1") {
      var PAD = 28, inner = Math.min((ah - used - parseFloat(mm.marginTop) - 2 * PAD) * 5 / 6, Math.min(aw, 440) - 2 * PAD);
      main.style.width = Math.max(120, inner) + 2 * PAD + "px";
    } else {
      main.style.fontSize = Math.max(3, Math.min(aw / 34, (ah - used - parseFloat(mm.marginTop)) / 68)) + "px";
    }
  }
  function fitSoon() { fit(); setTimeout(fit, 120); }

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
      '<div class="pbsw" id="pbSw"></div><div class="pbk" id="pbK"></div><div class="pbn" id="pbNum"></div>' +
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
      '<div class="mach" id="pbMach"><i class="foot" style="left:4em"></i><i class="foot" style="left:25.8em"></i><i class="rail mt" style="left:2.4em"></i><i class="rail mt" style="left:30.6em"></i>' +
      '<div class="head mt"><i class="scr" style="left:1.3em;top:1.1em"></i><i class="scr" style="left:31.8em;top:1.1em"></i><i class="scr" style="left:1.3em;top:5.2em"></i><i class="scr" style="left:31.8em;top:5.2em"></i><span>mistletoe</span><small>photo strip printer</small><i class="bez"></i><i class="slot"></i><i class="grille"></i><i class="led on" id="pbLed"></i></div>' +
      '<div class="ledge"></div><div class="stage" id="pbStage"></div><div class="front mt"><i class="scr" style="left:.9em;top:.9em"></i><i class="scr" style="left:29.6em;top:.9em"></i><i class="scr" style="left:.9em;top:5.1em"></i><i class="scr" style="left:29.6em;top:5.1em"></i><span class="eng">I Love You Sharannya <b>♡</b></span></div><div class="lip mt"></div></div>' +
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
  function noise(a, dur, flat) {
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (flat ? 1 : Math.pow(1 - i / n, 2.2));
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
  // Printer feed: motor + paper friction + stepper ticks for exactly `feed` seconds (until the strip is fully out of the slot),
  // then a little cutter snip. `dl` = seconds from now until this strip starts feeding.
  function printSound(dl, feed) {
    var a = ac(); if (!a) return; var t = a.currentTime + dl + .03, e = t + feed, k;
    var o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(52, t); o.frequency.linearRampToValueAtTime(96, t + .3);
    o.frequency.setValueAtTime(98, e - .25); o.frequency.linearRampToValueAtTime(58, e);
    lp.type = "lowpass"; lp.frequency.value = 420;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.15, t + .15); g.gain.setValueAtTime(.15, e - .2); g.gain.linearRampToValueAtTime(0, e);
    o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t); o.stop(e + .05);
    var n = noise(a, feed + .1, true), bp = a.createBiquadFilter(), ng = a.createGain();
    bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 1.1;
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.05, t + .15); ng.gain.setValueAtTime(.05, e - .2); ng.gain.linearRampToValueAtTime(0, e);
    n.connect(bp); bp.connect(ng); ng.connect(a.destination); n.start(t);
    for (k = 0; t + k * .04 < e - .05; k++) click(a, t + k * .04, 3300, .045, .012);
    click(a, e, 4300, .5, .04); click(a, e + .06, 1800, .45, .08); // cutter: snip
  }
  function thud(dl) { // strip landing in the tray
    var a = ac(); if (!a) return; var t = a.currentTime + dl, o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .14);
    g.gain.setValueAtTime(.38, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .22);
    click(a, t, 900, .22, .12);
  }

  /* ---------- camera ---------- */
  function msg(t) { var m = $("pbMsg"); if (m) m.textContent = t; }

  function prepCamera() {
    return new Promise(function (res) {
      if (st.stream) return res(true);
      var md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) { camFail(); return res(false); }
      openCam(md, st.facing).then(function (s) {
        if (!root) { s.getTracks().forEach(function (t) { t.stop(); }); return res(false); }
        st.stream = s; var v = $("pbVid"); v.classList.toggle("back", st.facing === "environment"); v.srcObject = s; var p = v.play(); if (p && p.catch) p.catch(function () {});
        res(true);
      }).catch(function () { camFail(); res(false); });
    });
  }
  function note(t, demo) { var n = $("pbNote"); if (!n) return; $("pbNoteT").textContent = t; $("pbDemo").style.display = demo ? "" : "none"; n.classList.add("on"); fit(); }
  function camFail() { msg("Camera unavailable"); note("Can't reach the camera. Allow camera access for this page, then press start again.", /pbdemo/.test(location.search)); }
  function releaseCamera() { if (st.stream) { st.stream.getTracks().forEach(function (t) { t.stop(); }); st.stream = null; } }

  PB.open = function () {
    if (root) return;
    root = build(); document.body.appendChild(root);
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("on"); }); });
    fitSoon(); window.addEventListener("resize", fitSoon); window.addEventListener("orientationchange", fitSoon);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", fitSoon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var lastTap = 0;
    root.querySelector(".pbv").addEventListener("click", function () { var n = Date.now(); if (n - lastTap < 380) { lastTap = 0; switchCamera(); } else lastTap = n; });
    $("pbGo").onclick = begin;
    $("pbDemo").onclick = function () { st.demo = true; $("pbNote").classList.remove("on"); begin(); };
    $("pbUp").onclick = function () { if (st.running) return; ac(); primeAudio(); $("pbFile").value = ""; $("pbFile").click(); };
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
    msg("Press start when you're ready"); if (!st.running && st.mode === "camera" && !st.demo) showSw("Double-tap to flip camera", 3200); fit();
  }

  function begin() {
    if (st.running) return;
    ac(); primeAudio(); // unlock audio inside the tap
    var tok = ++st.token;
    (st.demo ? Promise.resolve(true) : prepCamera()).then(function (ok) {
      if (!ok || tok !== st.token) return;
      st.mode = "camera"; $("pbImg").style.display = "none"; $("pbNote").classList.remove("on");
      setRunning(true); st.shots = []; resetShootUI(); msg(""); startAudio();
      run(tok);
    });
  }

  function getAudio() { // one <audio> element for the whole booth
    if (!st.audio) { st.audio = new Audio(PB.cfg.audio); st.audio.preload = "auto"; st.audio.loop = true; st.audio.volume = 1; }
    return st.audio;
  }

  function primeAudio() { // unlock playback inside the tap so the song can start later (needed on iPhone)
    try {
      var a = getAudio(); st.want = false;
      var p = a.play();
      if (p && p.then) p.then(function () { if (!st.want) { a.pause(); a.currentTime = 0; } }).catch(function () {});
    } catch (e) {}
  }

  function startAudio() { // song plays in the background from the countdown until the 8th photo
    try {
      var a = getAudio(); st.want = true; st.fade && clearInterval(st.fade);
      a.volume = 1; a.currentTime = 0;
      var pl = a.play(); if (pl && pl.catch) pl.catch(function () {});
    } catch (e) {}
  }

  function stopAudio(fade) { // fade the song out when the 8 photos are done
    var a = st.audio; st.want = false; if (!a) return;
    st.fade && clearInterval(st.fade);
    if (!fade) { try { a.pause(); a.currentTime = 0; } catch (e) {} return; }
    var v = 1; st.fade = setInterval(function () {
      v -= .1; if (v <= 0) { clearInterval(st.fade); try { a.pause(); a.currentTime = 0; a.volume = 1; } catch (e) {} } else { try { a.volume = v; } catch (e) {} }
    }, 90);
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
        if (!gal && !st.demo) { for (var w = 0; w < 40 && (st.switching || !$("pbVid").videoWidth); w++) { if (!(await sleep(75, tok))) return; } }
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

  /* ---------- vintage film look: warm faded colour, soft glow, grain, vignette, light leak ---------- */
  function vintage(c, x) {
    var W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data, i, p, q;
    // soft blurred copy (shrink + stretch) used for the highlight glow
    var sm = document.createElement("canvas"); sm.width = Math.max(1, W >> 3); sm.height = Math.max(1, H >> 3);
    sm.getContext("2d").drawImage(c, 0, 0, sm.width, sm.height);
    var bg = document.createElement("canvas"); bg.width = W; bg.height = H;
    var bx = bg.getContext("2d"); bx.imageSmoothingEnabled = true; bx.drawImage(sm, 0, 0, W, H);
    var bd = bx.getImageData(0, 0, W, H).data;
    var left = Math.random() < .5, leak = .6 + Math.random() * .4, hw = W / 2, hh = H / 2;
    for (p = 0, i = 0; i < d.length; i += 4, p++) {
      var px = p % W, py = (p / W) | 0;
      var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      var l = .299 * r + .587 * g + .114 * b;
      var bl = (.299 * bd[i] + .587 * bd[i + 1] + .114 * bd[i + 2]) / 255;
      var gl = bl > .68 ? (bl - .68) * .42 : 0;
      // a little more colour + exposure, then a gentle S-curve with lifted blacks (the "faded film" look)
      r = (l + (r - l) * 1.1) * 1.02; g = (l + (g - l) * 1.1) * 1.02; b = (l + (b - l) * 1.1) * 1.02;
      r = r < 0 ? 0 : r > 1 ? 1 : r; g = g < 0 ? 0 : g > 1 ? 1 : g; b = b < 0 ? 0 : b > 1 ? 1 : b;
      r = r * .62 + r * r * (3 - 2 * r) * .38; g = g * .62 + g * g * (3 - 2 * g) * .38; b = b * .62 + b * b * (3 - 2 * b) * .38;
      r = .07 + r * .88; g = .07 + g * .88; b = .07 + b * .88;
      // warm highlights, teal-green shadows
      var l2 = .299 * r + .587 * g + .114 * b; l2 = l2 < 0 ? 0 : l2 > 1 ? 1 : l2;
      var sh = (1 - l2) * (1 - l2), hl = l2 * l2;
      r += hl * .05 - sh * .02; g += hl * .022 + sh * .012; b += -hl * .06 + sh * .034;
      r *= 1.03; b *= .95;
      r += gl; g += gl * .8; b += gl * .58;
      // vignette
      var dx = (px - hw) / hw, dy = (py - hh) / hh, dd = Math.sqrt(dx * dx + dy * dy) / 1.414;
      var v = 1 - .3 * Math.pow(dd, 2.2);
      r = r * v + (1 - v) * .05; g = g * v + (1 - v) * .02; b = b * v;
      // film grain (strongest in the mid-tones)
      var n = (Math.random() - .5) * 2 * .055 * (1 - Math.abs(l2 - .5) * 1.2);
      r += n + (Math.random() - .5) * .024; g += n + (Math.random() - .5) * .024; b += n + (Math.random() - .5) * .024;
      // warm light leak along one edge
      var u = (left ? px / W : 1 - px / W) / .4; u = u < 1 ? 1 - u : 0; q = u * u * .26 * leak;
      r = r < 0 ? 0 : r > 1 ? 1 : r; g = g < 0 ? 0 : g > 1 ? 1 : g; b = b < 0 ? 0 : b > 1 ? 1 : b;
      r = 1 - (1 - r) * (1 - q); g = 1 - (1 - g) * (1 - q * .4); b = 1 - (1 - b) * (1 - q * .14);
      d[i] = r * 255; d[i + 1] = g * 255; d[i + 2] = b * 255;
    }
    x.putImageData(im, 0, 0);
  }

  /* ---------- flip between selfie / back camera (double-tap the preview, works while shooting too) ---------- */
  function showSw(t, ms) {
    var b = $("pbSw"); if (!b) return; b.textContent = t; b.classList.add("on");
    clearTimeout(st.swT); st.swT = setTimeout(function () { b.classList.remove("on"); }, ms || 1600);
  }
  function openCam(md, f) { return md.getUserMedia({ video: { facingMode: { ideal: f }, width: { ideal: 1280 }, height: { ideal: 1600 } }, audio: false }); }
  function switchCamera() {
    if (st.switching || st.demo || st.mode !== "camera" || !st.stream) return;
    var md = navigator.mediaDevices; if (!md || !md.getUserMedia) return;
    var old = st.stream, ot = old.getVideoTracks()[0], oldId = ot && ot.getSettings ? ot.getSettings().deviceId : null;
    var prev = st.facing, next = prev === "user" ? "environment" : "user";
    st.switching = true; old.getTracks().forEach(function (t) { t.stop(); }); st.stream = null;
    showSw("Switching camera…", 4000);
    openCam(md, next).then(function (s) { return { s: s, f: next }; })
      .catch(function () { return openCam(md, prev).then(function (s) { return { s: s, f: prev, failed: true }; }); })
      .then(function (r) {
        if (!root) { r.s.getTracks().forEach(function (t) { t.stop(); }); return; }
        var tr = r.s.getVideoTracks()[0], set = tr && tr.getSettings ? tr.getSettings() : {}, f = r.f;
        if (set.facingMode === "user" || set.facingMode === "environment") f = set.facingMode;
        else if (!r.failed && oldId && set.deviceId === oldId) f = prev;
        st.stream = r.s; st.facing = f;
        var v = $("pbVid"); v.srcObject = r.s; v.classList.toggle("back", f === "environment");
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        showSw(r.failed || f === prev ? "No other camera found" : f === "environment" ? "Back camera" : "Selfie camera");
      })
      .catch(function () { camFail(); })
      .then(function () { st.switching = false; });
  }

  /* ---------- film-strip border (sprocket holes) drawn on the inside edge of every photo ---------- */
  function rr(x, a, b, w, h, r) { x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function frame(c, x) {
    var W = c.width, H = c.height, side = Math.round(W * .083), tb = Math.round(W * .03), rad = Math.round(W * .01);
    x.save();
    // black film with a clear window for the picture
    x.beginPath(); x.rect(0, 0, W, H); rr(x, side, tb, W - side * 2, H - tb * 2, rad);
    x.fillStyle = "#0b0908"; x.fill("evenodd");
    // sprocket holes down both sides
    var hw = Math.round(side * .42), hh = Math.round(hw * 1.45), n = 11, pitch = (H - tb * 2) / n, hx = [Math.round((side - hw) / 2), W - Math.round((side - hw) / 2) - hw];
    x.fillStyle = "#f7f4ec";
    for (var k = 0; k < n; k++) {
      var hy = Math.round(tb + pitch * k + (pitch - hh) / 2);
      hx.forEach(function (px) { x.beginPath(); rr(x, px, hy, hw, hh, Math.round(hw * .28)); x.fill(); });
    }
    x.restore();
  }

  function capture(src) {
    var v = $("pbVid"), c = document.createElement("canvas"); c.width = PW; c.height = PH;
    var x = c.getContext("2d"), vw = src ? src.naturalWidth : v && v.videoWidth, vh = src ? src.naturalHeight : v && v.videoHeight;
    if (!vw || !vh) {
      var gd = x.createLinearGradient(0, 0, PW, PH); gd.addColorStop(0, "#d9a779"); gd.addColorStop(1, "#4a5c58"); x.fillStyle = gd; x.fillRect(0, 0, PW, PH);
      if (st.demo) { x.fillStyle = "#f2f2f2"; x.textAlign = "center"; x.font = '120px "Anton",Impact,sans-serif'; x.fillText(String(st.shots.length + 1), PW / 2, PH / 2 + 40); }
      frame(c, x); st.shots.push(c); return;
    }
    var tr = PW / PH, sr = vw / vh, sx, sy, sw, sh;
    if (sr > tr) { sh = vh; sw = vh * tr; sx = (vw - sw) / 2; sy = 0; } else { sw = vw; sh = vw / tr; sx = 0; sy = (vh - sh) / 2; }
    if (!src && st.facing === "user") { x.translate(PW, 0); x.scale(-1, 1); } // camera is mirrored like the preview; gallery photos are not
    x.drawImage(src || v, sx, sy, sw, sh, 0, 0, PW, PH);
    vintage(c, x);
    frame(c, x);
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
    x.save(); x.clip();
    for (k = 0; k < 2600; k++) { x.fillStyle = "rgba(110,95,75," + (.03 + Math.random() * .05) + ")"; x.fillRect(l + Math.random() * (r - l), t + Math.random() * (b - t), 1 + Math.random() * 1.5, 1 + Math.random() * 1.5); }
    x.restore();
    shots.forEach(function (s, i) {
      var y = t + pad + i * (PH + gap);
      if (s) x.drawImage(s, l + pad, y, PW, PH); else { x.fillStyle = "#222"; x.fillRect(l + pad, y, PW, PH); }
      x.strokeStyle = "rgba(0,0,0,.4)"; x.lineWidth = 2; x.strokeRect(l + pad + 1, y + 1, PW - 2, PH - 2);
      var gl = x.createLinearGradient(l + pad, y, l + pad + PW, y + PH); gl.addColorStop(0, "rgba(255,255,255,.14)"); gl.addColorStop(.45, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,.06)");
      x.fillStyle = gl; x.fillRect(l + pad, y, PW, PH);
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
    stopAudio(true);
    var a = strip(st.shots.slice(0, PER), 1, false), b = strip(st.shots.slice(PER, SHOTS), 3, true);
    st.strips = [a, b]; st.blobP = null;
    $("pbS1").hidden = true; $("pbS2").hidden = false; root.scrollTop = 0; fitSoon();
    var stage = $("pbStage"); stage.innerHTML = "";
    $("pbSub").textContent = "Printing your strips..."; $("pbAct").classList.remove("on"); $("pbLed").classList.add("on"); $("pbMach").classList.add("print");
    var defs = [{ c: a, fx: "-5.6em", fr: "-3.5deg", dl: .3 }, { c: b, fx: "2.7em", fr: "-2deg", dl: 2.0 }];
    defs.forEach(function (d, i) {
      var im = new Image(); im.alt = "photo strip " + (i + 1); im.draggable = false; im.src = d.c.toDataURL("image/png");
      im.className = "sp"; im.style.setProperty("--fx", d.fx); im.style.setProperty("--fy", "19.2em"); im.style.setProperty("--fr", d.fr);
      im.style.animationDelay = d.dl + "s"; stage.appendChild(im);
      setTimeout(function () { if (root) { im.classList.add("fall"); printSound(d.dl, 1.7); thud(d.dl + 2.9); } }, 30);
      im.onclick = function () { if (im.classList.contains("tap")) lightbox(im.src); };
    });
    var tok = st.token;
    setTimeout(function () {
      if (!root || tok !== st.token) return;
      $("pbLed").classList.remove("on"); $("pbMach").classList.remove("print"); $("pbSub").textContent = "Tap a strip to see it on its own.";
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
    $("pbS2").hidden = true; $("pbS1").hidden = false; root.scrollTop = 0; fitSoon();
    st.demo = false; st.mode = "camera"; st.imgs = []; $("pbImg").style.display = "none"; setRunning(false); resetShootUI(); prepCamera();
  }

  PB.stop = function () {
    window.removeEventListener("resize", fitSoon); window.removeEventListener("orientationchange", fitSoon);
    if (window.visualViewport) window.visualViewport.removeEventListener("resize", fitSoon);
    st.token++; st.running = false; releaseCamera();
    stopAudio(false);
    var lb = $("pbLb"); if (lb) lb.remove();
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null; st.shots = []; st.strips = []; st.blobP = null;
  };
})();
