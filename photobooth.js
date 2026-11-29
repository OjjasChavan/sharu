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
  var PB_LEAK = "data:image/jpeg;base64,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";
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
#pbScr .pbv::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:var(--leak) center/cover;mix-blend-mode:screen;opacity:.3}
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
    root.style.setProperty("--leak", "url(" + PB_LEAK + ")");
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

  /* ---------- vintage film look: warm faded colour, soft glow, grain, dust, light leak ---------- */
  var leakImg = new Image(); leakImg.src = PB_LEAK;
  function vintage(c, x) {
    var W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data, i, p;
    // soft blurred copy (shrink + stretch): used for dreamy softness and the highlight glow
    var sm = document.createElement("canvas"); sm.width = Math.max(1, W >> 3); sm.height = Math.max(1, H >> 3);
    sm.getContext("2d").drawImage(c, 0, 0, sm.width, sm.height);
    var bg = document.createElement("canvas"); bg.width = W; bg.height = H;
    var bx = bg.getContext("2d"); bx.imageSmoothingEnabled = true; bx.drawImage(sm, 0, 0, W, H);
    var bd = bx.getImageData(0, 0, W, H).data, hw = W / 2, hh = H / 2;
    for (p = 0, i = 0; i < d.length; i += 4, p++) {
      var px = p % W, py = (p / W) | 0;
      var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      var br = bd[i] / 255, bgc = bd[i + 1] / 255, bb = bd[i + 2] / 255;
      var l = .299 * r + .587 * g + .114 * b;
      var bl = (.299 * br + .587 * bgc + .114 * bb);
      var gl = bl > .62 ? (bl - .62) * .5 : 0;
      // filmy softness: blend in a little of the blurred copy
      r = r * .84 + br * .16; g = g * .84 + bgc * .16; b = b * .84 + bb * .16;
      // cross-processed colour + exposure, S-curve with lifted (faded) blacks
      r = (l + (r - l) * 1.02) * 1.03; g = (l + (g - l) * 1.02) * 1.03; b = (l + (b - l) * 1.02) * 1.03;
      r = r < 0 ? 0 : r > 1 ? 1 : r; g = g < 0 ? 0 : g > 1 ? 1 : g; b = b < 0 ? 0 : b > 1 ? 1 : b;
      r = r * .58 + r * r * (3 - 2 * r) * .42; g = g * .58 + g * g * (3 - 2 * g) * .42; b = b * .58 + b * b * (3 - 2 * b) * .42;
      r = .09 + r * .86; g = .09 + g * .86; b = .09 + b * .86;
      // warm golden highlights, green-teal shadows (classic faded film)
      var l2 = .299 * r + .587 * g + .114 * b; l2 = l2 < 0 ? 0 : l2 > 1 ? 1 : l2;
      var sh = (1 - l2) * (1 - l2), hl = l2 * l2;
      r += hl * .07 - sh * .03; g += hl * .03 + sh * .02; b += -hl * .08 + sh * .045;
      r *= 1.04; b *= .93;
      r += gl; g += gl * .78; b += gl * .55;
      // vignette
      var dx = (px - hw) / hw, dy = (py - hh) / hh, dd = Math.sqrt(dx * dx + dy * dy) / 1.414;
      var v = 1 - .38 * Math.pow(dd, 2.1);
      r = r * v + (1 - v) * .06; g = g * v + (1 - v) * .025; b = b * v;
      // heavy film grain (strongest in the mid-tones, a little colour noise)
      var n = (Math.random() - .5) * 2 * .08 * (1 - Math.abs(l2 - .5) * 1.1);
      r += n + (Math.random() - .5) * .03; g += n + (Math.random() - .5) * .03; b += n + (Math.random() - .5) * .03;
      d[i] = (r < 0 ? 0 : r > 1 ? 1 : r) * 255; d[i + 1] = (g < 0 ? 0 : g > 1 ? 1 : g) * 255; d[i + 2] = (b < 0 ? 0 : b > 1 ? 1 : b) * 255;
    }
    x.putImageData(im, 0, 0);
    // real film light-leak photo, laid over lightly (random turn/flip so no two shots match)
    if (leakImg.complete && leakImg.naturalWidth) {
      var k = (Math.random() * 4) | 0, lw = leakImg.naturalWidth, lh = leakImg.naturalHeight;
      var bw = k % 2 ? H : W, bh = k % 2 ? W : H, sc = Math.max(bw / lw, bh / lh);
      x.save(); x.globalCompositeOperation = "screen"; x.globalAlpha = .38;
      x.translate(W / 2, H / 2); x.rotate(k * Math.PI / 2); x.scale(Math.random() < .5 ? -1 : 1, 1);
      x.drawImage(leakImg, -lw * sc / 2, -lh * sc / 2, lw * sc, lh * sc); x.restore();
    }
    // dust specks and a faint scratch
    x.save(); var s;
    for (s = 0; s < 34; s++) { x.fillStyle = "rgba(255,248,230," + (.25 + Math.random() * .45) + ")"; var z = .6 + Math.random() * 1.6; x.fillRect(Math.random() * W, Math.random() * H, z, z * (Math.random() < .3 ? 3 : 1)); }
    x.fillStyle = "rgba(255,248,230,.10)"; x.fillRect(Math.random() * W, 0, 1, H);
    x.restore();
  }

  /* ---------- stickers: stars, sparkles and a little disco ball ---------- */
  var TONES = {
    silver: ["#ffffff", "#b9bfd0", "#f3f5fb", "#8f96ab"],
    pink: ["#fff8fb", "#e9b8cd", "#fff0f6", "#c78aa6"],
    ice: ["#ffffff", "#b7cde8", "#eef5ff", "#8aa3c4"]
  };
  function star(x, sx, sy, R, rot, tone) {
    var t = TONES[tone || "silver"], r2 = R * .42, k, a, rr;
    x.save(); x.translate(sx, sy); x.rotate(rot);
    x.beginPath(); for (k = 0; k < 10; k++) { a = -Math.PI / 2 + k * Math.PI / 5; rr = k % 2 ? r2 : R; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath();
    var gr = x.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, t[0]); gr.addColorStop(.45, t[1]); gr.addColorStop(.7, t[2]); gr.addColorStop(1, t[3]);
    x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = R * .22; x.shadowOffsetY = R * .08; x.fillStyle = gr; x.fill();
    x.shadowColor = "transparent"; x.lineWidth = Math.max(1.5, R * .08); x.strokeStyle = "rgba(255,255,255,.85)"; x.lineJoin = "round"; x.stroke();
    x.restore();
  }
  function sparkle(x, sx, sy, R, alpha) { // little 4-point twinkle
    x.save(); x.translate(sx, sy); x.globalAlpha = alpha || .9;
    x.beginPath(); x.moveTo(0, -R); x.quadraticCurveTo(R * .12, -R * .12, R, 0); x.quadraticCurveTo(R * .12, R * .12, 0, R); x.quadraticCurveTo(-R * .12, R * .12, -R, 0); x.quadraticCurveTo(-R * .12, -R * .12, 0, -R); x.closePath();
    x.shadowColor = "rgba(120,125,145,.55)"; x.shadowBlur = R * .3; x.fillStyle = "#fff"; x.fill(); x.restore();
  }
  function disco(x, cx, cy, R, rot) { // mirror-tile disco ball sticker
    var k, j, a;
    x.save(); x.translate(cx, cy); x.rotate(rot);
    x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = R * .3; x.shadowOffsetY = R * .1;
    x.beginPath(); x.arc(0, 0, R + R * .1, 0, Math.PI * 2); x.fillStyle = "#fff"; x.fill(); x.shadowColor = "transparent";
    x.save(); x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.clip();
    var g = x.createRadialGradient(-R * .35, -R * .4, R * .08, 0, 0, R); g.addColorStop(0, "#ffffff"); g.addColorStop(.45, "#b4bacb"); g.addColorStop(1, "#4f566b");
    x.fillStyle = g; x.fillRect(-R, -R, R * 2, R * 2);
    x.strokeStyle = "rgba(35,40,58,.42)"; x.lineWidth = Math.max(1, R * .025);
    for (k = -4; k <= 4; k++) { x.beginPath(); x.ellipse(0, 0, Math.abs(k) / 4.4 * R + .01, R, 0, 0, Math.PI * 2); x.stroke(); }
    for (j = -4; j <= 4; j++) { var y = j / 4.6 * R, hw = Math.sqrt(Math.max(0, R * R - y * y)); x.beginPath(); x.moveTo(-hw, y); x.quadraticCurveTo(0, y + j * R * .06, hw, y); x.stroke(); }
    var cols = ["255,255,255", "255,190,215", "190,225,255", "255,235,170", "210,200,255"];
    for (k = 0; k < 46; k++) { a = Math.random() * Math.PI * 2; var rd = Math.sqrt(Math.random()) * R * .92; x.fillStyle = "rgba(" + cols[k % 5] + "," + (.45 + Math.random() * .5) + ")"; var sz = R * (.06 + Math.random() * .08); x.fillRect(Math.cos(a) * rd - sz / 2, Math.sin(a) * rd - sz / 2, sz, sz); }
    var hg = x.createRadialGradient(-R * .4, -R * .45, 0, -R * .4, -R * .45, R * .5); hg.addColorStop(0, "rgba(255,255,255,.95)"); hg.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = hg; x.fillRect(-R, -R, R * 2, R * 2);
    x.restore();
    x.restore();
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
    x.fillStyle = "#f4f4f2";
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
    x.fillStyle = "#f4f4f2"; x.fill();
    x.save(); x.clip();
    for (k = 0; k < 2600; k++) { x.fillStyle = "rgba(95,95,100," + (.03 + Math.random() * .05) + ")"; x.fillRect(l + Math.random() * (r - l), t + Math.random() * (b - t), 1 + Math.random() * 1.5, 1 + Math.random() * 1.5); }
    x.restore();
    shots.forEach(function (s, i) {
      var y = t + pad + i * (PH + gap);
      if (s) x.drawImage(s, l + pad, y, PW, PH); else { x.fillStyle = "#222"; x.fillRect(l + pad, y, PW, PH); }
      x.strokeStyle = "rgba(0,0,0,.4)"; x.lineWidth = 2; x.strokeRect(l + pad + 1, y + 1, PW - 2, PH - 2);
      var gl = x.createLinearGradient(l + pad, y, l + pad + PW, y + PH); gl.addColorStop(0, "rgba(255,255,255,.14)"); gl.addColorStop(.45, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,.06)");
      x.fillStyle = gl; x.fillRect(l + pad, y, PW, PH);
    });
    // silver / pearl star stickers sitting on the edges between photos
    var set = starRight
      ? [[3, 1, 36, .35, "silver"], [1, 0, 27, -.4, "pink"], [2, 1, 20, .3, "ice"], [4, 0, 23, .5, "silver"], [0, 1, 17, -.2, "pink"]]
      : [[1, 0, 36, -.3, "silver"], [2, 1, 27, .4, "pink"], [3, 0, 20, .2, "ice"], [0, 1, 23, -.5, "silver"], [4, 1, 17, .3, "pink"]];
    set.forEach(function (s) { star(x, s[1] ? r - 6 : l + 6, t + pad + s[0] * (PH + gap) - gap / 2, s[2] * 1.3, s[3], s[4]); });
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
  function buildCombined(s) {
    var sw = s[0].width, sh = s[0].height, W = sw * 2 + 120, H = sh + 120, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"), k;
    // light grey backdrop with a soft glow in the middle
    var bgr = x.createRadialGradient(W / 2, H / 2, W * .1, W / 2, H / 2, Math.max(W, H) * .75); bgr.addColorStop(0, "#e9eaec"); bgr.addColorStop(1, "#c9ccd1");
    x.fillStyle = bgr; x.fillRect(0, 0, W, H);
    // film-leak glow in the corners (light)
    if (leakImg.complete && leakImg.naturalWidth) {
      x.save(); x.globalCompositeOperation = "screen"; x.globalAlpha = .22; x.translate(W / 2, H / 2); x.rotate(Math.PI / 2);
      var sc = Math.max(H / leakImg.naturalWidth, W / leakImg.naturalHeight); x.drawImage(leakImg, -leakImg.naturalWidth * sc / 2, -leakImg.naturalHeight * sc / 2, leakImg.naturalWidth * sc, leakImg.naturalHeight * sc); x.restore();
    }
    // grain on the backdrop
    var im = x.getImageData(0, 0, W, H), d = im.data;
    for (k = 0; k < d.length; k += 4) { var n = (Math.random() - .5) * 20; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
    x.putImageData(im, 0, 0);
    // the two strips, with a soft shadow so they sit on the page
    x.save(); x.shadowColor = "rgba(40,40,50,.32)"; x.shadowBlur = 26; x.shadowOffsetY = 10;
    x.drawImage(s[0], 30, 60); x.drawImage(s[1], 90 + sw, 60); x.restore();
    // extra stickers scattered around
    [[.05, .035, 34, -.3, "silver"], [.95, .045, 26, .4, "pink"], [.5, .02, 20, .2, "ice"], [.035, .5, 24, .5, "pink"], [.965, .56, 31, -.4, "silver"],
     [.06, .965, 28, .3, "ice"], [.94, .975, 36, -.2, "silver"], [.5, .985, 22, .4, "pink"], [.035, .27, 18, -.5, "silver"], [.97, .8, 19, .3, "ice"]].forEach(function (p) { star(x, W * p[0], H * p[1], p[2] * 1.55, p[3], p[4]); });
    [[.5, .15, 16], [.08, .12, 12], [.92, .3, 14], [.07, .7, 13], [.93, .68, 11], [.5, .6, 15], [.12, .86, 11], [.88, .9, 12]].forEach(function (p) { sparkle(x, W * p[0], H * p[1], p[2] * 1.7, .95); });
    // one small disco ball stuck over the gap between the strips
    disco(x, W / 2, H * .3, 72, -.25);
    return c;
  }
  function combined() {
    if (st.blobP) return st.blobP;
    var c = buildCombined(st.strips);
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
