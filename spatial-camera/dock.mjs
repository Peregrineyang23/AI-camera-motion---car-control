import{art as N,vehicle as O}from"./dock-icons.mjs?v=trailsB50cc88";const m=[["maps","Google Maps","https://www.google.com/maps/"],["youtube","YouTube","https://www.youtube.com/"],["tiktok","TikTok","https://www.tiktok.com/"],["discord","Discord","https://discord.com/app"],["spotify","Spotify","https://open.spotify.com/"],["gmail","Gmail","https://mail.google.com/"]],s=(n,i)=>window.pharosLanguage.code==="en"?n:i,w="pharos.lagoon.climate.v1",u=n=>n==="driver"?s("Driver","主驾"):s("Passenger","副驾"),c=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${n}"/></svg>`,T=c("m14.5 6-6 6 6 6"),B=c("m9.5 6 6 6-6 6"),D=c("M12 2v9 M6.7 5.1a9 9 0 1 0 10.6 0"),F=c("m6 6 12 12M18 6 6 18"),x=`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/>${[0,90,180,270].map(n=>`<path transform="rotate(${n} 12 12)" d="M10 9.1C9 4 11 1.4 14 1.4c2.7 0 4.1 1.5 3.3 3.2l-3 4.6Q12 7.6 10 9.1Z"/>`).join("")}</svg>`;function f([n,i,l],d){n==="maps"&&(i=s(i,"Google 地图"));const e=i+s(" · Open in browser"," · 在浏览器中打开");return`<a href="${l}" data-brand="${n}" target="_blank" rel="noopener noreferrer" title="${e}" aria-label="${e}"><span class="app-tile"><img src="${N[n]}" alt="" draggable="false"></span>${d?i:""}</a>`}const z=n=>n.toFixed(1)+"°",S=n=>Math.min(28,Math.max(16,Math.round(n*2)/2)),A=()=>`<button data-dismiss aria-label="${s("Close","关闭")}">${F}</button>`,b=(n,i)=>`<span class="app-tile utility u-${n}">${i}</span>`;export function createDock(n,i,l,d){let e={driver:21,passenger:22,sync:!1,auto:!0,ac:!0,power:!0,fan:3};try{const t=JSON.parse(localStorage.getItem(w));for(const a of Object.keys(e))typeof t?.[a]==typeof e[a]&&(typeof t[a]=="boolean"?e[a]=t[a]:Number.isFinite(t[a])&&(e[a]=a==="fan"?Math.min(8,Math.max(1,Math.round(t[a]))):S(t[a])));e.sync&&(e.passenger=e.driver)}catch{}const v=()=>s("Off","关闭"),$=t=>e.power?z(e[t]):v();function g(t,a){e.power=!0,e[t]=S(a),e.sync&&(e.driver=e.passenger=e[t])}function y(t,a){const o=$(t),r=u(t);return`<div class="dock-zone" data-zone="${t}">
     <button class="zone-step" data-step="-1" aria-label="${r+s(" · Cooler","降温")}">${T}</button>
     <button class="zone-temp" data-menu="${t}" aria-expanded="${a===t}" aria-label="${r+" · "+o}" title="${r+s(" climate","空调")}">${o}</button>
     <button class="zone-step" data-step="1" aria-label="${r+s(" · Warmer","升温")}">${B}</button>
   </div>`}function C(t,a){const o=`<button id="lake-apps" data-menu="apps" title="${l("apps")}" aria-label="${l("apps")}" aria-expanded="${t==="apps"}">${b("apps",i("apps"))}</button>`;return`<div class="lake-dock">
    <div class="dock-side">
     <button id="lake-car" data-app="drive" title="${l("car")}" aria-label="${l("car")}">${O}</button>
     <span class="dock-rule"></span>${y("driver",t)}
    </div>
    <nav class="lake-launchers" aria-label="${l("apps")}">
      ${m.slice(0,3).map(r=>f(r,!1)).join("")}${o}${m.slice(3).map(r=>f(r,!1)).join("")}
    </nav>
    <div class="dock-side">
      ${y("passenger",t)}<span class="dock-rule"></span>
      <button id="lake-time" data-menu="time" title="${l("time")}" aria-label="${l("time")}" aria-expanded="${t==="time"}">${i(a)}${i("up")}</button>
    </div>
   </div>`}function M(){const t=(a,o,r)=>`<button data-menu="${a}">${b(a,r)}${o}</button>`;return`<section class="lake-popup all-apps" aria-label="${l("apps")}">
     <div class="dock-heading"><strong>${l("apps")}</strong>${A()}</div>
     <div class="dock-grid">
       ${m.map(a=>f(a,!0)).join("")}
       ${t("driver",s("Climate","空调"),x)}
       ${t("time",s("Scene","场景"),i("dawn"))}
     </div>
     <div class="dock-grid car-shortcuts">${d.map(a=>`<button data-app="${a}">${b(a,i(a))}${l(a)}</button>`).join("")}</div>
   </section>`}function j(t){const a=u(t);return`<section class="lake-popup zone-panel" data-zone="${t}" aria-label="${a}">
    <div class="dock-heading">
      <strong>${s("Climate","空调")}</strong>
      <div class="zone-tabs">${["driver","passenger"].map(o=>`<button data-select="${o}" aria-pressed="${o===t}">${u(o)}</button>`).join("")}</div>
      ${A()}
    </div>
    <div class="temp-control">
     <button data-step="-1" aria-label="${s("Cooler","降温")}">${c("M5 12h14")}</button>
     <output class="temp-value" aria-live="polite"></output>
     <button data-step="1" aria-label="${s("Warmer","升温")}">${c("M5 12h14M12 5v14")}</button>
    </div>
    <input class="temperature-scale" type="range" min="16" max="28" step=".5" aria-label="${a+s(" temperature (°C)","温度（°C）")}" value="${e[t]}">
    <div class="fan-control">${x}<input type="range" min="1" max="8" step="1" class="fan-speed" aria-label="${s("Fan speed","风量")}" value="${e.fan}"><output></output></div>
    <div class="climate-switches">${[["power",D,s("Climate power","空调开关")],["auto",s("Auto","自动"),s("Automatic fan","自动风量")],["ac","A/C",s("Air conditioning","制冷")],["sync",s("Sync","同步"),s("Sync both zones","双区同步")]].map(([o,r,p])=>`<button data-toggle-air="${o}" aria-label="${p}" title="${p}">${r}</button>`).join("")}</div>
   </section>`}function k(){for(const o of n.querySelectorAll(".dock-zone")){const r=o.dataset.zone,p=o.querySelector(".zone-temp");p.textContent=$(r),p.setAttribute("aria-label",u(r)+" · "+$(r))}for(const o of n.querySelectorAll("[data-step]")){const r=e[o.closest("[data-zone]").dataset.zone];o.disabled=e.power&&(o.dataset.step==="1"?r>=28:r<=16)}const t=n.querySelector(".zone-panel");if(!t)return;const a=t.dataset.zone;t.querySelector(".temp-value").textContent=e.power?z(e[a])+"C":v(),t.querySelector(".temperature-scale").value=e[a],t.querySelector(".fan-speed").value=e.fan,t.querySelector(".fan-control output").textContent=e.power?e.auto?s("Auto","自动"):e.fan:"–";for(const o of t.querySelectorAll("[data-toggle-air]")){const r=o.dataset.toggleAir;o.setAttribute("aria-pressed",e[r]&&(e.power||r==="sync"))}}function h(){k();try{localStorage.setItem(w,JSON.stringify(e))}catch{}}function q(t){const a=t.closest("[data-zone]")?.dataset.zone;if(!a)return!1;if(t.hasAttribute("data-step"))g(a,e[a]+Number(t.dataset.step)*.5);else if(t.hasAttribute("data-toggle-air")){const o=t.dataset.toggleAir;o==="auto"||o==="ac"?(e[o]=!e.power||!e[o],e.power=!0):e[o]=!e[o],o==="sync"&&e.sync&&(e.driver=e.passenger=e[a])}else return!1;return h(),!0}return n.addEventListener("input",t=>{const a=t.target,o=a.closest(".zone-panel");if(o){if(a.matches(".temperature-scale"))g(o.dataset.zone,a.valueAsNumber);else if(a.matches(".fan-speed"))e.fan=a.valueAsNumber,e.auto=!1,e.power=!0;else return;h()}}),{bar:C,drawer:M,panel:j,sync:k,change:q}}
