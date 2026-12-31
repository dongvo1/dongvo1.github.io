'use strict';
{
  const view = document.getElementById('view'), nav = document.getElementById('nav');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const byId = id => WORK.find(w => w.id === id);
  const MAIL = 'dongvo2023@gmail.com';
  const contacts = `<a href="mailto:${MAIL}">${MAIL}</a><a href="https://linkedin.com/in/dongvo1">LinkedIn</a><a href="https://github.com/dongvo1">GitHub</a>`;

  nav.innerHTML = WORK.map(w => `<a href="#${w.id}">${w.nav}</a>`).join('') + '<a href="#about">About</a>';

  /* What a tile shows */
  const art = w => ({
    sim: '<canvas class="room"></canvas>',
    video: `<video src="media/${w.id}.mp4" poster="media/${w.id}.jpg" muted loop playsinline preload="none" tabindex="-1"></video>`,
    term: `<pre><b>$ insmod multiplier.ko</b>\nself-test passed\n\n<b>$ multtest stress</b>\n${[1, 2, 3, 4].map(n => `process ${n}   1000 correct`).join('\n')}\n0 wrong products\n<i>PASS</i></pre>`,
    cabin: CABIN,
  })[w.demo];

  const home = () => `
    <div class="home">
      <section class="me">
        <img src="media/dong.jpg" alt="Dong Vo" width="396" height="396">
        <div>
          <h1 tabindex="-1">Hi, I’m Dong.</h1>
          <p>I build software, from device firmware to web apps. I study computer engineering at Texas A&amp;M and graduate in December 2027.</p>
          <p class="contacts">${contacts}</p>
        </div>
      </section>
      <section class="tiles" aria-label="Projects and jobs">
        ${WORK.map(w => `<a class="tile" href="#${w.id}"><span class="art ${w.id}" aria-hidden="true">${art(w)}</span><span class="cap"><small>${w.group}</small><b>${w.id === 'transtar' ? 'TranStar' : w.nav}</b><span>${w.tile}</span></span></a>`).join('')}
      </section>
    </div>`;

  const demo = w => ({
    sim: SIM_HTML,
    video: `<div class="vid"><video src="media/${w.id}.mp4" poster="media/${w.id}.jpg" muted loop playsinline preload="auto" aria-label="Recording: ${w.caption}"></video><p class="bar"><span>${w.caption}</span><button class="play">Play</button></p></div>`,
    term: TERM_HTML,
    cabin: CABIN,
  })[w.demo];

  const page = w => {
    const i = WORK.indexOf(w), next = WORK[(i + 1) % WORK.length];
    const tabs = [['what', 'Overview'], ['how', 'How it works'], ...(w.notes.length ? [['why', 'Decisions and limits']] : [])];
    const panel = {
      what: `<ul>${w.about.map(a => `<li>${esc(a)}</li>`).join('')}</ul><p class="stack"><span>Built with</span> ${w.stack}</p>`,
      how: `<ol class="steps">${w.steps.map((s, n) => `<li><button aria-expanded="${!n}">${s[0]}</button><p>${esc(s[1])}</p></li>`).join('')}</ol>`,
      why: w.notes.map(n => `<h3>${n[0]}</h3><p>${esc(n[1])}</p>`).join(''),
    };
    return `
    <article class="page">
      <div class="head">
        <div>
          <p class="meta">${[w.role, w.when, w.team].filter(Boolean).map(esc).join('<i></i>')}</p>
          <h1 tabindex="-1">${w.title}</h1>
          <p class="lead">${esc(w.lead)}</p>
        </div>
        ${w.links.length || w.repo ? `<div class="out"><p class="acts-out">${w.links.map(l => `<a class="btn" href="${l[1]}">${l[0]}</a>`).join('')}${w.repo ? `<a class="btn ghost" href="https://github.com/${w.repo}">Code on GitHub</a>` : ''}</p>${w.repo ? `<p class="ask">Private repo. <a href="mailto:${MAIL}?subject=${encodeURIComponent(w.title + ' code')}">Ask me for a walkthrough</a></p>` : ''}</div>` : ''}
      </div>
      <div class="body">
        <div class="demo ${w.id}">${demo(w)}</div>
        <div class="info">
          <div class="tabs" role="tablist" aria-label="About ${w.title}">${tabs.map((t, n) => `<button role="tab" id="tab-${t[0]}" aria-controls="p-${t[0]}" aria-selected="${!n}" tabindex="${n ? -1 : 0}">${t[1]}</button>`).join('')}</div>
          ${tabs.map((t, n) => `<div role="tabpanel" id="p-${t[0]}" aria-labelledby="tab-${t[0]}"${n ? ' hidden' : ''}>${panel[t[0]]}</div>`).join('')}
          ${w.nums.length ? `<dl class="nums">${w.nums.map(n => `<div><dt>${n[1]}</dt><dd>${n[0]}</dd></div>`).join('')}</dl>` : ''}
        </div>
      </div>
      <p class="next"><a href="#home">All work</a><a href="#${next.id}">Next: ${next.title}</a></p>
    </article>`;
  };

  const about = () => `
    <article class="page about">
      <div class="head"><div><h1 tabindex="-1">About me</h1>
        <p class="lead">I like work that crosses the line between hardware and software.</p></div></div>
      <div class="body">
        <div>
          <p>My classes at Texas A&amp;M run from circuits and chip design to algorithms and machine learning, and my projects do the same. In one semester I can be reading radio signals on a microcontroller and building the web page that shows the result.</p>
          <h2>Education</h2>
          <p><b>Texas A&amp;M University</b><br>B.S. in Computer Engineering, minor in Mathematics<br>Expected December 2027</p>
          <h2>Contact</h2>
          <p class="contacts">${contacts}</p>
          <p>Dallas, Texas</p>
        </div>
        <div><h2>Skills, and where I used them</h2>
          <dl class="skills">${SKILLS.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}${s[2] ? `<span>${s[2].split(' ').map(i => `<a href="#${i}">${byId(i).nav}</a>`).join('')}</span>` : ''}</dd></div>`).join('')}</dl></div>
      </div>
    </article>`;

  /* Behaviour of a page once it is on screen */
  function wire(w) {
    const tabs = [...view.querySelectorAll('[role=tab]')];
    const pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => {
      t.onclick = () => pick(t);
      t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } };
    });
    view.querySelectorAll('.steps button').forEach(b => { b.onclick = () => view.querySelectorAll('.steps button').forEach(o => o.setAttribute('aria-expanded', o === b)); });
    const d = view.querySelector('.demo');
    if (w.demo === 'sim') mountSim(d);
    if (w.demo === 'term') mountTerm(d);
    if (w.demo === 'video') mountVideo(d);
  }
  function wireHome() {
    mountSim(view.querySelector('.art.nightingale'), true);
    view.querySelectorAll('.tile').forEach(t => {
      const v = t.querySelector('video'); if (!v || REDUCED) return;
      t.onpointerenter = t.onfocus = () => v.play().catch(() => {});
      t.onpointerleave = t.onblur = () => v.pause();
    });
  }

  let shown = null;
  function render(id) {
    const w = byId(id);
    view.innerHTML = w ? page(w) : id === 'about' ? about() : home();
    document.body.className = w || id === 'about' ? 'inner' : 'front';
    document.title = w ? `${w.title}, Dong Vo` : id === 'about' ? 'About, Dong Vo' : 'Dong Vo, software engineer';
    nav.querySelectorAll('a').forEach(a => { if (a.hash === '#' + id) { a.setAttribute('aria-current', 'page'); nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: shown ? 'smooth' : 'auto' }); } else a.removeAttribute('aria-current'); });
    scrollTo({ top: 0, behavior: 'instant' });
    if (w) wire(w); else if (id !== 'about') wireHome();
  }
  const current = () => { const h = location.hash.slice(1); return byId(h) || h === 'about' ? h : 'home'; };
  function go() {
    const id = current(), was = shown; if (id === was) return;
    const focus = () => { if (was) view.querySelector('h1').focus({ preventScroll: true }); };
    const pic = i => view.querySelector(`.tile .art.${i}, .demo.${i}`);
    if (!was || REDUCED || !document.startViewTransition) { render(id); shown = id; focus(); return; }
    // The tile's picture grows into the demo, and shrinks back on the way home
    const a = pic(byId(id) && was === 'home' ? id : was); if (a && (was === 'home' || id === 'home')) a.style.viewTransitionName = 'demo';
    document.startViewTransition(() => {
      render(id); shown = id; focus();
      const b = pic(id === 'home' ? was : id); if (b && (was === 'home' || id === 'home')) { b.style.viewTransitionName = 'demo'; setTimeout(() => { b.style.viewTransitionName = ''; }, 700); }
    });
  }
  addEventListener('hashchange', go);
  go();
}
