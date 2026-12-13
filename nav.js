/* Gemeinsame Navigation, Konto-Anzeige, Favicon und Handy-Symbol für alle CRTG-Seiten */
(function(){
  var base=document.currentScript.src.replace(/[^/]*$/,"");
  var items=[
    ["","Start",'<path d="M2 7.5 8 2l6 5.5"/><path d="M3.5 6.5V14h9V6.5"/>'],
    ["stintplan/","Stintplaner",'<path d="M3 2v12"/><path d="M3 2.5 12.5 5 3 7.5"/>'],
    ["meine-stints/","Meine Stints",'<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l3 2"/>'],
    ["sprit/","Sprit-Rechner",'<path d="M8 2c2.2 2.8 4 5.3 4 7.4A4 4 0 0 1 4 9.4C4 7.3 5.8 4.8 8 2Z"/>'],
    ["streamer/","Streamer",'<rect x="2" y="4" width="8" height="8" rx="1.3"/><path d="M10 7 13.5 5 13.5 11 10 9Z"/>'],
    ["verknuepfungen/","Verknüpfungen",'<path d="M6.5 9.5 9.5 6.5"/><path d="M4.5 11.5 2.5 9.5a3 3 0 0 1 0-4.2l1-1a3 3 0 0 1 4.2 0l1 1"/><path d="M11.5 4.5 13.5 6.5a3 3 0 0 1 0 4.2l-1 1a3 3 0 0 1-4.2 0l-1-1"/>']
    // Nachbesprechung-Tab absichtlich noch nicht hier — Seite ist fertig, aber auf
    // User-Wunsch erst live schalten wenn ausdrücklich freigegeben:
    // ["nachbesprechung/","Nachbesprechung",'<rect x="3" y="2" width="10" height="12" rx="1.3"/><path d="M6 2h4v1.5H6z"/><path d="M5.5 7h5M5.5 9.5h5M5.5 12h3"/>']
  ];
  var admin=["admin/","Admin",'<path d="M8 2 13 4v4c0 3.3-2.1 5.6-5 6.5C5.1 13.6 3 11.3 3 8V4Z"/>'];
  var here=location.pathname.replace(/index\.html$/,"");
  if(here.slice(-1)!=="/")here+="/";
  var root=new URL(base).pathname;
  function tab(i){var on=here===root+i[0];
    return '<a href="'+base+i[0]+'"'+(on?' class="on" aria-current="page"':'')+'><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+i[2]+'</svg><span>'+i[1]+'</span></a>';}
  var noTicker=/\/(admin|sprit|streamer|nachbesprechung|datenschutz|nutzungsbedingungen)\/$/.test(here)||/\/login\.html$/.test(location.pathname);
  var navWrap=document.createElement("div");
  navWrap.className="navWrap";
  var nav=document.createElement("nav");
  nav.className="nav";nav.setAttribute("aria-label","Hauptnavigation");
  nav.innerHTML='<div class="navLeft"><a class="brand" href="'+base+'"><img src="'+base+'img/logo-wordmark.png" alt="Redline Racing Sim"></a><div class="tabs">'+items.map(tab).join("")+'</div></div>';
  var navRight=document.createElement("div");
  navRight.className="navRight";
  nav.appendChild(navRight);
  navWrap.appendChild(nav);
  if(!noTicker){
    var ticker=document.createElement("div");
    ticker.className="ticker";ticker.innerHTML='<div class="track" id="tickerTrack"></div>';
    navWrap.appendChild(ticker);
  }
  document.body.insertBefore(navWrap,document.body.firstChild);
  function renderTicker(slug){
    var t=(typeof TRACKS_DATA!=="undefined")&&TRACKS_DATA[slug||"imola"];
    if(!t)return;
    var items=t.corners.map(function(c,i){
      var n="T"+(i+1),label=c[2],extra=(label&&label!==n)?(" "+label.toUpperCase()):"";
      return "<span><b>"+n+"</b>"+extra+"</span>";
    }).join("");
    var el=document.getElementById("tickerTrack");
    if(el)el.innerHTML=items+items;
  }
  function tickerSlugFor(events){
    var now=new Date();
    var live=(events||[]).filter(function(e){return e.status!=="cancelled"});
    var ev=live.filter(function(e){return new Date(e.start_at)>=now}).sort(function(a,b){return new Date(a.start_at)-new Date(b.start_at)})[0]
      ||live[live.length-1];
    var slug=ev&&typeof TRACK_SLUG!=="undefined"&&TRACK_SLUG[ev.track];
    return slug&&TRACKS_DATA[slug]?slug:"imola";
  }
  (function ensureTicker(){
    if(noTicker)return;
    function withTracksData(cb){
      if(typeof TRACKS_DATA!=="undefined"){cb();return}
      if(!document.querySelector('script[src$="tracks-data.js"]')){
        var s=document.createElement("script");s.src=base+"tracks-data.js";
        s.onload=cb;document.head.appendChild(s);
        return;
      }
      var tries=0;(function wait(){
        if(typeof TRACKS_DATA!=="undefined")return cb();
        if(tries++<40)setTimeout(wait,50);
      })();
    }
    withTracksData(function(){
      fetch(base+"api/events",{credentials:"same-origin"}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []}).then(function(events){
        renderTicker(tickerSlugFor(events));
      });
    });
  })();
  var footer=document.createElement("footer");
  footer.innerHTML='<div class="footerRow"><div class="footerText"><div class="footerCredit">Created by TheBenniblueTV &amp; Legends Service</div><div class="footerLinks"><a href="'+base+'datenschutz/">Datenschutz</a><a href="'+base+'nutzungsbedingungen/">Nutzungsbedingungen</a></div></div><div class="footerSocial">'
    +'<a href="https://www.tiktok.com/@redlineracingsim" target="_blank" rel="noopener">TikTok</a>'
    +'</div></div>';
  document.body.appendChild(footer);
  var cookieAck;try{cookieAck=localStorage.getItem("crtg-cookie-ack")}catch(e){cookieAck="1"}
  if(!cookieAck){
    var cookieBar=document.createElement("div");
    cookieBar.className="cookieBar";
    cookieBar.innerHTML='<p>Diese Website nutzt nur ein technisch notwendiges Cookie für die Anmeldung (Session). Kein Tracking, keine Werbung.</p>'
      +'<button type="button" class="btn go">Verstanden</button>';
    cookieBar.querySelector("button").onclick=function(){
      try{localStorage.setItem("crtg-cookie-ack","1")}catch(e){}
      cookieBar.remove();
    };
    document.body.appendChild(cookieBar);
  }
  [["icon","image/png"],["apple-touch-icon",""]].forEach(function(r){
    var l=document.createElement("link");l.rel=r[0];l.href=base+"icon.png";if(r[1])l.type=r[1];document.head.appendChild(l);
  });
  (function(){var l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Roboto+Condensed:ital,wght@0,300;0,400;0,600;1,400&family=JetBrains+Mono:wght@400;600&display=swap";
    document.head.appendChild(l);})();
  // Zugriff nur für angemeldete Nutzer: login.html und die rechtlichen Pflichtseiten sind Ausnahmen
  var isLogin=/\/login\.html$/.test(location.pathname);
  var isLegal=/\/(datenschutz|nutzungsbedingungen)\/?$/.test(here);
  var isPwChange=/\/passwort-aendern\/?$/.test(here);
  if(isLogin||isLegal||isPwChange){document.documentElement.classList.add("ready");}
  fetch(base+"api/me",{credentials:"same-origin"}).then(function(r){
    if(r.status===401)return {anon:true};
    return r.ok?r.json():null;
  }).catch(function(){return null}).then(function(u){
    if(!u||u.anon){
      if(!isLogin&&!isLegal){location.href=base+"login.html";return;}
      var box=document.createElement("div");box.className="acct";
      box.innerHTML='<a class="login" href="'+base+'login.html">Anmelden</a>';
      navRight.appendChild(box);
      return;
    }
    // Admin-generiertes Temp-Passwort erzwingt einen Wechsel, bevor es irgendwo sonst weitergeht
    if(u.must_change_password&&!isPwChange&&!isLegal){location.href=base+"passwort-aendern/";return;}
    document.documentElement.classList.add("ready");
    var box=document.createElement("div");box.className="acct";
    if(u.role==="admin")nav.querySelector(".tabs").insertAdjacentHTML("beforeend",tab(admin));
    box.innerHTML=(u.avatar_url?'<img class="avatar" src="'+u.avatar_url+'" alt="">':'')+'<button type="button" class="login nr"></button><span class="who"></span><button type="button" class="out">Abmelden</button>';
    box.querySelector(".who").textContent=u.display_name;
    var nr=box.querySelector(".nr");
    function setNr(n){nr.textContent=n?"#"+n:"Fahrernummer setzen"}
    setNr(u.car_number);
    nr.onclick=function(){
      var v=prompt("Deine Fahrernummer (0–999):",u.car_number||"");
      if(v===null)return;
      fetch(base+"api/me",{method:"PATCH",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({car_number:v})})
        .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})})
        .then(function(res){if(!res.ok)return alert(res.d.error||"Fehler");u.car_number=res.d.car_number;setNr(u.car_number)});
    };
    box.querySelector(".out").onclick=function(){
      fetch(base+"api/auth/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"}).then(function(){location.href=base});
    };
    navRight.appendChild(box);
    var authErr=new URLSearchParams(location.search).get("error");
    if(authErr==="steam"){alert("Diese Steam-ID ist schon mit einem anderen Konto verknüpft.");history.replaceState(null,"",location.pathname);}
    if(authErr==="twitch"){alert("Twitch-Verknüpfung fehlgeschlagen — entweder abgebrochen oder der Account ist schon mit einem anderen Konto verknüpft.");history.replaceState(null,"",location.pathname);}
    if(authErr==="discord"){alert("Discord-Verknüpfung fehlgeschlagen — entweder abgebrochen oder der Account ist schon mit einem anderen Konto verknüpft.");history.replaceState(null,"",location.pathname);}
  });
})();
