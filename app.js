(() => {
const CODE = '5121', DRAFT = 'pf-draft';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = v => { v = String(v || '').trim(); if (!v) return ''; if (/^https?:\/\//i.test(v)) return v; return /^[\w-]+(\.[\w-]+)+/.test(v) ? 'https://' + v : ''; };
const img = v => /^(data:image\/|https:\/\/|[\w-]+\.(jpe?g|png|webp)$)/i.test(v || '') ? v : '';
const list = v => String(v || '').split(/[,،]/).map(s => s.trim()).filter(Boolean);
const digits = v => String(v || '').replace(/\D/g, '');
const tg = v => String(v || '').replace(/^.*t\.me\//, '').replace(/[^A-Za-z0-9_]/g, '');
const store = {
  get(k, s = localStorage) { try { return s.getItem(k); } catch { return null; } },
  set(k, v, s = localStorage) { try { s.setItem(k, v); return true; } catch { return false; } },
  del(k, s = localStorage) { try { s.removeItem(k); } catch {} }
};
let published, D, filter = 'All', query = '', tab = 'Profile';

function toast(msg) {
  const t = $('#toast'), host = $('#admin').open ? $('#admin') : $('#modal').open ? $('#modal') : document.body;
  host.append(t); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 4000);
}

/* ---------- public page ---------- */
const tags = t => `<span class="tags">${list(t).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</span>`;

/* Icons: Font Awesome Free (CC BY 4.0), https://fontawesome.com/license/free */
const ICONS = {"phone":[512,512,"M160.2 25C152.3 6.1 131.7-3.9 112.1 1.4l-5.5 1.5c-64.6 17.6-119.8 80.2-103.7 156.4 37.1 175 174.8 312.7 349.8 349.8 76.3 16.2 138.8-39.1 156.4-103.7l1.5-5.5c5.4-19.7-4.7-40.3-23.5-48.1l-97.3-40.5c-16.5-6.9-35.6-2.1-47 11.8l-38.6 47.2C233.9 335.4 177.3 277 144.8 205.3L189 169.3c13.9-11.3 18.6-30.4 11.8-47L160.2 25z"],"whatsapp":[448,512,"M380.9 97.1c-41.9-42-97.7-65.1-157-65.1-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480 117.7 449.1c32.4 17.7 68.9 27 106.1 27l.1 0c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1s56.2 81.2 56.1 130.5c0 101.8-84.9 184.6-186.6 184.6zM325.1 300.5c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8s-14.3 18-17.6 21.8c-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7s-12.5-30.1-17.1-41.2c-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2s-9.7 1.4-14.8 6.9c-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4s4.6-24.1 3.2-26.4c-1.3-2.5-5-3.9-10.5-6.6z"],"telegram":[512,512,"M256 8a248 248 0 1 0 0 496 248 248 0 1 0 0-496zM371 176.7c-3.7 39.2-19.9 134.4-28.1 178.3-3.5 18.6-10.3 24.8-16.9 25.4-14.4 1.3-25.3-9.5-39.3-18.7-21.8-14.3-34.2-23.2-55.3-37.2-24.5-16.1-8.6-25 5.3-39.5 3.7-3.8 67.1-61.5 68.3-66.7 .2-.7 .3-3.1-1.2-4.4s-3.6-.8-5.1-.5c-2.2 .5-37.1 23.5-104.6 69.1-9.9 6.8-18.9 10.1-26.9 9.9-8.9-.2-25.9-5-38.6-9.1-15.5-5-27.9-7.7-26.8-16.3 .6-4.5 6.7-9 18.4-13.7 72.3-31.5 120.5-52.3 144.6-62.3 68.9-28.6 83.2-33.6 92.5-33.8 2.1 0 6.6 .5 9.6 2.9 2 1.7 3.2 4.1 3.5 6.7 .5 3.2 .6 6.5 .4 9.8z"],"email":[512,512,"M48 64c-26.5 0-48 21.5-48 48 0 15.1 7.1 29.3 19.2 38.4l208 156c17.1 12.8 40.5 12.8 57.6 0l208-156c12.1-9.1 19.2-23.3 19.2-38.4 0-26.5-21.5-48-48-48L48 64zM0 196L0 384c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-188-198.4 148.8c-34.1 25.6-81.1 25.6-115.2 0L0 196z"],"github":[512,512,"M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"],"linkedin":[448,512,"M100.3 448l-92.9 0 0-299.1 92.9 0 0 299.1zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 39.5 5.7 25.9 15.8 15.8s23.8-15.8 38-15.8 27.9 5.7 38 15.8 15.8 23.8 15.8 38c0 29.7-24.1 54.3-53.8 54.3zM447.9 448l-92.7 0 0-145.6c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7l0 148.1-92.8 0 0-299.1 89.1 0 0 40.8 1.3 0c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3l0 164.3-.1 0z"]};
function icons() {
  const items = [
    ['phone', 'Call', digits(D.phone) && `tel:+${digits(D.phone)}`],
    ['whatsapp', 'WhatsApp', digits(D.whatsapp) && `https://wa.me/${digits(D.whatsapp)}`],
    ['telegram', 'Telegram', tg(D.telegram) && `https://t.me/${tg(D.telegram)}`],
    ['email', 'Email', D.email && `mailto:${D.email}`],
    ['github', 'GitHub', url(D.github)],
    ['linkedin', 'LinkedIn', url(D.linkedin)]
  ];
  return `<div class="social">${items.filter(i => i[2]).map(([k, label, href]) => {
    const [w, h, d] = ICONS[k];
    return `<a href="${esc(href)}" aria-label="${label}" title="${label}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/></svg></a>`;
  }).join('')}</div>`;
}

function render() {
  document.documentElement.style.setProperty('--accent', /^#[0-9a-f]{6}$/i.test(D.accent) ? D.accent : '#3d7eff');
  document.title = `${D.name} — ${D.title}`;
  $('#brand').textContent = D.name;
  const has = { about: true, projects: D.projects.length, skills: D.skills.length, experience: D.experience.length || D.education.length, contact: true };
  $('#nav').innerHTML = ['projects','skills','experience','contact'].filter(k => has[k]).map(k => `<a href="#${k}">${k[0].toUpperCase() + k.slice(1)}</a>`).join('');
  const skillCount = D.skills.reduce((n, g) => n + list(g.items).length, 0);
  $('#app').innerHTML = `
  <div class="hero" id="home">
    <div>
      ${D.available ? '<span class="badge"><b>●</b> Available for work</span>' : ''}
      <h1>${esc(D.name)}</h1>
      <p class="role">${esc(D.title)}</p>
      <p class="lead" dir="auto">${esc(D.bio)}</p>
      <p class="muted">📍 ${esc(D.location)}</p>
      <div class="actions">
        <a class="btn primary" href="#contact">Hire me</a>
        <button id="pdfBtn">⬇ Download CV (PDF)</button>
      </div>
      ${icons()}
    </div>
    ${img(D.photo) ? `<div class="portrait"><img src="${esc(img(D.photo))}" alt="${esc(D.name)}"></div>` : ''}
  </div>
  <div class="stats">
    <div><strong data-n="${D.projects.length}">0</strong><span>Projects</span></div>
    <div><strong data-n="${skillCount}">0</strong><span>Skills</span></div>
    <div><strong data-n="${D.languages.length}">0</strong><span>Languages</span></div>
  </div>
  ${has.projects ? '<section id="projects"><h2>Projects</h2><div class="chips" id="chips"></div><div class="grid" id="cards"></div></section>' : ''}
  ${has.skills ? '<section id="skills" class="reveal"><h2>Skills</h2><div class="grid" id="skillGrid"></div></section>' : ''}
  ${has.experience ? `<section id="experience" class="reveal"><div class="grid">
    <div><h2>Experience</h2><div class="card">${D.experience.map(e => `<div class="item" dir="auto"><h3>${esc(e.role)}</h3><p class="muted">${esc([e.place, e.period].filter(Boolean).join(' · '))}</p><p>${esc(e.details)}</p></div>`).join('')}</div></div>
    <div><h2>Education</h2><div class="card">${D.education.map(e => `<div class="item" dir="auto"><h3>${esc(e.title)}</h3><p class="muted">${esc([e.place, e.period].filter(Boolean).join(' · '))}</p></div>`).join('')}</div></div>
    <div><h2>Languages</h2><div class="card">${D.languages.map(l => `<div class="item"><h3>${esc(l.name)}</h3><p class="muted">${esc(l.level)}</p></div>`).join('')}</div></div>
  </div></section>` : ''}
  <section id="contact" class="reveal"><h2>Contact</h2>${icons()}<div class="contact">
    <div class="card">
      ${D.phone ? `<p>Phone: <a href="tel:+${digits(D.phone)}" dir="ltr">${esc(D.phone)}</a></p>` : ''}
      ${D.whatsapp ? `<p>WhatsApp: <a target="_blank" rel="noopener" href="https://wa.me/${digits(D.whatsapp)}">${esc(D.whatsapp)}</a></p>` : ''}
      ${tg(D.telegram) ? `<p>Telegram: <a target="_blank" rel="noopener" href="https://t.me/${tg(D.telegram)}">@${tg(D.telegram)}</a></p>` : ''}
      ${D.email ? `<p>Email: <a href="mailto:${esc(D.email)}">${esc(D.email)}</a></p>` : ''}
      ${url(D.github) ? `<p>GitHub: <a target="_blank" rel="noopener" href="${esc(url(D.github))}">${esc(url(D.github).replace(/^https?:\/\//, ''))}</a></p>` : ''}
      ${url(D.linkedin) ? `<p><a target="_blank" rel="noopener" href="${esc(url(D.linkedin))}">LinkedIn</a></p>` : ''}
    </div>
    <div class="card">
      <textarea id="msg" rows="4" placeholder="Write your message…" aria-label="Message" dir="auto"></textarea>
      <div class="row">
        ${D.whatsapp ? '<button class="primary" data-send="wa">Send on WhatsApp</button>' : ''}
        ${tg(D.telegram) ? '<button data-send="tg">Telegram</button>' : ''}
        ${D.email ? '<button data-send="mail">Email</button>' : ''}
      </div>
    </div>
  </div></section>`;
  $('#foot').textContent = `© ${new Date().getFullYear()} ${D.name}`;
  renderProjects();
  observe();
}

function renderProjects() {
  const q = query.toLowerCase();
  const match = s => s.toLowerCase().includes(q);
  if ($('#cards')) {
    const count = {};
    D.projects.forEach(p => list(p.tech).forEach(t => count[t] = (count[t] || 0) + 1));
    const top = ['All', ...Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 7)];
    if (!top.includes(filter)) filter = 'All';
    $('#chips').innerHTML = top.map(t => `<button class="${t === filter ? 'on' : ''}" data-f="${esc(t)}">${esc(t)}</button>`).join('');
    const shown = D.projects.map((p, i) => [p, i]).filter(([p]) => (filter === 'All' || list(p.tech).includes(filter)) && match(`${p.title} ${p.description} ${p.tech}`));
    $('#cards').innerHTML = shown.map(([p, i]) => `<button class="project" data-p="${i}" dir="auto">
      ${img(p.image) ? `<img src="${esc(img(p.image))}" alt="">` : ''}
      <span class="kind">${p.team ? 'Team project' : 'Personal project'}</span>
      <h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${tags(p.tech)}</button>`).join('') || '<p class="muted">No matching projects.</p>';
  }
  if ($('#skillGrid')) $('#skillGrid').innerHTML = D.skills.filter(g => match(`${g.group} ${g.items}`)).map(g => `<div class="card"><h3>${esc(g.group)}</h3>${tags(g.items)}</div>`).join('') || '<p class="muted">No matching skills.</p>';
}

function openProject(i) {
  const p = D.projects[i], m = $('#modal');
  m.innerHTML = `<div class="head"><span class="kind">${p.team ? 'Team project' : 'Personal project'}</span><button data-close aria-label="Close">✕</button></div>
  <div dir="auto">${img(p.image) ? `<img src="${esc(img(p.image))}" alt="">` : ''}<h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><p class="row">${tags(p.tech)}</p>
  ${url(p.link) ? `<p class="row"><a class="btn primary" target="_blank" rel="noopener" href="${esc(url(p.link))}">View project</a></p>` : ''}</div>`;
  m.showModal();
}

function observe() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .05 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  document.querySelectorAll('[data-n]').forEach(el => {
    const n = +el.dataset.n; let i = 0;
    const step = () => { el.textContent = i; if (i++ < n) setTimeout(step, 500 / n); }; step();
  });
}

/* ---------- PDF ---------- */
function makePDF() {
  if (!window.jspdf) return toast('PDF library did not load. Refresh the page.');
  const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  const L = 16, R = 194, W = R - L; let y = 20, arabic = false;
  const clean = s => { s = String(s || ''); if (/[؀-ۿ]/.test(s)) arabic = true; return s.replace(/[؀-ۿ]+/g, '').trim(); };
  const need = h => { if (y + h > 282) { doc.addPage(); y = 18; } };
  const text = (s, size = 10, o = {}) => {
    s = clean(s); if (!s) return;
    doc.setFont('helvetica', o.bold ? 'bold' : 'normal').setFontSize(size).setTextColor(o.color || '#222222');
    for (const line of doc.splitTextToSize(s, o.width || W)) { need(size * .48); doc.text(line, L, y); y += size * .48; }
  };
  const head = s => { y += 4; need(22); text(s.toUpperCase(), 12, { bold: true, color: D.accent }); doc.setDrawColor('#cccccc').line(L, y - 3, R, y - 3); y += 2; };
  const photo = img(D.photo);
  if (photo.startsWith('data:')) { try {
    const p = doc.getImageProperties(photo), w = 34, h = Math.min(42, w * p.height / p.width);
    doc.addImage(photo, p.fileType, R - w, 12, w, h);
  } catch {} }
  text(D.name, 22, { bold: true, width: 135 }); y += 1;
  text(D.title, 13, { color: D.accent, width: 135 }); y += 1;
  [D.location, D.phone && 'Phone: ' + D.phone, D.email && 'Email: ' + D.email,
   tg(D.telegram) && 'Telegram: @' + tg(D.telegram), url(D.github) && 'GitHub: ' + url(D.github), url(D.linkedin) && 'LinkedIn: ' + url(D.linkedin)]
   .filter(Boolean).forEach(s => text(s, 9.5, { width: 135 }));
  y = Math.max(y, 56);
  if (D.bio) { head('Profile'); text(D.bio); }
  if (D.skills.length) { head('Skills'); D.skills.forEach(g => text(`${g.group}: ${g.items}`)); }
  if (D.experience.length) { head('Experience'); D.experience.forEach(e => { need(16); text(e.role, 11, { bold: true }); text([e.place, e.period].filter(Boolean).join(' | '), 9, { color: '#666666' }); text(e.details); y += 2; }); }
  if (D.projects.length) { head('Projects'); D.projects.forEach(p => { need(24); text(p.title + (p.team ? '  (Team)' : ''), 11, { bold: true }); text(p.description); text('Technologies: ' + p.tech, 9, { color: '#555555' }); if (url(p.link)) text(url(p.link), 9, { color: D.accent }); y += 3; }); }
  if (D.education.length) { head('Education'); D.education.forEach(e => text([e.title, e.place, e.period].filter(Boolean).join(' | '))); }
  if (D.languages.length) { head('Languages'); text(D.languages.map(l => l.level ? `${l.name} (${l.level})` : l.name).join(', ')); }
  doc.save(`${(clean(D.name) || 'Portfolio').replace(/\s+/g, '_')}_CV.pdf`);
  if (arabic) toast('Arabic text is left out of the PDF. Write PDF content in English.');
}

/* ---------- settings (opened with the code) ---------- */
const FIELDS = {
  Profile: [['name','الاسم (إنكليزي)'],['title','المسمى الوظيفي'],['bio','نبذة','area'],['location','الموقع'],['photo','الصورة الشخصية','image'],['available','متاح للعمل','check'],['accent','لون الموقع','color'],['defaultTheme','الوضع الافتراضي','theme']],
  Contact: [['phone','رقم الهاتف (مع رمز البلد)'],['whatsapp','رقم واتساب'],['telegram','معرّف تيليجرام'],['email','البريد الإلكتروني'],['github','رابط GitHub'],['linkedin','رابط LinkedIn']]
};
const LISTS = {
  projects: ['المشاريع', [['title','اسم المشروع'],['description','الوصف','area'],['tech','التقنيات (افصل بفاصلة)'],['link','رابط المشروع'],['image','صورة المشروع','image'],['team','مشروع ضمن فريق','check']]],
  skills: ['المهارات', [['group','اسم المجموعة'],['items','المهارات (افصل بفاصلة)']]],
  experience: ['الخبرات', [['role','المسمى'],['place','الجهة'],['period','الفترة'],['details','التفاصيل','area']]],
  education: ['الدراسة والدورات', [['title','الشهادة أو الدورة'],['place','الجهة'],['period','الفترة']]],
  languages: ['اللغات', [['name','اللغة'],['level','المستوى']]]
};
const TABS = { Profile: 'الملف الشخصي', Contact: 'التواصل', ...Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v[0]])), Publish: 'النشر' };

function field([key, label, type], obj, path) {
  const a = `data-k="${path}${key}"`, v = obj[key];
  if (type === 'check') return `<label class="check"><input type="checkbox" ${a} ${v ? 'checked' : ''}>${label}</label>`;
  if (type === 'image') return `<label>${label}<input type="file" accept="image/*" ${a}></label>${img(v) ? `<div class="row"><img src="${esc(img(v))}" alt="" width="90"><button class="danger" data-noimg="${path}${key}">حذف الصورة</button></div>` : ''}`;
  if (type === 'area') return `<label>${label}<textarea rows="4" dir="auto" ${a}>${esc(v)}</textarea></label>`;
  if (type === 'theme') return `<label>${label}<select ${a}><option value="dark" ${v !== 'light' ? 'selected' : ''}>داكن</option><option value="light" ${v === 'light' ? 'selected' : ''}>فاتح</option></select></label>`;
  return `<label>${label}<input type="${type || 'text'}" dir="auto" value="${esc(v)}" ${a}></label>`;
}

function repoConfig() {
  let c = {}; try { c = JSON.parse(store.get('pf-repo')) || {}; } catch {}
  const host = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
  const seg = location.pathname.split('/')[1];
  return { owner: c.owner || host || 'AliAHamza', repo: c.repo || (host ? (seg && !seg.includes('.') ? seg : `${host}.github.io`) : 'portfolio'), branch: c.branch || 'main' };
}

function renderAdmin() {
  const a = $('#admin'), top = a.scrollTop;
  let body = '';
  if (FIELDS[tab]) body = FIELDS[tab].map(f => field(f, D, '')).join('');
  else if (LISTS[tab]) {
    const [, fields] = LISTS[tab];
    body = `<div class="row"><button class="primary" data-add>＋ إضافة</button></div>` + D[tab].map((o, i) => `<details class="entry" ${o._open ? 'open' : ''} data-i="${i}">
      <summary dir="auto">${esc(o[fields[0][0]] || 'عنصر جديد')}</summary>${fields.map(f => field(f, o, `${tab}.${i}.`)).join('')}
      <div class="row"><button data-move="-1" data-i="${i}">↑ للأعلى</button><button data-move="1" data-i="${i}">↓ للأسفل</button><button class="danger" data-del="${i}">حذف</button></div></details>`).join('');
  } else {
    const c = repoConfig(), token = store.get('pf-token') || store.get('pf-token', sessionStorage) || '';
    body = `<p class="muted">النشر يكتب ملف data.js في مستودعك على GitHub، فيرى الزوار التعديلات بعد دقيقة أو دقيقتين.</p>
    <label>اسم المستخدم<input id="gOwner" dir="ltr" value="${esc(c.owner)}"></label>
    <label>اسم المستودع<input id="gRepo" dir="ltr" value="${esc(c.repo)}"></label>
    <label>الفرع<input id="gBranch" dir="ltr" value="${esc(c.branch)}"></label>
    <label>GitHub Token<input id="gToken" type="password" dir="ltr" autocomplete="off" value="${esc(token)}"></label>
    <label class="check"><input type="checkbox" id="gKeep" ${store.get('pf-token') ? 'checked' : ''}>تذكّر المفتاح على هذا الجهاز (جهازك الشخصي فقط)</label>
    <div class="row"><button class="primary" id="publish">🚀 نشر التعديلات</button></div>
    <label>نسخة احتياطية</label><div class="row"><button id="export">تنزيل data.js</button><label class="btn">استيراد<input type="file" id="import" accept=".js,.json" hidden></label></div>`;
  }
  a.innerHTML = `<div dir="rtl"><div class="head"><h2 style="margin:0">⚙ الإعدادات</h2><button data-close>إغلاق</button></div>
    <div class="chips">${Object.entries(TABS).map(([k, v]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${v}</button>`).join('')}</div>${body}</div>`;
  a.scrollTop = top;
}

function openAdmin() { renderAdmin(); if (!$('#admin').open) $('#admin').showModal(); }

const serialize = () => 'window.PORTFOLIO_DATA = ' + JSON.stringify(D, (k, v) => k === '_open' ? undefined : v, 1) + ';\n';

function changed() {
  const ok = store.set(DRAFT, serialize());
  if (!ok) toast('مساحة المتصفح ممتلئة: انشر الآن قبل إغلاق الصفحة');
  $('#draftBar').hidden = false; render();
}

function setPath(path, value) {
  const k = path.split('.'), last = k.pop();
  k.reduce((o, p) => o[p], D)[last] = value;
}

function shrink(file, max) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), i = new Image();
    i.onload = () => {
      const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
      c.width = i.width * s; c.height = i.height * s;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .82));
    };
    i.onerror = rej; i.src = u;
  });
}

