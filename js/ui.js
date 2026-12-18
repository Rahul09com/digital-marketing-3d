// Shared data + page UI (navigation, reveal, calculator, budget list, channel cards)
export const FUNNEL = [
  { name: 'Awareness', kpi: 'Reach · Impressions', color: '#7c5cff' },
  { name: 'Interest', kpi: 'Engagement · CTR', color: '#4f8bff' },
  { name: 'Consideration', kpi: 'Leads · Cost per lead', color: '#18c3e6' },
  { name: 'Conversion', kpi: 'Sales · CPA · ROAS', color: '#22d39a' },
  { name: 'Loyalty', kpi: 'Repeat rate · LTV', color: '#ffc247' },
];
export const CHANNELS = ['SEO', 'Search Ads', 'Social Media', 'Content', 'Email', 'Video', 'Influencers', 'Affiliates', 'WhatsApp'].map(short => ({ short }));
export const PHASES = [
  { name: 'Research', days: 'Days 1–15' }, { name: 'Build', days: 'Days 16–30' }, { name: 'Launch', days: 'Days 31–60' },
  { name: 'Optimise', days: 'Days 61–75' }, { name: 'Scale', days: 'Days 76–90' },
];
export const BUDGET = [
  { name: 'Google Search Ads', note: 'High-intent buyers', pct: 30, color: '#22d39a' },
  { name: 'Meta Ads (Instagram + Facebook)', note: 'Awareness + retargeting', pct: 25, color: '#ff5c8a' },
  { name: 'Content & SEO', note: 'Blogs, landing pages, local SEO', pct: 15, color: '#7c5cff' },
  { name: 'Influencer collaborations', note: '4–6 micro-creators', pct: 10, color: '#ffc247' },
  { name: 'Video production', note: 'Reels & Shorts', pct: 5, color: '#ff8a3d' },
  { name: 'Email & WhatsApp', note: 'Tools + broadcast costs', pct: 5, color: '#18c3e6' },
  { name: 'Analytics & tools', note: 'Design, scheduling, SEO tools', pct: 5, color: '#4f8bff' },
  { name: 'Testing new ideas', note: 'New channels & creatives', pct: 5, color: '#b9c2e8' },
];

const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

export function initUI({ setProgress, highlightChannel }) {
  const sections = [...document.querySelectorAll('.stage')];
  const dots = document.getElementById('dots');
  dots.innerHTML = sections.map((s, i) => `<li title="${s.querySelector('h1,h2')?.textContent.replace(/\s+/g, ' ').trim() || ''}" data-i="${i}"></li>`).join('');
  dots.querySelectorAll('li').forEach(li => li.onclick = () => sections[+li.dataset.i].scrollIntoView({ behavior: 'smooth' }));
  const bar = document.querySelector('#progress span');
  const navLinks = [...document.querySelectorAll('#topnav a')];

  // scroll → float station index (0 at first section centre, 1 at second …)
  const onScroll = () => {
    const mid = scrollY + innerHeight / 2;
    const centres = sections.map(s => s.offsetTop + s.offsetHeight / 2);
    let p = 0;
    if (mid <= centres[0]) p = 0;
    else if (mid >= centres[centres.length - 1]) p = centres.length - 1;
    else for (let i = 0; i < centres.length - 1; i++) if (mid < centres[i + 1]) { p = i + (mid - centres[i]) / (centres[i + 1] - centres[i]); break; }
    setProgress(p);
    const max = document.documentElement.scrollHeight - innerHeight; bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    const cur = Math.round(p);
    dots.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === cur));
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sections[cur].id));
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  // reveal panels
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .12 });
  document.querySelectorAll('.panel').forEach(p => io.observe(p));

  // channel cards ↔ 3D ring
  const cards = [...document.querySelectorAll('#channelCards article')];
  cards.forEach(c => {
    const i = +c.dataset.ch;
    c.addEventListener('mouseenter', () => { highlightChannel(i); cards.forEach(x => x.classList.toggle('on', x === c)); });
    c.addEventListener('click', () => { highlightChannel(i); cards.forEach(x => x.classList.toggle('on', x === c)); });
    c.addEventListener('mouseleave', () => { highlightChannel(-1); c.classList.remove('on'); });
  });
  addEventListener('channel-3d', e => cards.forEach(x => x.classList.toggle('on', +x.dataset.ch === e.detail)));

  // budget list
  const total = 100000;
  const bl = document.getElementById('budgetList');
  bl.innerHTML = BUDGET.map((b, i) => `<li data-i="${i}"><i style="background:${b.color}"></i><span>${b.name}<small>${b.note}</small></span><b>${b.pct}% · ${inr(total * b.pct / 100)}</b></li>`).join('');
  bl.querySelectorAll('li').forEach(li => {
    li.addEventListener('mouseenter', () => dispatchEvent(new CustomEvent('budget-hover', { detail: +li.dataset.i })));
    li.addEventListener('mouseleave', () => dispatchEvent(new CustomEvent('budget-hover', { detail: -1 })));
  });

  // ROI calculator
  const $ = id => document.getElementById(id);
  const calc = () => {
    const budget = +$('cBudget').value || 0, cpc = Math.max(+$('cCpc').value || 0, .01), cr = (+$('cCr').value || 0) / 100, aov = +$('cAov').value || 0, margin = (+$('cMargin').value || 0) / 100;
    const clicks = budget / cpc, sales = clicks * cr, revenue = sales * aov, profit = revenue * margin - budget;
    const roas = budget ? revenue / budget : 0, roi = budget ? profit / budget * 100 : 0, cpa = sales ? budget / sales : 0;
    const breakEvenRoas = margin ? 1 / margin : 0;
    $('calcOut').innerHTML = [
      ['Clicks', Math.round(clicks).toLocaleString('en-IN')], ['Sales', Math.round(sales).toLocaleString('en-IN')], ['Revenue', inr(revenue)],
      ['CPA', inr(cpa)], ['ROAS', roas.toFixed(2) + '×', roas >= breakEvenRoas], ['Profit after ads', inr(profit), profit >= 0], ['ROI', roi.toFixed(0) + '%', roi >= 0], ['Break-even ROAS', breakEvenRoas.toFixed(2) + '×'],
    ].map(([k, v, ok]) => `<div class="${ok === undefined ? '' : ok ? 'good' : 'bad'}"><b>${v}</b><span>${k}</span></div>`).join('');
  };
  ['cBudget', 'cCpc', 'cCr', 'cAov', 'cMargin'].forEach(id => $(id).addEventListener('input', calc)); calc();
}
