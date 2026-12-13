const $ = id => document.getElementById(id);
const categories = [
  ['core', 'Основные слова', '🏠'],
  ['needs', 'Потребности', '🛏️'],
  ['food', 'Еда и напитки', '🍎'],
  ['feelings', 'Эмоции', '🙂'],
  ['people', 'Люди', '👥'],
  ['places', 'Места', '📍'],
  ['social', 'Общение', '💬'],
  ['own', 'Мои карточки', '★']
];
const data = {
  core: [
    ['Я', '🙋', 'people'],
    ['Ты', '👉', 'people'],
    ['Хочу', '🤲', 'action'],
    ['Не хочу', '🙅', 'action'],
    ['Могу', '💪', 'action'],
    ['Нужно', '❗', 'action'],
    ['Да', '✅', 'answer'],
    ['Нет', '❌', 'answer'],
    ['Ещё', '➕', 'action'],
    ['Хватит', '✋', 'action'],
    ['Идти', '🚶', 'action'],
    ['Помоги', '🆘', 'need'],
    ['Есть', '🍴', 'action'],
    ['Пить', '🥤', 'action'],
    ['Спать', '🛏️', 'action'],
    ['Играть', '🎮', 'action'],
    ['Смотреть', '👀', 'action'],
    ['Слушать', '👂', 'action'],
    ['Хорошо', '👍', 'emotion'],
    ['Плохо', '👎', 'emotion'],
    ['Сейчас', '🕐', 'answer'],
    ['Потом', '⏳', 'answer'],
    ['Здесь', '📍', 'place'],
    ['Там', '↗️', 'place']
  ],
  needs: [
    ['Хочу пить', '💧', 'need'],
    ['Хочу есть', '🍽️', 'need'],
    ['Хочу спать', '🛏️', 'need'],
    ['В туалет', '🚽', 'need'],
    ['Мне больно', '🤕', 'need'],
    ['Мне холодно', '🥶', 'need'],
    ['Мне жарко', '🥵', 'need'],
    ['Отдохнуть', '🛋️', 'need'],
    ['Нужна помощь', '🆘', 'need'],
    ['Позвать врача', '🩺', 'need'],
    ['Умыться', '🧼', 'need'],
    ['Одеться', '👕', 'need']
  ],
  food: [
    ['Вода', '💧', 'food'],
    ['Чай', '🍵', 'food'],
    ['Сок', '🧃', 'food'],
    ['Молоко', '🥛', 'food'],
    ['Хлеб', '🍞', 'food'],
    ['Суп', '🥣', 'food'],
    ['Яблоко', '🍎', 'food'],
    ['Банан', '🍌', 'food'],
    ['Сыр', '🧀', 'food'],
    ['Рис', '🍚', 'food'],
    ['Мороженое', '🍦', 'food'],
    ['Печенье', '🍪', 'food']
  ],
  feelings: [
    ['Радость', '😊', 'emotion'],
    ['Грусть', '😢', 'emotion'],
    ['Злость', '😠', 'emotion'],
    ['Страх', '😨', 'emotion'],
    ['Усталость', '😴', 'emotion'],
    ['Спокойствие', '😌', 'emotion'],
    ['Удивление', '😮', 'emotion'],
    ['Любовь', '❤️', 'emotion'],
    ['Мне скучно', '😐', 'emotion'],
    ['Мне тревожно', '😟', 'emotion'],
    ['Мне нравится', '👍', 'emotion'],
    ['Не нравится', '👎', 'emotion']
  ],
  people: [
    ['Мама', '👩', 'people'],
    ['Папа', '👨', 'people'],
    ['Друг', '🧑', 'people'],
    ['Семья', '👪', 'people'],
    ['Бабушка', '👵', 'people'],
    ['Дедушка', '👴', 'people'],
    ['Врач', '🩺', 'people'],
    ['Учитель', '📚', 'people']
  ],
  places: [
    ['Дом', '🏠', 'place'],
    ['Улица', '🛣️', 'place'],
    ['Школа', '🏫', 'place'],
    ['Магазин', '🛒', 'place'],
    ['Больница', '🏥', 'place'],
    ['Парк', '🌳', 'place'],
    ['Кухня', '🍳', 'place'],
    ['Ванная', '🛁', 'place']
  ],
  social: [
    ['Привет', '👋', 'social'],
    ['Пока', '👋', 'social'],
    ['Спасибо', '🙏', 'social'],
    ['Пожалуйста', '🤝', 'social'],
    ['Извини', '🙇', 'social'],
    ['Повтори', '🔁', 'social'],
    ['Подожди', '✋', 'social'],
    ['Не понимаю', '❓', 'social'],
    ['Как дела?', '💬', 'social'],
    ['Позвони', '📞', 'social'],
    ['Я согласен', '✅', 'social'],
    ['Не согласен', '❌', 'social']
  ]
};