function parseData(src) {
  const o = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
  if (typeof o.name !== 'string') throw new Error('bad file');
  for (const k of Object.keys(LISTS)) if (!Array.isArray(o[k])) o[k] = [];
  return o;
}

async function publish() {
  const btn = $('#publish');
  const c = { owner: $('#gOwner').value.trim(), repo: $('#gRepo').value.trim(), branch: $('#gBranch').value.trim() || 'main' };
  const token = $('#gToken').value.trim();
  if (!token || !c.owner || !c.repo) return toast('املأ اسم المستخدم والمستودع والمفتاح');
  store.set('pf-repo', JSON.stringify(c));
  store.set('pf-token', token, sessionStorage);
  $('#gKeep').checked ? store.set('pf-token', token) : store.del('pf-token');
  btn.disabled = true; btn.textContent = 'جارٍ النشر…';
  const api = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/data.js`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  try {
    const cur = await fetch(`${api}?ref=${encodeURIComponent(c.branch)}`, { headers, cache: 'no-store' });
    if (!cur.ok) throw cur.status;
    const { sha } = await cur.json();
    const content = serialize(), bytes = new TextEncoder().encode(content);
    let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const res = await fetch(api, { method: 'PUT', headers, body: JSON.stringify({ message: 'Update portfolio', content: btoa(bin), sha, branch: c.branch }) });
    if (!res.ok) throw res.status;
    published = content; store.del(DRAFT); $('#draftBar').hidden = true;
    toast('تم النشر ✅ سيظهر للزوار خلال دقيقة أو دقيقتين');
  } catch (s) {
    toast({ 401: 'المفتاح غير صحيح أو منتهي', 403: 'المفتاح لا يملك صلاحية الكتابة (Contents)', 404: 'المستودع أو الملف data.js غير موجود، أو المفتاح لا يصل إليه', 409: 'تغيّر الملف أثناء النشر، أعد المحاولة' }[s] || 'تعذّر النشر، تحقق من الاتصال');
  } finally { btn.disabled = false; btn.textContent = '🚀 نشر التعديلات'; }
}

/* ---------- events ---------- */
function setTheme(t) { document.documentElement.dataset.theme = t; }

document.addEventListener('click', async e => {
  const el = e.target.closest('button, a'); if (!el) return;
  const d = el.dataset;
  if (el.closest('#nav')) { $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
  if (el.id === 'themeBtn') { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t); store.set('pf-theme', t); }
  else if (el.id === 'menuBtn') el.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
  else if (el.id === 'pdfBtn') makePDF();
  else if ('f' in d) { filter = d.f; renderProjects(); }
  else if ('p' in d) openProject(+d.p);
  else if ('close' in d) el.closest('dialog').close();
  else if (d.send) {
    const m = $('#msg').value.trim();
    if (d.send === 'wa') window.open(`https://wa.me/${digits(D.whatsapp)}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
    if (d.send === 'tg') window.open(`https://t.me/${tg(D.telegram)}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
    if (d.send === 'mail') location.href = `mailto:${D.email}?subject=Portfolio%20contact&body=${encodeURIComponent(m)}`;
  }
  else if (el.id === 'openAdmin') openAdmin();
  else if (el.id === 'discard') { if (confirm('حذف كل التعديلات غير المنشورة؟')) { store.del(DRAFT); D = parseData(published); $('#draftBar').hidden = true; render(); } }
  else if (d.tab) { tab = d.tab; renderAdmin(); $('#admin').scrollTop = 0; }
  else if ('add' in d) { const o = { _open: true }; LISTS[tab][1].forEach(([k, , t]) => o[k] = t === 'check' ? false : ''); D[tab].unshift(o); changed(); renderAdmin(); }
  else if ('del' in d) { if (confirm('حذف هذا العنصر؟')) { D[tab].splice(+d.del, 1); changed(); renderAdmin(); } }
  else if (d.move) { const i = +d.i, j = i + +d.move, a = D[tab]; if (j >= 0 && j < a.length) { [a[i], a[j]] = [a[j], a[i]]; changed(); renderAdmin(); } }
  else if (d.noimg) { setPath(d.noimg, ''); changed(); renderAdmin(); }
  else if (el.id === 'publish') publish();
  else if (el.id === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize()], { type: 'text/javascript' })); a.download = 'data.js'; a.click(); }
});

$('#search').addEventListener('input', e => {
  const v = e.target.value.trim();
  if (v === CODE) { e.target.value = ''; query = ''; renderProjects(); openAdmin(); return; }
  query = v; renderProjects();
});
$('#search').addEventListener('keydown', e => { if (e.key === 'Enter') ($('#projects') || $('#skills'))?.scrollIntoView(); });

$('#admin').addEventListener('input', e => {
  const k = e.target.dataset.k;
  if (!k || e.target.type === 'file') return;
  setPath(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  if (k === 'defaultTheme') setTheme(e.target.value);
  changed();
});
$('#admin').addEventListener('change', async e => {
  const f = e.target.files?.[0]; if (!f) return;
  try {
    if (e.target.id === 'import') { D = parseData(await f.text()); toast('تم الاستيراد'); }
    else setPath(e.target.dataset.k, await shrink(f, e.target.dataset.k === 'photo' ? 720 : 900));
    changed(); renderAdmin();
  } catch { toast('تعذّرت قراءة الملف'); }
});
$('#admin').addEventListener('toggle', e => { const i = e.target.dataset?.i; if (i !== undefined && D[tab]?.[i]) D[tab][i]._open = e.target.open; }, true);
$('#modal').addEventListener('click', e => { if (e.target === $('#modal')) e.target.close(); });

/* ---------- start ---------- */
const s = document.createElement('script');
s.src = 'data.js?v=' + Date.now();
s.onload = () => {
  published = JSON.stringify(window.PORTFOLIO_DATA);
  D = parseData(published);
  const draft = store.get(DRAFT);
  if (draft) { try { D = parseData(draft); $('#draftBar').hidden = false; } catch { store.del(DRAFT); } }
  setTheme(store.get('pf-theme') || D.defaultTheme || 'dark');
  render();
};
s.onerror = () => $('#app').textContent = 'Could not load data.js';
document.body.append(s);
})();
