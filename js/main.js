document.addEventListener('DOMContentLoaded', () => {
  const t = document.querySelector('.nav-toggle'), n = document.querySelector('.main-nav');
  if (t && n) t.addEventListener('click', () => { n.classList.toggle('open'); t.setAttribute('aria-expanded', n.classList.contains('open')); });

  initHomeNews();
  initFilters();
  initAnimalPage();
  initCalculator();
  initApplicationForm();
  initArticlePage();
});

// Вывод новостей на главной и странице новостей
function initHomeNews(){
  const el = document.getElementById('home-news');
  if (!el || !window.NEWS) return;
  el.innerHTML = window.NEWS.map(x => `
    <article class="card"><span class="badge">${x.tag}</span>
    <h3>${x.title}</h3><p>${x.excerpt}</p>
    <small>${x.date}</small><br><a href="article.html?id=${x.id}" style="margin-top:15px;display:inline-block;font-weight:700;">Читать →</a></article>`).join('');
}

// Фильтр животных в каталоге
function initFilters(){
  const f = document.getElementById('animal-filters');
  if (!f || !window.ANIMALS) return;
  const grid = document.getElementById('animals-grid'), count = document.getElementById('result-count');
  const render = () => {
    const kind = f.kind.value, age = f.age.value, status = f.status.value, q = f.q.value.trim().toLowerCase();
    const list = window.ANIMALS.filter(a => (kind === 'all' || a.kind === kind) && (status === 'all' || a.status === status) && (age === 'all' || (age === 'young' ? a.age <= 2 : a.age >= 3)) && (q === '' || a.name.toLowerCase().includes(q)));
    count.textContent = `Найдено: ${list.length}`;
    grid.innerHTML = list.length ? list.map(a => `
      <article class="card">
        <img src="${a.img}" alt="${a.name}" loading="lazy">
        <h3>${a.name}</h3><p>${a.short}</p>
        <p><small>${a.age} г. · ${a.status}</small></p>
        <a class="btn btn-outline" href="animal.html?id=${a.id}" style="margin-top:15px;">Подробнее</a>
      </article>`).join('') : `<div class="empty">Ничего не найдено. Измените фильтры.</div>`;
  };
  f.addEventListener('input', render);
  f.addEventListener('reset', () => setTimeout(render, 0));
  render();
}

// Страница конкретного животного
function initAnimalPage(){
  const wrap = document.getElementById('animal-detail');
  if (!wrap || !window.ANIMALS) return;
  const id = new URLSearchParams(location.search).get('id');
  const a = window.ANIMALS.find(x => x.id === id);
  if (!a){ wrap.innerHTML = `<div class="empty">Животное не найдено. <a href="animals.html">В каталог</a>.</div>`; return; }
  document.title = `${a.name} — Лапка помощи`;
  wrap.innerHTML = `
    <div class="grid grid-2">
      <img src="${a.img}" alt="${a.name}" style="height:100%;max-height:500px;">
      <div>
        <h1>${a.name}</h1>
        <p><span class="badge">${a.status}</span></p>
        <p><b>Вид:</b> ${a.kind==='cat'?'кошка':'собака'} · <b>Возраст:</b> ${a.age} г.</p>
        <p>${a.short}</p>
        <p><b>Здоровье:</b> ${a.health}</p>
        <p><a class="btn" href="contacts.html?animal=${a.id}" style="margin-top:20px;">Оставить заявку</a></p>
      </div>
    </div>
    <h2 style="margin-top:40px;">История</h2><p>${a.history}</p>`;
}

// КАЛЬКУЛЯТОР ПОМОЩИ
function initCalculator(){
  const form = document.getElementById('help-calc');
  if (!form) return;
  const out = document.getElementById('calc-out'), err = document.getElementById('calc-error');
  
  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    const sum = Number(form.sum.value), months = Number(form.months.value);
    
    // Проверки на ошибки (сумма и месяцы)
    if (!sum || sum <= 0){ err.textContent = 'Введите сумму больше 0.'; return; }
    if (!Number.isInteger(months) || months < 1 || months > 12){ err.textContent = 'Месяцев — от 1 до 12.'; return; }
    
    // САМА ФОРМУЛА РАСЧЕТА (просто сумма * месяцы):
    const total = sum * months;
    
    out.textContent = `Итого: ${total.toLocaleString('ru-RU')} ₽ за ${months} мес.`;
  });
}

// Форма отправки заявки на странице Контакты
function initApplicationForm(){
  const form = document.getElementById('application-form');
  if (!form) return;
  const preview = document.getElementById('app-preview');
  
  const setError = (name, msg) => {
    const field = form.querySelector(`[name="${name}"]`).closest('.field');
    field.classList.toggle('field-invalid', !!msg);
    field.querySelector('.error-msg').textContent = msg || '';
  };
  
  const validate = () => {
    let ok = true;
    if (form.name.value.trim().length < 2){ setError('name','Укажите имя (2+ символа).'); ok = false; } else setError('name','');
    if (!/^\+?[\d\s\-()]{10,}$/.test(form.phone.value.trim())){ setError('phone','Телефон: +7 900 000-00-00.'); ok = false; } else setError('phone','');
    if (!form.animal.value){ setError('animal','Выберите животное.'); ok = false; } else setError('animal','');
    return ok;
  };
  
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()){ preview.innerHTML = '<p class="error-msg">Исправьте поля.</p>'; return; }
    preview.innerHTML = `
      <h3>Предпросмотр (учебная имитация)</h3>
      <p><b>Имя:</b> ${form.name.value}</p>
      <p><b>Телефон:</b> ${form.phone.value}</p>
      <p><b>Животное:</b> ${form.animal.value}</p>
      <p><b>Сообщение:</b> ${form.message.value || '—'}</p>
      <p class="hint">Заявка не отправляется на сервер.</p>`;
  });
  
  form.addEventListener('reset', () => { preview.innerHTML = ''; ['name','phone','animal'].forEach(x => setError(x,'')); });
  
  const pre = new URLSearchParams(location.search).get('animal');
  if (pre && form.querySelector(`option[value="${pre}"]`)) form.animal.value = pre;
}

// Страница отдельной статьи
function initArticlePage(){
  const wrap = document.getElementById('article-detail');
  if (!wrap || !window.ARTICLES) return;
  const id = new URLSearchParams(location.search).get('id') || 'winter';
  const a = window.ARTICLES[id];
  if (!a){ wrap.innerHTML = `<div class="empty">Статья не найдена. <a href="news.html">К новостям</a>.</div>`; return; }
  document.title = `${a.title} — Лапка помощи`;
  wrap.innerHTML = `
    <p class="breadcrumbs"><a href="news.html">Новости</a> → ${a.title}</p>
    <h1>${a.title}</h1>
    <p><span class="badge">${a.tag}</span> <small>${a.date}</small></p>
    <div style="max-width:70ch; margin-top:20px; font-size:1.1rem;">${a.body}</div>
    <p style="margin-top:30px;"><a class="btn btn-outline" href="news.html">Все новости</a></p>`;
}