const symbolUrl = icon => 'https://cdn.jsdelivr.net/gh/hfg-gmuend/openmoji/color/svg/' + Array.from(icon).filter(x => x !== '\uFE0F').map(x => x.codePointAt(0).toString(16).toUpperCase()).join('-') + '.svg';
const defaults = Object.entries(data).flatMap(([category, items]) => items.map(([text, icon, tone], i) => ({
  id: category + '-' + i,
  category,
  text,
  icon,
  tone,
  image: symbolUrl(icon)
})));

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true
  } catch {
    return false
  }
}
let all = read('govori-board-v2', defaults),
  current = 'core',
  phrase = [],
  editing = false,
  selected = null,
  upload = null,
  busy = false;
let preferences = read('govori-board-prefs', {});

function announce(text) {
  $('status').textContent = text;
}

function say(text) {
  if (!text) return;
  if (!('speechSynthesis' in window)) {
    announce('Озвучивание недоступно в этом браузере. ' + text);
    return;
  }
  speechSynthesis.cancel();
  const s = new SpeechSynthesisUtterance(text);
  s.lang = 'ru-RU';
  s.rate = .9;
  const voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('ru'));
  if (voice) s.voice = voice;
  s.onerror = e => {
    if (!['canceled', 'interrupted'].includes(e.error)) announce('Не удалось озвучить фразу. Проверьте голос в системе.');
  };
  speechSynthesis.speak(s);
}

function visual(card) {
  const v = document.createElement('span');
  v.className = 'visual';
  v.setAttribute('aria-hidden', 'true');
  const fallback = document.createElement('span');
  fallback.className = 'fallback';
  fallback.textContent = card.icon || '💬';
  v.append(fallback);
  if (card.image) {
    const img = new Image();
    img.alt = '';
    img.className = card.photo ? 'photo' : '';
    img.onerror = () => img.remove();
    img.src = card.image;
    v.append(img);
  }
  return v;
}

function renderCategories() {
  $('categories').replaceChildren();
  categories.forEach(([id, name, icon]) => {
    const b = document.createElement('button');
    b.className = 'category';
    b.dataset.category = id;
    b.setAttribute('aria-current', String(id === current));
    const s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    s.textContent = icon;
    b.append(s, document.createTextNode(name));
    b.onclick = () => {
      current = id;
      renderBoard();
      document.querySelector(`[data-category="${id}"]`).focus();
      announce(name);
    };
    $('categories').append(b);
  });
}

function renderBoard() {
  renderCategories();
  $('board-title').textContent = categories.find(c => c[0] === current)[1];
  const cards = all.filter(c => current === 'own' ? c.own : c.category === current);
  $('card-count').textContent = cards.length + ' карточек';
  $('cards').replaceChildren();
  if (!cards.length) {
    const p = document.createElement('p');
    p.textContent = 'Пока нет карточек. Добавьте свою.';
    $('cards').append(p);
  }
  cards.forEach(card => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.dataset.id = card.id;
    b.dataset.tone = card.tone || 'answer';
    b.setAttribute('aria-label', card.text + (editing ? ', изменить карточку' : ''));
    const label = document.createElement('span');
    label.className = 'tile-label';
    label.textContent = card.text;
    b.append(visual(card), label);
    b.onclick = () => editing ? openDialog(card) : addPhrase(card);
    b.onfocus = () => {
      if ($('focus-speech').checked && !editing) say(card.text)
    };
    $('cards').append(b);
  });
}

function addPhrase(card) {
  phrase.push({
    ...card
  });
  renderPhrase();
  announce('Добавлено: ' + card.text);
  if ($('quiet').checked) say(card.text);
}

function renderPhrase() {
  const box = $('sentence');
  box.replaceChildren();
  if (!phrase.length) {
    const p = document.createElement('span');
    p.className = 'placeholder';
    p.textContent = 'Выберите карточки, чтобы составить фразу';
    box.append(p);
  }
  phrase.forEach((card, i) => {
    const token = document.createElement('div');
    token.className = 'token';
    const text = document.createElement('span');
    text.textContent = card.text;
    const del = document.createElement('button');
    del.textContent = '×';
    del.setAttribute('aria-label', 'Убрать ' + card.text);
    del.onclick = () => {
      phrase.splice(i, 1);
      renderPhrase();
      ($('sentence').querySelectorAll('button')[Math.min(i, phrase.length - 1)] || $('typed')).focus();
      announce('Слово удалено');
    };
    token.append(visual(card), text, del);
    box.append(token);
  });
  $('word-count').textContent = phrase.length + ' элементов';
  ['backspace', 'clear', 'speak'].forEach(id => $(id).disabled = !phrase.length);
}
$('backspace').onclick = () => {
  phrase.pop();
  renderPhrase();
  if (!phrase.length) $('typed').focus();
  announce('Последняя карточка удалена');
};
$('clear').onclick = () => {
  phrase = [];
  renderPhrase();
  $('typed').focus();
  announce('Фраза очищена');
};
$('speak').onclick = () => say(phrase.map(c => c.text).join(' '));
$('stop').onclick = () => {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  announce('Речь остановлена');
};

