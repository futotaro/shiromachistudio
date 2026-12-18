/* SHIROMACHI instant quote: reads STL / OBJ / 3MF in the browser (nothing is uploaded),
   measures volume, surface and size, estimates printed weight and price. No dependencies. */
(() => {
  'use strict';

  /* ---- prices: edit here ---- */
  /* price = material (g x perGram) + machine time (h x machinePerHour). Time = grams / gPerHour (extrusion)
     + layers x secPerLayer (travel, layer change). Defaults are starting guesses that land close to the old
     flat 2 baht/g on ordinary parts: replace them with your own filament cost, power and printer speed. */
  const PRICING = {
    minOrder: 100,                 // baht, applied to the whole order
    machinePerHour: 15,            // baht per printer-hour (power, wear, your time)
    materials: {
      PLA:  { perGram: 1.0, density: 1.24, gPerHour: 15 },   // perGram = filament cost + margin; density g/cm³
      PETG: { perGram: 1.2, density: 1.27, gPerHour: 12 }
    },
    layerMm: 0.2, secPerLayer: 4,
    wallMm: 1.2                    // solid shell thickness (walls + top/bottom), mm
  };

  const Q = {
    th: {
      title: 'ประเมินราคาจากไฟล์', lead: 'อัปไฟล์ STL, OBJ หรือ 3MF แล้วดูขนาด น้ำหนัก และราคาประเมินได้ทันที',
      privacy: 'ไฟล์ไม่ถูกส่งไปไหน คำนวณในเครื่องของคุณเท่านั้น',
      drop: 'ลากไฟล์มาวาง หรือกดเพื่อเลือกไฟล์', dropMore: 'เพิ่มไฟล์', material: 'วัสดุ', infill: 'ความแข็งแรง (ความหนาแน่นภายใน)',
      matPLA: 'PLA · งานทั่วไป งานโชว์', matPETG: 'PETG · ทนแรงและความร้อนกว่า',
      inf20: 'ปกติ 20%', inf50: 'แข็งแรง 50%', inf100: 'ตัน 100%',
      unit: 'หน่วยในไฟล์', qty: 'จำนวน', remove: 'ลบ', reading: 'กำลังอ่านไฟล์…',
      size: 'ขนาด', weight: 'น้ำหนักประมาณ', each: 'ต่อชิ้น',
      subtotal: 'รวมค่าพิมพ์', minNote: 'ขั้นต่ำต่อออเดอร์ {min} บาท', total: 'ราคาประเมิน',
      note: 'ราคาคิดจากค่าวัสดุ {rate} รวมกับเวลาเครื่อง {mh} บาท/ชั่วโมง ยังไม่รวมค่าจัดส่ง ราคาจริงยืนยันอีกครั้งหลังเราดูไฟล์ เช่น ถ้าต้องใช้ซัพพอร์ตเยอะหรือต้องแบ่งชิ้น',
      time: 'เวลาพิมพ์ประมาณ', timeAll: 'เวลาพิมพ์รวมประมาณ', hr: 'ชม.', min: 'นาที',
      order: 'สั่งพิมพ์ตามนี้', orderNote: 'กรอกชื่อกับช่องทางติดต่อในฟอร์ม แล้วส่งไฟล์มาในแชตได้เลย',
      tiny: 'ชิ้นนี้เล็กมาก ไฟล์อาจเป็นหน่วย cm หรือ inch ลองเปลี่ยนหน่วยของไฟล์นี้',
      eType: 'รับเฉพาะไฟล์ STL, OBJ และ 3MF', eRead: 'อ่านไฟล์ {name} ไม่ได้', eEmpty: 'ไม่พบชิ้นงานในไฟล์ {name}',
      baht: 'บาท', perGram: '{p} บาท/กรัม', summary: 'ราคาประเมินจากเว็บ'
    },
    en: {
      title: 'Instant quote from your file', lead: 'Add an STL, OBJ or 3MF file to see its size, weight and an estimated price right away.',
      privacy: 'Your file never leaves your device: everything is measured in your browser.',
      drop: 'Drop files here or click to choose', dropMore: 'Add files', material: 'Material', infill: 'Strength (infill)',
      matPLA: 'PLA · everyday and display pieces', matPETG: 'PETG · tougher, more heat resistant',
      inf20: 'Standard 20%', inf50: 'Strong 50%', inf100: 'Solid 100%',
      unit: 'File units', qty: 'Qty', remove: 'Remove', reading: 'Reading file…',
      size: 'Size', weight: 'Approx. weight', each: 'each',
      subtotal: 'Print cost', minNote: 'Minimum order {min} baht', total: 'Estimated price',
      note: 'Priced as material at {rate} plus machine time at {mh} baht/hour, shipping not included. We confirm the final price after checking your file, e.g. if it needs a lot of support or has to be split.',
      time: 'Approx. print time', timeAll: 'total print time approx.', hr: 'h', min: 'min',
      order: 'Order this', orderNote: 'Add your name and contact in the form, then send us the files in chat.',
      tiny: 'This part is very small. The file may be in cm or inches: try changing this file’s units.',
      eType: 'Only STL, OBJ and 3MF files', eRead: 'Could not read {name}', eEmpty: 'No model found in {name}',
      baht: 'baht', perGram: '{p} baht/g', summary: 'Web estimate'
    }
  };
  const $ = (s, r = document) => r.querySelector(s);
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'th');
  const q = (k, v = {}) => (Q[lang()][k] || Q.th[k] || k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
  const root = $('#quote'); if (!root) return;

  /* ================= geometry ================= */
  function acc() { return { vol: 0, area: 0, tris: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }; }
  function tri(a, ax, ay, az, bx, by, bz, cx, cy, cz) {
    a.vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    a.area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    a.tris++;
    for (const [x, y, z] of [[ax, ay, az], [bx, by, bz], [cx, cy, cz]]) {
      if (x < a.min[0]) a.min[0] = x; if (y < a.min[1]) a.min[1] = y; if (z < a.min[2]) a.min[2] = z;
      if (x > a.max[0]) a.max[0] = x; if (y > a.max[1]) a.max[1] = y; if (z > a.max[2]) a.max[2] = z;
    }
  }

  function readSTL(buf) {
    const a = acc(), dv = new DataView(buf);
    const n = buf.byteLength >= 84 ? dv.getUint32(80, true) : -1;
    const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 512)));
    if (n >= 0 && 84 + n * 50 === buf.byteLength) {
      for (let i = 0, o = 84; i < n; i++, o += 50) {
        const f = k => dv.getFloat32(o + 12 + k * 4, true);
        tri(a, f(0), f(1), f(2), f(3), f(4), f(5), f(6), f(7), f(8));
      }
    } else if (/^\s*solid/i.test(head)) {
      const txt = new TextDecoder().decode(buf), re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g, v = [];
      let m; while ((m = re.exec(txt))) { v.push(+m[1], +m[2], +m[3]); if (v.length === 9) { tri(a, ...v); v.length = 0; } }
    }
    return a;
  }

  function readOBJ(buf) {
    const a = acc(), v = [];
    for (const line of new TextDecoder().decode(buf).split(/\r?\n/)) {
      const p = line.trim().split(/\s+/);
      if (p[0] === 'v') v.push([+p[1], +p[2], +p[3]]);
      else if (p[0] === 'f') {
        const ix = p.slice(1).map(s => { const i = parseInt(s, 10); return i < 0 ? v.length + i : i - 1; }).filter(i => v[i]);
        for (let k = 1; k + 1 < ix.length; k++) tri(a, ...v[ix[0]], ...v[ix[k]], ...v[ix[k + 1]]);
      }
    }
    return a;
  }

  async function unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf), out = {};
    let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip');
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (!/\.model$/i.test(name)) continue;
      const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      const data = u8.subarray(start, start + size);
      out['/' + name.replace(/^\//, '')] = method === 0 ? data.slice().buffer
        : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    }
    return out;
  }

  const UNIT = { micron: 0.001, millimeter: 1, centimeter: 10, inch: 25.4, foot: 304.8, meter: 1000 };
  async function read3MF(buf) {
    const files = await unzip(buf), docs = {};
    for (const [path, b] of Object.entries(files)) docs[path] = new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml');
    const main = Object.keys(docs).find(k => /3dmodel\.model$/i.test(k)) || Object.keys(docs)[0];
    if (!main) return acc();
    const attr = (el, local) => { for (const at of el.attributes) if (at.localName === local) return at.value; return null; };
    const mat = s => { const m = (s || '1 0 0 0 1 0 0 0 1 0 0 0').trim().split(/\s+/).map(Number); return m.length === 12 ? m : [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; };
    const mul = (A, B) => [ // apply A then B (3MF row-vector convention)
      A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
      A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
      A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
      A[9] * B[0] + A[10] * B[3] + A[11] * B[6] + B[9], A[9] * B[1] + A[10] * B[4] + A[11] * B[7] + B[10], A[9] * B[2] + A[10] * B[5] + A[11] * B[8] + B[11]];
    const mainModel = docs[main].getElementsByTagNameNS('*', 'model')[0];
    const scale = UNIT[(mainModel && mainModel.getAttribute('unit')) || 'millimeter'] || 1;
    const a = acc();
    const find = (path, id) => [...docs[path].getElementsByTagNameNS('*', 'object')].find(o => o.getAttribute('id') === id);
    function draw(path, id, M, depth) {
      const obj = find(path, id); if (!obj || depth > 16) return;
      const mesh = obj.getElementsByTagNameNS('*', 'mesh')[0];
      if (mesh) {
        const vs = [...mesh.getElementsByTagNameNS('*', 'vertex')].map(v => {
          const x = +v.getAttribute('x'), y = +v.getAttribute('y'), z = +v.getAttribute('z');
          return [(x * M[0] + y * M[3] + z * M[6] + M[9]) * scale, (x * M[1] + y * M[4] + z * M[7] + M[10]) * scale, (x * M[2] + y * M[5] + z * M[8] + M[11]) * scale];
        });
        for (const t of mesh.getElementsByTagNameNS('*', 'triangle')) {
          const A = vs[+t.getAttribute('v1')], B = vs[+t.getAttribute('v2')], C = vs[+t.getAttribute('v3')];
          if (A && B && C) tri(a, ...A, ...B, ...C);
        }
      }
      for (const c of obj.getElementsByTagNameNS('*', 'component')) {
        const p = attr(c, 'path'); const target = p ? '/' + p.replace(/^\//, '') : path;
        if (docs[target]) draw(target, c.getAttribute('objectid'), mul(mat(c.getAttribute('transform')), M), depth + 1);
      }
    }
    const items = [...docs[main].getElementsByTagNameNS('*', 'item')];
    if (items.length) items.forEach(it => { const p = attr(it, 'path'); draw(p ? '/' + p.replace(/^\//, '') : main, it.getAttribute('objectid'), mat(it.getAttribute('transform')), 0); });
    else [...docs[main].getElementsByTagNameNS('*', 'object')].forEach(o => draw(main, o.getAttribute('id'), mat(), 0));
    return a;
  }

  /* ================= state + pricing ================= */
  const parts = [];      // { name, kind, raw: acc in file units, unit (mm per file unit), qty }
  const material = () => (root.querySelector('input[name=q-mat]:checked') || {}).value || 'PLA';
  const infill = () => +((root.querySelector('input[name=q-infill]:checked') || {}).value || 0.2);
  function measure(p) {
    const k = p.kind === '3mf' ? 1 : p.unit;                         // 3MF carries its own unit
    const vol = Math.abs(p.raw.vol) * k ** 3, area = p.raw.area * k ** 2;     // mm³, mm²
    const dims = [0, 1, 2].map(i => (p.raw.max[i] - p.raw.min[i]) * k);
    const shell = Math.min(vol, area * PRICING.wallMm);
    const m = PRICING.materials[material()];
    const grams = (shell + (vol - shell) * infill()) / 1000 * m.density;
    const hours = grams / m.gPerHour + dims[2] / PRICING.layerMm * PRICING.secPerLayer / 3600;
    return { vol, dims, grams, hours, price: grams * m.perGram + hours * PRICING.machinePerHour };
  }
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const hrs = h => h < 1 ? `${Math.max(5, Math.round(h * 60 / 5) * 5)} ${q('min')}` : `${h < 10 ? h.toFixed(1) : Math.round(h)} ${q('hr')}`;
  const dimTxt = d => d.map(x => x >= 100 ? x.toFixed(0) : x.toFixed(1)).join(' × ') + ' mm';
  function totals() {
    const rows = parts.map(p => ({ p, m: measure(p) }));
    const sub = rows.reduce((s, r) => s + r.m.price * r.p.qty, 0);
    const hours = rows.reduce((s, r) => s + r.m.hours * r.p.qty, 0);
    const total = Math.ceil(Math.max(sub, PRICING.minOrder));
    return { rows, sub, hours, total, min: sub < PRICING.minOrder };
  }

  function render() {
    root.querySelectorAll('[data-q]').forEach(el => { el.textContent = q(el.dataset.q); });
    $('#q-drop-title').textContent = parts.length ? q('dropMore') : q('drop');
    const list = $('#q-list'); list.innerHTML = '';
    const { rows, sub, hours, total, min } = totals();
    rows.forEach(({ p, m }, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<div class="q-name"></div>
        <div class="q-meta"><span>${q('size')} ${dimTxt(m.dims)}</span><span>${q('weight')} ${m.grams < 10 ? m.grams.toFixed(1) : fmt(m.grams)} g</span><span>${q('time')} ${hrs(m.hours)}</span><span>${fmt(m.price)} ${q('baht')} ${q('each')}</span></div>
        ${p.kind === '3mf' ? '' : `<label class="q-unit">${q('unit')} <select>${[[1, 'mm'], [10, 'cm'], [25.4, 'inch']].map(([v, n]) => `<option value="${v}"${v === p.unit ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}
        <label class="q-qty">${q('qty')} <input type="number" min="1" max="999" step="1" value="${p.qty}"></label>
        <button type="button" class="q-x" aria-label="${q('remove')} ${p.name.replace(/"/g, '&quot;')}">×</button>
        ${Math.max(...m.dims) < 5 ? `<p class="q-warn">${q('tiny')}</p>` : ''}`;
      $('.q-name', li).textContent = p.name;
      const us = $('select', li); if (us) us.addEventListener('change', e => { p.unit = +e.target.value; render(); });
      $('input', li).addEventListener('change', e => { p.qty = Math.max(1, Math.min(999, Math.round(+e.target.value || 1))); render(); });
      $('.q-x', li).addEventListener('click', () => { parts.splice(i, 1); render(); });
      list.appendChild(li);
    });
    const box = $('#q-total'); box.hidden = !parts.length;
    if (parts.length) {
      $('#q-sub').textContent = `${q('subtotal')} ${fmt(sub)} ${q('baht')} · ${q('timeAll')} ${hrs(hours)}`;
      $('#q-min').textContent = q('minNote', { min: PRICING.minOrder }); $('#q-min').hidden = !min;
      $('#q-sum').textContent = `${fmt(total)} ${q('baht')}`;
      $('#q-note').textContent = q('note', { rate: `${material()} ${q('perGram', { p: PRICING.materials[material()].perGram })}`, mh: PRICING.machinePerHour });
    }
  }

  function err(msg) { const e = $('#q-err'); e.textContent = msg || ''; e.hidden = !msg; }
  async function addFiles(files) {
    err('');
    for (const f of files) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!['stl', 'obj', '3mf'].includes(ext)) { err(q('eType')); continue; }
      $('#q-drop-title').textContent = q('reading');
      try {
        const buf = await f.arrayBuffer();
        const raw = ext === 'stl' ? readSTL(buf) : ext === 'obj' ? readOBJ(buf) : await read3MF(buf);
        if (!raw.tris) { err(q('eEmpty', { name: f.name })); continue; }
        parts.push({ name: f.name, kind: ext, raw, unit: 1, qty: 1 });
      } catch { err(q('eRead', { name: f.name })); }
    }
    render();
  }

  /* ================= wiring ================= */
  const input = $('#q-file'), drop = $('#q-drop');
  input.addEventListener('change', () => { addFiles([...input.files]); input.value = ''; });
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles([...e.dataTransfer.files]));
  root.addEventListener('change', e => { if (['q-mat', 'q-infill'].includes(e.target.name)) render(); });

  $('#q-order').addEventListener('click', () => {
    const { rows, total } = totals();
    const inf = root.querySelector('input[name=q-infill]:checked');
    const lines = rows.map(({ p, m }) => `${p.name} ×${p.qty} (${dimTxt(m.dims)}, ~${m.grams < 10 ? m.grams.toFixed(1) : fmt(m.grams)} g, ~${hrs(m.hours)})`);
    lines.push(`${material()} · ${inf ? inf.nextElementSibling.textContent : ''}`, `${q('summary')} ~${fmt(total)} ${q('baht')}`);
    try { sessionStorage.setItem('shiro-quote', lines.join(' ; ')); } catch { /* private mode: the order page just opens empty */ }
    location.href = 'order.html?kind=general&from=quote';
  });

  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
