{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const store = { set(v) { try { sessionStorage.setItem('ld-estimate', v) } catch { } }, get() { try { return sessionStorage.getItem('ld-estimate') } catch { return null } }, clear() { try { sessionStorage.removeItem('ld-estimate') } catch { } } };

  // Phone menu
  const menu = $('.menu'), nav = $('.top nav');
  const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu' };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false) });

  // Price calculator: prices are read from data-mo (monthly) and data-once (one time) in pricing.html
  const est = $('#est');
  if (est) {
    const usd = n => '$' + n.toLocaleString('en-US');
    const packs = [
      { need: ['s-starter', 'c-basic', 'o-list'], no: ['o-news'], name: 'Foundation', price: 695 },
      { need: ['s-standard', 'c-plus', 'o-list', 'o-news'], no: [], name: 'Growth', price: 1395 },
      { need: ['s-full', 'c-plus', 'o-list', 'o-news'], no: [], name: 'Partner', price: 2095 }];
    const calc = () => {
      const on = [...est.querySelectorAll('input:checked')].filter(i => i.dataset.name);
      const add = k => on.reduce((t, i) => t + Number(i.dataset[k] || 0), 0);
      const mo = add('mo'), once = add('once'), ids = on.map(i => i.id);
      $('#mo').textContent = usd(mo); $('#once').textContent = usd(once);
      const p = packs.find(p => p.need.every(i => ids.includes(i)) && !p.no.some(i => ids.includes(i)));
      $('#hint').hidden = !p;
      if (p) $('#hint').textContent = `The ${p.name} package covers these monthly services for ${usd(p.price)}, saving you ${usd(mo - p.price)} a month.`;
      return on.length ? `I'm interested in:\n${on.map(i => '- ' + i.dataset.name).join('\n')}\n\nEstimate from your website: ${usd(mo)} a month, ${usd(once)} one time.` + (p ? `\nThe ${p.name} package looks like a fit.` : '') : '';
    };
    est.addEventListener('change', calc);
    $('#send-est').addEventListener('click', () => { const t = calc(); t ? store.set(t) : store.clear() });
    calc();
  }
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => store.set(`I'm interested in the ${a.dataset.plan} package.`)));

  // Contact form. It has no server behind it: it writes the email for the visitor to send.
  // To receive messages directly, connect a form service (Formspree, Netlify Forms, etc.) here.
  const form = $('#ask');
  const fill = () => { const t = store.get(), m = $('#msg'); if (t && m) { m.value = t; store.clear(); m.dispatchEvent(new Event('input', { bubbles: true })) } };
  if (form) {
    fill();
    // A phone number is only required when the visitor asks for a call
    $('#how').addEventListener('change', () => { const call = $('#how-phone').checked; $('#phone').required = call; $('label[for=phone]').textContent = call ? 'Phone' : 'Phone (optional)' });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = i => $(i).value.trim(), want = $$('#ask [type=checkbox]:checked').map(i => i.value);
      const text = [`Name: ${v('#name')}`, v('#biz') ? `Business: ${v('#biz')}` : null, `Email: ${v('#email')}`, v('#phone') ? `Phone: ${v('#phone')}` : null, want.length ? `Help with: ${want.join(', ')}` : null, `Best way to reach me: ${$('#how input:checked').value}`, '', v('#msg')].filter(x => x !== null).join('\n');
      $('#out').value = text;
      $('#mail').href = `mailto:${form.dataset.to}?subject=${encodeURIComponent('Quote request from ' + (v('#biz') || v('#name')))}&body=${encodeURIComponent(text)}`;
      $('#ready').hidden = false; $('#copied').textContent = ''; $('#ready h3').focus();
    });
    $('#copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('#out').value); $('#copied').textContent = 'Copied.' }
      catch { $('#out').select(); $('#copied').textContent = 'Selected. Press Ctrl+C or Cmd+C to copy.' }
    });
  }
}