function typed() {
  const text = $('typed').value.trim();
  if (text) {
    addPhrase({
      text,
      icon: '💬'
    });
    $('typed').value = '';
    $('typed').focus();
  }
}
$('type-add').onclick = typed;
$('typed').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    typed();
  }
};

function applyPrefs() {
  document.documentElement.classList.toggle('large', !!preferences.large);
  document.documentElement.classList.toggle('contrast', !!preferences.contrast);
  ['large', 'contrast'].forEach(id => $(id).setAttribute('aria-pressed', String(!!preferences[id])));
  $('quiet').checked = !!preferences.quiet;
  $('focus-speech').checked = !!preferences.focusSpeech;
}
['large', 'contrast'].forEach(id => $(id).onclick = () => {
  preferences[id] = !preferences[id];
  applyPrefs();
  write('govori-board-prefs', preferences);
});
$('quiet').onchange = () => {
  preferences.quiet = $('quiet').checked;
  write('govori-board-prefs', preferences);
};
$('focus-speech').onchange = () => {
  preferences.focusSpeech = $('focus-speech').checked;
  write('govori-board-prefs', preferences);
};
$('edit').onclick = () => {
  editing = !editing;
  $('edit').setAttribute('aria-pressed', String(editing));
  $('edit-hint').hidden = !editing;
  renderBoard();
  announce(editing ? 'Режим редактирования' : 'Режим общения');
};

$('cards').onkeydown = e => {
  const buttons = [...$('cards').querySelectorAll('button')];
  const i = buttons.indexOf(e.target);
  if (i < 0) return;
  const cols = getComputedStyle($('cards')).gridTemplateColumns.split(' ').length;
  const step = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -cols,
    ArrowDown: cols
  } [e.key];
  if (step !== undefined) {
    e.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, i + step))]?.focus();
  }
};

categories.forEach(([id, name]) => {
  const o = document.createElement('option');
  o.value = id;
  o.textContent = name;
  $('card-category').append(o);
});

function openDialog(card = null) {
  selected = card;
  upload = null;
  busy = false;
  $('save').disabled = false;
  $('card-form').reset();
  $('dialog-title').textContent = card ? 'Редактировать карточку' : 'Новая карточка';
  $('card-text').value = card?.text || '';
  $('card-category').value = card?.category || current;
  $('remove').hidden = !card;
  $('form-error').textContent = '';
  $('preview').hidden = !card?.image;
  if (card?.image) $('preview').src = card.image;
  $('dialog').showModal();
  $('card-text').focus();
}
$('add').onclick = () => openDialog();
$('cancel').onclick = () => $('dialog').close();
$('card-image').onchange = async () => {
  const f = $('card-image').files[0];
  upload = null;
  if (!f) return;
  busy = true;
  $('save').disabled = true;
  $('form-error').textContent = '';
  try {
    if (f.size > 15 * 1024 * 1024) throw Error('Выберите изображение до 15 МБ.');
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 450 / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      upload = canvas.toDataURL('image/jpeg', .8);
      $('preview').src = upload;
      $('preview').hidden = false;
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (e) {
    $('form-error').textContent = e.message || 'Не удалось открыть изображение';
    $('card-image').value = '';
  } finally {
    busy = false;
    $('save').disabled = false;
  }
};
$('card-form').onsubmit = e => {
  e.preventDefault();
  if (busy) return;
  const text = $('card-text').value.trim();
  if (!text) {
    $('form-error').textContent = 'Введите название карточки';
    return;
  }
  const category = $('card-category').value;
  const card = {
    id: selected?.id || 'custom-' + Date.now(),
    text,
    category,
    icon: selected?.icon || '💬',
    tone: selected?.tone || 'answer',
    image: upload || selected?.image || '',
    photo: !!upload || !!selected?.photo,
    own: selected?.own || !selected || category === 'own'
  };
  const next = selected ? all.map(c => c.id === selected.id ? card : c) : [...all, card];
  if (!write('govori-board-v2', next)) {
    $('form-error').textContent = 'Память браузера заполнена. Попробуйте удалить ненужные фото.';
    return;
  }
  all = next;
  current = category;
  $('dialog').close();
  renderBoard();
  document.querySelector(`[data-id="${card.id}"]`)?.focus();
  announce('Карточка сохранена');
};
$('remove').onclick = () => {
  if (!selected || !confirm('Удалить карточку «' + selected.text + '»?')) return;
  const next = all.filter(c => c.id !== selected.id);
  if (!write('govori-board-v2', next)) {
    $('form-error').textContent = 'Не удалось сохранить изменения';
    return;
  }
  all = next;
  $('dialog').close();
  renderBoard();
  $('add').focus();
  announce('Карточка удалена');
};
applyPrefs();
renderBoard();
renderPhrase();