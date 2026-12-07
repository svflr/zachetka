'use strict';
(() => {
const catalog = JSON.parse(document.getElementById('catalog').textContent);
const interfaceContent = JSON.parse(document.getElementById('interface-content').textContent);
const $ = s => document.querySelector(s);
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const subjectById = new Map(catalog.subjects.map(s => [s.id,s]));
const baseQuestions = new Map(catalog.questions.map(q => [q.id,q]));
const storageKey = 'zachetka.preview.v2';
const fresh = () => ({version:2,registered:false,semester:1,profile:{name:'Студент Обыкновенный',group:'АС-23-04',email:'student@example.com',phone:'+7 (926) 481-73-05',birthday:'0001-01-01'},documents:{},answers:{},overrides:{},results:[],draft:null,plan:[],notificationsRead:false,lastChallenge:-1,applicationSubmitted:null,subscriptionSubmitted:null});
let state = fresh();
let storageFailed = false;
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (stored?.version === 2) state = {...state,...stored,profile:{...state.profile,...stored.profile}};
  if (!catalog.semesters.some(s => s.id === state.semester)) state.semester = 1;
  state.results = state.results.filter(r => subjectById.has(r.subjectId));
  for (const [id,opt] of Object.entries(state.answers)) if (!baseQuestions.has(id) || !question(id).options.some(o => o.id === opt)) delete state.answers[id];
  if (state.draft && (!state.draft.ids.length || state.draft.ids.some(id => !baseQuestions.has(id)) || state.draft.index >= state.draft.ids.length)) state.draft = null;
} catch { storageFailed = true; }
let route = {name:'welcome'};
let stack = [];
let registration = {...state.profile};
let password = 'Сессия2026!';
let challenge = null;
let search = '';
let statsSemester = 0;
let currentOffer = null;
let offerContinue = null;
let activeDoc = null;
let checkoutAgreed = false;
let editing = null;
let settings = null;
let planDraft = null;
let toastTimer;
let splashTimer;
const screenPrices = new Map();
const usedPrices = new Set([149,179,199,249,289,659]);
let pagesUntilOffer = 2 + Math.floor(Math.random() * 3);
let questionsUntilOffer = 1 + Math.floor(Math.random() * 3);
let promotionSerial = 0;
function routeKey() { return [route.name, route.id || '', route.step ?? '', route.name === 'quiz' ? state.draft?.ids[state.draft.index] : '', route.name === 'register' && route.step === 4 ? challenge : ''].join(':'); }
function priceFor(key, preferred) {
  if(!screenPrices.has(key)) {
    let price = preferred ?? 129 + Math.floor(Math.random() * 128) * 10;
    while(usedPrices.has(price)) price += 10;
    screenPrices.set(key,price); usedPrices.add(price);
  }
  return screenPrices.get(key);
}
function promotionBanner(key=routeKey()) {
  const index=Array.from(key).reduce((n,c)=>n+c.charCodeAt(0),0)%interfaceContent.promotionTitles.length;
  const title=interfaceContent.promotionTitles[index];
  return `<button class="offer promotion" data-action="open-promotion" data-key="${escape(key)}"><strong>${escape(title)}</strong><span>Зачётка Плюс</span><span class="offer-price">${priceFor('banner:'+key)} ₽ / месяц</span></button>`;
}
function maybePromotion(kind='page') {
  if(!state.registered || ['welcome','register','subscription','checkout','terms','subapproval'].includes(route.name) || $('#overlay').innerHTML) return;
  if(kind==='question') { if(--questionsUntilOffer>0)return; questionsUntilOffer=1+Math.floor(Math.random()*3); }
  else { if(--pagesUntilOffer>0)return; pagesUntilOffer=2+Math.floor(Math.random()*3); }
  const title=interfaceContent.promotionTitles[Math.floor(Math.random()*interfaceContent.promotionTitles.length)];
  currentOffer=[title,priceFor('popup:'+routeKey()+':'+promotionSerial++)];
  showModal(title,`<p class="caption">Зачётка Плюс</p><div class="metric">${currentOffer[1]} ₽ <span class="caption">/ месяц</span></div><div class="stack">${btn('Подключить доступ','buy-offer')}${btn('Продолжить подготовку','close-modal','','secondary')}</div>`);
  $('#overlay .sheet').dataset.promotion='true';
}

const icons = {
 cap:'<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v6c4 3 8 3 12 0v-6M22 9v8"/>',
 books:'<path d="M3 5h7v15H3zM10 5h6v15h-6zM17 5l4-1 3 15-4 1z"/>',
 chart:'<path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M2 21h20"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 back:'<path d="m14 5-7 7 7 7M7 12h14"/>',
 bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3ZM10 21h4"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
 folder:'<path d="M3 5h7l2 3h9v12H3z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 repeat:'<path d="M20 7a8 8 0 1 0 0 10M20 3v5h-5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5M17 3v5M3 11h18M8 15h2M14 15h2"/>',
 clip:'<path d="m8 13 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7L13 2M6 15l9-9"/>',
 star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
 edit:'<path d="m4 16 12-12 4 4L8 20H4zM13 7l4 4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 trash:'<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.arrow)+'</svg>';
const btn = (label, action, attrs='', style='') => `<button class="button ${style}" data-action="${action}" ${attrs}>${label}</button>`;
const textBtn = (label, action, attrs='') => `<button class="text-button" data-action="${action}" ${attrs}>${label}</button>`;
const panel = content => `<section class="panel">${content}</section>`;
const field = (label, name, value, type='text', extra='') => `<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${escape(value)}" ${extra}></label>`;
const row = (title,subtitle,action='',attrs='',symbol='arrow') => `<${action?'button':'div'} class="row" ${action?`data-action="${action}"`:''} ${attrs}>${symbol!=='arrow'?icon(symbol):''}<div><strong>${escape(title)}</strong>${subtitle?`<span class="caption">${escape(subtitle)}</span>`:''}</div>${action?`<span class="end">${icon('arrow')}</span>`:''}</${action?'button':'div'}>`;
function question(id) { return state.overrides[id] || baseQuestions.get(id); }
function questionsFor(id) { return catalog.questions.filter(q => q.subject_id === id).map(q => question(q.id)); }
function correct(q, selected) { return q.options.some(o => o.id === selected && o.is_correct); }
function learned(qs=catalog.questions.map(q => question(q.id))) { return qs.filter(q => correct(q,state.answers[q.id])).length; }
function mistakes(qs=catalog.questions.map(q => question(q.id))) { return qs.filter(q => state.answers[q.id] && !correct(q,state.answers[q.id])); }
function save() { try { localStorage.setItem(storageKey,JSON.stringify(state)); storageFailed=false; } catch { storageFailed=true; toast('Не удалось сохранить данные. Освободите место в браузере.'); } }
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent=message; $('#toast').className='visible'; toastTimer=setTimeout(()=>$('#toast').className='',3000); }
function dateText(value) { if(!value) return ''; const [y,m,d]=value.slice(0,10).split('-'); return `${d}.${m}.${y}`; }
function dateISO(y,m,d) { return `${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }
function today() { const d = new Date(); return dateISO(d.getFullYear(),d.getMonth()+1,d.getDate()); }
function localDate(y,m,d) { const result = new Date(0); result.setFullYear(y,m-1,d); result.setHours(12,0,0,0); return result; }
function dayNumber() { return state.applicationSubmitted?Math.max(1,Math.min(120,1+Math.floor((Date.now()-new Date(state.applicationSubmitted))/86400000))):0; }
function go(name,params={},root=false) { closeModal(); if(root) stack=[]; else stack.push({...route,scroll:window.scrollY}); route={name,...params}; render(); window.scrollTo(0,0); maybePromotion(); }
function back() { closeModal(); route=stack.pop()||{name:state.registered?'home':'welcome'}; render(true); window.scrollTo(0,route.scroll||0); maybePromotion(); }
function nav(active) { return `<nav class="bottom-nav" aria-label="Разделы">${[['home','Предметы','books'],['transcript','Ведомость','chart'],['profile','Профиль','person']].map(([id,label,img])=>`<button data-action="tab" data-id="${id}" class="${active===id?'active':''}" ${active===id?'aria-current="page"':''}>${icon(img)}${label}</button>`).join('')}</nav>`; }
function shell(title,html,{centered=false,tab='',backButton=true,tools=''}={}) {
  const registrationHeader=route.name==='register' && (route.step||0)===0;
  const ad=route.name!=='register' && route.name!=='welcome' ? promotionBanner() : '';
  $('#app').innerHTML=`<header class="toolbar">${backButton?`<button data-action="back" aria-label="Назад">${icon('back')}Назад</button>`:'<div></div>'}<div class="tool-right">${tools}</div></header><main class="page ${centered?'centered':''} ${tab?'with-nav':''} ${registrationHeader?'registration-centered':''}" id="page"><h1>${title}</h1>${html}${ad}</main>${tab?nav(tab):''}`;
}
function splashPage() {
  $('#app').innerHTML=`<main class="splash" id="page" aria-label="Загрузка Зачётки"><div class="splash-mark">${icon('cap')}</div><h1>Зачётка</h1></main>`;
  clearTimeout(splashTimer);
  splashTimer=setTimeout(()=>{registration={...state.profile};go(state.registered?'home':'register',state.registered?{}:{step:0},true);},1600);
}

function showModal(title,content) { const previous=document.activeElement; $('#overlay').innerHTML=`<div class="modal-backdrop"><section class="sheet" role="dialog" aria-modal="true" aria-label="${escape(title)}"><button class="close" data-action="close-modal" aria-label="Закрыть">${icon('close')}</button><h2>${title}</h2>${content}</section></div>`; document.body.style.overflow='hidden'; $('#overlay').previousFocus=previous; $('#overlay button')?.focus(); }
function closeModal() { if (!$('#overlay').innerHTML) return; $('#overlay').innerHTML=''; document.body.style.overflow=''; $('#overlay').previousFocus?.focus?.(); }
const offers = [['Регистрация без согласований',149],['Пропустить проверку документов',179],['Ввести номер самостоятельно',199],['Выбрать дату без пролистывания',249],['Создать пароль без ограничений',289],['Ускорить рассмотрение заявления',659]];
const documents = [['Паспорт','Все страницы'],['СНИЛС','Страховой номер'],['Аккаунт MAX','Подтверждение учётной записи'],['Выписка из диспансеров','Заключения специалистов'],['Справка об отсутствии справок','Подписанный экземпляр'],['Справка об обучении','Текущий семестр'],['Согласие на обработку данных','Подписанный экземпляр'],['Выписка из зачётной книжки','Все дисциплины'],['Справка об отсутствии задолженности','По месту обучения']];
const stages=['Проверка анкеты','Идентификация пользователя','Проверка документов','Согласование кафедрой','Рассмотрение учебной частью','Подтверждение доступа','Активация учётной записи'];
const stageList = items => `<div>${items.map(t=>`<div class="stage"><i></i>${t}</div>`).join('')}</div>`;
function offerBanner(step) { const o=offers[step]; return `<button class="offer" data-action="offer" data-step="${step}">${o[0]}<span>${o[1]} ₽ / месяц</span></button>`; }
function newChallenge() { const n=interfaceContent.passwordTasks.length; challenge=state.lastChallenge<0?Math.floor(Math.random()*n):(state.lastChallenge+1+Math.floor(Math.random()*(n-1)))%n; state.lastChallenge=challenge;save(); }
function passwordTask(id) { return interfaceContent.passwordTasks[id]; }
function checkPasswordRule(rule,text) {
  const v=rule.value;
  switch(rule.type) {
    case 'minimum': return Array.from(text).length>=v;
    case 'hasCyrillic': return /[А-Яа-яЁё]/.test(text);
    case 'hasDigit': return /[0-9]/.test(text);
    case 'contains': return text.toLowerCase().includes(String(v).toLowerCase());
    case 'endsDigit': return /[0-9]$/.test(text);
    case 'startsUpper': return /^[А-ЯЁA-Z]/.test(text);
    case 'countChar': return text.split(v[0]).length-1===v[1];
    case 'digitCount': return (text.match(/[0-9]/g)||[]).length>=v;
    case 'noSpaces': return !/\s/.test(text);
    case 'endsLetter': return /[A-Za-zА-Яа-яЁё]$/.test(text);
    case 'startsLetter': return /^[A-Za-zА-Яа-яЁё]/.test(text);
    case 'evenLength': return Array.from(text).length%2===0;
    case 'hasUpper': return /[А-ЯЁA-Z]/.test(text);
    case 'endsWith': return text.endsWith(v);
    case 'letterCount': return (text.match(/[A-Za-zА-Яа-яЁё]/g)||[]).length>=v;
    case 'startsDigit': return /^[0-9]/.test(text);
    case 'hasLatin': return /[A-Za-z]/.test(text);
    case 'noAdjacentRepeat': return !/(.)\1/.test(text);
    default: return false;
  }
}
function passwordChecks(value) { return passwordTask(challenge).rules.map(rule=>checkPasswordRule(rule,value)); }
function passwordLabels() { return passwordTask(challenge).labels; }

function rulesHTML() { return passwordChecks(password).map((ok,i)=>`<div class="rule ${ok?'ok':''}">${icon(ok?'check':'close')}<span>${escape(passwordLabels()[i])}</span></div>`).join(''); }
function nextStep() { const step=route.step||0; if (step<5) { if(step===3&&challenge===null)newChallenge(); go('register',{step:step+1}); } else { state.profile={...registration}; state.registered=true;state.applicationSubmitted||=new Date().toISOString();state.notificationsRead=false;save();go('home',{},true); } }
function registrationPage() {
  const step=route.step||0;
  const titles=['Сначала формальности','Пакет документов','Это ваш номер?','Дата рождения','Согласование пароля','Согласование регистрации'];
  let content='';
  if (step===0) content=`<p class="caption center">Заявление на доступ к заданиям</p><div class="space"></div><form id="registration-form">${field('Как к вам обращаться','name',registration.name,'text','required autocomplete="name"')}${field('Группа','group',registration.group,'text','required')}${field('Электронная почта','email',registration.email,'email','required autocomplete="email"')}${btn('Подать заявление','submit-registration','type="submit"')}</form>`;
  if(step===1) content=`<p class="caption">Приложения к заявлению</p>${documents.map(([name,detail],i)=>row(name,state.documents[name]?.name||detail,'open-doc',`data-id="${i}"`,state.documents[name]?'check':'clip')).join('')}<div class="space"></div>${btn('Продолжить','next-onboarding')}`;
  if(step===2) content=`<div class="phone" id="phone-display">${escape(registration.phone)}</div><div class="stack">${btn('Нет, попробовать ещё раз','random-phone')}${btn('Подтвердить номер','next-onboarding','','secondary')}</div>`;
  if(step===3) {
    const [y,m,d]=registration.birthday.split('-').map(Number);
    const offset=(localDate(y,m,1).getDay()+6)%7;
    const count=localDate(y,m+1,0).getDate();
    const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    content=`<h3>${months[m-1]} ${String(y).padStart(4,'0')}</h3><div class="calendar">${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(day=>`<span class="small">${day}</span>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:count},(_,i)=>`<button data-action="calendar-day" data-id="${i+1}" class="${d===i+1?'active':''}" aria-label="${i+1} ${months[m-1]}">${i+1}</button>`).join('')}</div><div class="stack">${btn('На месяц вперёд','calendar-month','','secondary')}${btn('Подтвердить дату','next-onboarding')}</div>`;
  }
  if(step===4) { if(challenge===null)newChallenge();content=`${field('Пароль','password',password,'text','autocomplete="new-password" autocapitalize="off" spellcheck="false"')}<div id="password-rules">${rulesHTML()}</div>${textBtn('Другие требования','new-password-task')}<div class="space"></div>${btn('Согласовать','next-onboarding',passwordChecks(password).every(Boolean)?'':'disabled')}`; }
  if(step===5)content=`<div class="metric">День 1 из 120</div>${stageList(stages)}<div class="space"></div>${btn('Продолжить без согласования','next-onboarding')}`;
  content+=`${offerBanner(step)}<div class="step-track">${Array.from({length:6},(_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('')}</div><div class="small center">Шаг ${step+1} из 6</div>`;
  shell(titles[step],content,{centered:step!==1,backButton:step>0});
}
function homePage() {
  const subjects=catalog.subjects.filter(s=>s.semester===state.semester&&s.title.toLowerCase().includes(search.toLowerCase()));
  shell('Зачётка',`<section class="hero">${icon('cap')}<h2>Подготовка к сессии</h2><p class="caption">${learned()} из ${catalog.questions.length} вопросов освоено</p><div class="progress"><i style="width:${100*learned()/catalog.questions.length}%"></i></div></section><div class="split">${btn('План подготовки','open-plan','','secondary')}${btn('Мои ошибки','all-mistakes','','secondary')}</div>${state.draft?`<div class="space"></div>${btn('Продолжить начатый тест','resume')}`:''}${storageFailed?'<p class="wrong-text">Данные не сохранены. Проверьте доступное место в браузере.</p>':''}<label class="field search"><span class="small">Дисциплины</span><input type="search" id="search" placeholder="Поиск дисциплины" value="${escape(search)}"></label><div class="chips">${catalog.semesters.map(s=>`<button class="chip ${s.id===state.semester?'active':''}" data-action="semester" data-id="${s.id}">${s.id} семестр</button>`).join('')}</div><p class="caption">${state.semester} семестр\n${subjects.length} дисциплин</p><div id="subject-list">${subjects.map(subjectRow).join('')||'<div class="empty">Дисциплина не найдена. Попробуйте другое название.</div>'}</div>`,{backButton:false,tab:'home',tools:`<button data-action="notifications" aria-label="Уведомления">${icon('bell')}${!state.notificationsRead?'<i class="notice-dot"></i>':''}</button>`});
}
function subjectRow(s) { const qs=questionsFor(s.id);return row(s.title,`${s.assessments.join(', ')}\n${qs.length} вопросов`,'subject',`data-id="${escape(s.id)}"`,learned(qs)===qs.length?'check':'arrow'); }
function subjectPage() {
  const s=subjectById.get(route.id);const qs=questionsFor(s.id);const latest=state.results.find(r=>r.subjectId===s.id);
  shell(escape(s.title),`<p class="caption subtitle">${s.semester} семестр\n${qs.length} вопросов</p>${panel(`<div class="split"><div><div class="small">Освоено</div><h2>${learned(qs)} / ${qs.length}</h2></div><div><div class="small">Повторить</div><h2>${mistakes(qs).length}</h2></div></div>`)}${row('Подготовка','Ответ и пояснение сразу','start-quiz',`data-id="${s.id}" data-mode="practice"`,'books')}${row('Экзамен','Все вопросы, результат после завершения','start-quiz',`data-id="${s.id}" data-mode="assessment"`,'check')}${row('Работа над ошибками',`${mistakes(qs).length} вопросов для повторения`,'subject-mistakes',`data-id="${s.id}"`,'repeat')}${latest?row('Последняя проверка',`${latest.correct} / ${latest.ids.length}\n${dateText(latest.date)}`,'result',`data-id="${latest.id}"`,'chart'):''}${row('Редактор вопросов',`${qs.length} вопросов`,'editor',`data-id="${s.id}"`,'edit')}`,{tab:'home'});
}

function startQuiz(subjectId,mode,setId) {
  let qs=questionsFor(subjectId).filter(q=>!setId||q.set_id===setId);if(mode==='mistakes')qs=mistakes(qs);
  if(!qs.length){toast('Вопросов для повторения пока нет');return;}
  const begin=()=>{state.draft={id:crypto.randomUUID?.()||String(Date.now()),subjectId,mode,ids:qs.map(q=>q.id),index:0,answers:{},elapsedSeconds:0};save();go('quiz');};
  if(state.draft)showModal('Есть незавершённый тест',`<p class="caption">${escape(subjectById.get(state.draft.subjectId).title)}</p><div class="stack">${btn('Продолжить начатый','resume')}${btn('Начать заново','confirm-new-quiz',`data-id="${subjectId}" data-mode="${mode}" data-set="${setId||''}"`,'secondary')}</div>`);else begin();
}
function quizPage() {
  const s=state.draft;if(!s){go('home',{},true);return;}
  const q=question(s.ids[s.index]), selected=s.answers[q.id], reveal=s.mode!=='assessment'&&!!selected;
  shell(s.mode==='assessment'?'Экзамен':s.mode==='mistakes'?'Работа над ошибками':'Подготовка',`<p class="caption subtitle">${escape(subjectById.get(s.subjectId).title)}</p><div class="split"><span class="caption">Вопрос ${s.index+1} из ${s.ids.length}</span><span id="quiz-timer" class="caption" style="text-align:right">${formatTime(s.elapsedSeconds)}</span></div><div class="progress"><i style="width:${100*(s.index+1)/s.ids.length}%"></i></div><h2 class="quiz-title">${escape(q.text)}</h2>${q.options.map((o,i)=>`<button class="option ${selected===o.id?'selected':''} ${reveal&&o.is_correct?'correct':''} ${reveal&&selected===o.id&&!o.is_correct?'wrong':''}" data-action="answer" data-id="${o.id}" ${reveal?'disabled':''} aria-pressed="${selected===o.id}"><span class="letter">${String.fromCharCode(1040+i)}</span><span>${escape(o.text)}</span>${reveal&&o.is_correct?icon('check'):selected===o.id?icon(reveal?'close':'check'):''}</button>`).join('')}${reveal?`<div class="feedback ${correct(q,selected)?'':'wrong'}"><h3>${correct(q,selected)?'Верно':'Неверно'}</h3><p>${escape(q.explanation)}</p></div>`:''}<div class="space"></div><div class="stack">${btn(s.index===s.ids.length-1?'Получить результат':'Следующий вопрос','next-question',selected?'':'disabled')}${s.index>0?btn('Предыдущий вопрос','previous-question','','secondary'):''}</div>`,{tab:'home'});
}
function formatTime(seconds) {return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
function finishQuiz() {
  const s=state.draft;if(!s||s.ids.some(id=>!s.answers[id])){toast('Ответьте на все вопросы');return;}
  const snapshots=s.ids.map(id=>structuredClone(question(id)));const wrong=snapshots.filter(q=>!correct(q,s.answers[q.id])).map(q=>q.id);
  const result={...s,correct:s.ids.length-wrong.length,wrongIds:wrong,questions:snapshots,date:new Date().toISOString()};
  Object.assign(state.answers,s.answers);state.results.unshift(result);state.results=state.results.slice(0,50);state.draft=null;state.notificationsRead=false;save();go('result',{id:result.id});
}
function resultPage() {const r=state.results.find(r=>r.id===route.id);if(!r){go('transcript',{},true);return;}const percent=Math.round(100*r.correct/r.ids.length);shell('Протокол проверки',`<p class="caption subtitle">${escape(subjectById.get(r.subjectId).title)}</p><div class="panel center">${icon('check')}<div class="metric">${r.correct} / ${r.ids.length}</div><span class="badge ${r.correct/r.ids.length>=.7?'green':'red'}">${r.correct/r.ids.length>=.7?'Зачтено':'Не зачтено'}</span><p class="caption">${percent}%\nдля зачёта нужно 70%</p></div><div class="split center"><div><h2>${r.correct}</h2><p class="caption">Верно</p></div><div><h2>${r.wrongIds.length}</h2><p class="caption">Ошибки</p></div><div><h2>${formatTime(r.elapsedSeconds)}</h2><p class="caption">Время</p></div></div><div class="space"></div><div class="stack">${btn('Работа над ошибками','subject-mistakes',`data-id="${r.subjectId}"`)}${btn('Разбор всех ответов','review',`data-id="${r.id}"`,'secondary')}${btn('Вернуться к дисциплинам','tab','data-id="home"','secondary')}</div>`,{tab:'transcript'});}
function reviewPage() {const r=state.results.find(r=>r.id===route.id);shell('Разбор ответов',r.questions.map(q=>`<section class="review-item"><h3>${escape(q.text)}</h3><p class="${correct(q,r.answers[q.id])?'':'wrong-text'}">Ваш ответ: ${escape(q.options.find(o=>o.id===r.answers[q.id])?.text)}</p><p class="correct-text">Правильный ответ: ${escape(q.options.find(o=>o.is_correct)?.text)}</p><p class="caption">${escape(q.explanation)}</p></section>`).join(''),{tab:'transcript'});}
function mistakesPage() {const qs=route.id?mistakes(questionsFor(route.id)):mistakes();shell(route.id?'Работа над ошибками':'Мои ошибки',`<p class="caption">${qs.length} вопросов для повторения</p>${!qs.length?panel('<p>Ошибок пока нет. Здесь появятся вопросы для повторения после теста.</p>'):route.id?`${btn('Повторить вопросы','start-quiz',`data-id="${route.id}" data-mode="mistakes"`)}${qs.map(q=>row(q.text,q.explanation)).join('')}`:catalog.subjects.filter(s=>mistakes(questionsFor(s.id)).length).map(s=>row(s.title,`${mistakes(questionsFor(s.id)).length} вопросов`,'subject-mistakes',`data-id="${s.id}"`,'repeat')).join('')}`,{tab:'transcript'});}
function historyRow(r) {
  const percent=Math.round(100*r.correct/r.ids.length);
  return `<button class="history-row" data-action="result" data-id="${r.id}"><span class="history-title">${escape(subjectById.get(r.subjectId).title)}</span>${icon('arrow')}<div class="history-summary"><strong class="history-score">${r.correct} из ${r.ids.length}</strong><span class="badge ${percent>=70?'green':'red'}">${percent}%</span></div><span class="history-date">${dateText(r.date)}</span></button>`;
}
function transcriptPage() {
 const subjects=catalog.subjects.filter(s=>!statsSemester||s.semester===statsSemester),ids=new Set(subjects.map(s=>s.id)),qs=subjects.flatMap(s=>questionsFor(s.id)),rs=state.results.filter(r=>ids.has(r.subjectId));
 shell('Ведомость',`${panel(`<div class="caption">Общий прогресс</div><div class="metric">${learned(qs)} / ${qs.length}</div><div class="progress"><i style="width:${qs.length?100*learned(qs)/qs.length:0}%"></i></div><p class="caption">Освоено вопросов</p><div class="split"><span>Тестов: <b>${rs.length}</b></span><span>Ошибок: <b>${mistakes(qs).length}</b></span></div>`)}<div class="chips">${[0,...catalog.semesters.map(s=>s.id)].map(n=>`<button class="chip ${statsSemester===n?'active':''}" data-action="stats-semester" data-id="${n}">${n||'Все'}</button>`).join('')}</div>${btn('Работа над ошибками','all-mistakes','','secondary')}<h2>История проверок</h2>${rs.length?rs.map(historyRow).join(''):panel('<p class="caption">Пройдите первый тест. Результат появится здесь.</p>')}<h2>По дисциплинам</h2>${subjects.map(s=>row(s.title,`${learned(questionsFor(s.id))} / ${questionsFor(s.id).length} освоено\n${s.semester} семестр`,'subject',`data-id="${s.id}"`)).join('')}`,{tab:'transcript',backButton:false});
}
function profilePage() { const p=state.profile,initials=p.name.split(/\s+/).filter(Boolean).slice(0,2).map(s=>Array.from(s)[0]).join('');shell('Профиль',`${panel(`<div class="center"><div class="avatar">${escape(initials)}</div><h2>${escape(p.name)}</h2><p class="caption">${escape(p.group)}</p></div>${btn('Настройки профиля','settings','','secondary')}`)}${row('Пакет документов',`${Object.keys(state.documents).length} из ${documents.length} приложений`,'documents','','folder')}${row('Заявление на доступ к заданиям',state.applicationSubmitted?`На согласовании\nдень ${dayNumber()} из 120`:'Заявление не подано','application','','file')}${row('План подготовки',`${state.plan.filter(p=>!p.done).length} запланировано`,'open-plan','','calendar')}${row('Уведомления',state.notificationsRead?'Все прочитаны':'Есть новые события','notifications','','bell')}${row('Зачётка Плюс',state.subscriptionSubmitted?'Заявление на согласовании':'Подготовка без ограничений','subscription','','star')}`,{backButton:false,tab:'profile'}); }
function settingsPage() {settings||={...state.profile};shell('Настройки профиля',`<form id="settings-form">${field('Как к вам обращаться','name',settings.name,'text','required')}${field('Группа','group',settings.group,'text','required')}${field('Электронная почта','email',settings.email,'email','required')}${field('Номер телефона','phone',settings.phone,'tel','required minlength="10"')}${field('Дата рождения','birthday',settings.birthday,'date',`max="${today()}" required`)}${btn('Сохранить изменения','save-settings','type="submit"')}</form>`);}
function documentsPage() {shell('Пакет документов',`<p class="caption">${Object.keys(state.documents).length} из ${documents.length} приложений</p>${documents.map(([name,detail],i)=>`${row(name,state.documents[name]?.name||detail,'open-doc',`data-id="${i}"`,state.documents[name]?'check':'clip')}${state.documents[name]?textBtn('Удалить приложение','remove-doc',`data-id="${i}"`):''}`).join('')}`,{tab:'profile'});}
function documentPage() {const [name,detail]=documents[route.id],doc=state.documents[name];shell(doc?'Документ прикреплён':'Прикрепить документ',`<p class="caption">${name}</p>${doc?`${panel(`<div class="center">${icon('check')}<h2>${escape(doc.name)}</h2><p class="caption">${(doc.bytes/1024/1024).toFixed(2)} МБ</p></div>`)}<div class="stack">${btn('Заменить файл','pick-file')}${btn('Вернуться к документам','back','','secondary')}</div>`:`<p>${detail}</p><div class="stack">${btn('Выбрать файл','pick-file')}${btn('Сделать фото','pick-camera','','secondary')}</div><p class="caption center">PDF, JPG или PNG\nдо 20 МБ</p>`}<input id="document-file" type="file" accept="application/pdf,image/jpeg,image/png" hidden><input id="camera-file" type="file" accept="image/*" capture="environment" hidden>`);}
function applicationPage() {const p=state.profile;shell('Моё заявление',`${panel(`${icon('clock')}<h2>${state.applicationSubmitted?'На согласовании':'Заявление не подано'}</h2><p class="caption">${state.applicationSubmitted?`Подано ${dateText(state.applicationSubmitted)}\nдень ${dayNumber()} из 120`:''}</p>`)}${row(p.name,`${p.group}\n${p.email}`)}${stageList(stages)}<div class="space"></div><div class="stack">${btn('Пакет документов','documents','','secondary')}${btn('Перейти к подготовке','tab','data-id="home"')}</div>`);}
function planPage() {state.plan.sort((a,b)=>a.date.localeCompare(b.date));shell('План подготовки',`<p class="caption">${state.plan.filter(p=>!p.done).length} занятий впереди</p>${btn('Добавить занятие','add-plan')}<div class="space"></div>${state.plan.length?state.plan.map(p=>panel(`<div class="plan-item ${p.done?'done':''}"><input type="checkbox" aria-label="Занятие завершено" data-action="toggle-plan" data-id="${p.subjectId}" ${p.done?'checked':''}><div><h3>${escape(subjectById.get(p.subjectId).title)}</h3><p class="caption">${dateText(p.date)}</p><div class="split">${textBtn('Подготовиться','subject',`data-id="${p.subjectId}"`)}${textBtn('Удалить','delete-plan',`data-id="${p.subjectId}"`)}</div></div></div>`)).join(''):panel('<p class="caption">Выберите дисциплину и день подготовки.</p>')}`,{tab:'home'});}
function addPlanPage() {planDraft||={subjectId:catalog.subjects.find(s=>s.semester===state.semester).id,date:today()};shell('Добавить занятие',`<form id="plan-form"><label class="field"><span>Дисциплина</span><select name="subjectId">${catalog.semesters.map(sem=>`<optgroup label="${sem.id} семестр">${catalog.subjects.filter(s=>s.semester===sem.id).map(s=>`<option value="${s.id}" ${s.id===planDraft.subjectId?'selected':''}>${escape(s.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>${field('День подготовки','date',planDraft.date,'date',`min="${today()}" required`)}${btn('Сохранить занятие','save-plan','type="submit"')}</form>`);}
function notificationsPage() {shell('Уведомления',`${!state.notificationsRead?btn('Прочитать все','read-notifications','','secondary'):''}${state.applicationSubmitted?row('Заявление принято',`На согласовании\n${dateText(state.applicationSubmitted)}`,'application','','file'):''}${state.subscriptionSubmitted?row('Заявление на Зачётку Плюс',`На согласовании\n${dateText(state.subscriptionSubmitted)}`,'subscription','','star'):''}${state.results.slice(0,10).map(r=>row('Тест завершён',`${subjectById.get(r.subjectId).title}\n${Math.round(100*r.correct/r.ids.length)}%`,'result',`data-id="${r.id}"`,'chart')).join('')}${!state.applicationSubmitted&&!state.subscriptionSubmitted&&!state.results.length?panel('<p class="caption">Новых событий пока нет.</p>'):''}`);}
function subscriptionPage() {
  const price=priceFor('details:'+routeKey()+':'+(currentOffer?.[1]||0));
  shell('Зачётка Плюс',`<div class="hero">${icon('star')}<h2>Подготовка без ограничений</h2><div class="metric">${price} ₽<span class="price-period"> / месяц</span></div></div>${row('Все дисциплины','Восемь семестров','','','books')}${row('Подробный разбор','Объяснения к каждому ответу','','','file')}${row('Неограниченное повторение','Подготовка в своём темпе','','','repeat')}<div class="space"></div>${state.subscriptionSubmitted?`${panel(`<h3>Заявление на согласовании</h3><p class="caption">Подано ${dateText(state.subscriptionSubmitted)}</p>`)}${btn('Проверить статус','subapproval','','secondary')}`:btn('Оформить подписку','checkout')}`);
}
function checkoutPage() {
  const price=priceFor('checkout:'+routeKey()+':'+(currentOffer?.[1]||0));
  shell('Оформление подписки',`<p class="checkout-price">Зачётка Плюс<br><strong>${price} ₽ / месяц</strong></p>${row('Условия подключения','Порядок рассмотрения заявления и предоставления доступа','terms','','file')}<label class="check-line"><input id="checkout-agreed" type="checkbox" ${checkoutAgreed?'checked':''}>Ознакомлен с условиями подключения</label><div class="space"></div>${btn('Передать на согласование','submit-subscription',checkoutAgreed?'':'disabled')}`);
}
function termsPage() {
  shell('Условия подключения',`<article class="terms-document">${interfaceContent.terms.map(section=>`<section><h2>${escape(section.title)}</h2>${section.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}</section>`).join('')}</article><div class="space"></div>${btn('Ознакомлен с условиями','accept-terms')}`);
}

function subapprovalPage() {shell('Согласование подписки',`${panel(`<h2>Заявление на согласовании</h2><p class="caption">Подано ${dateText(state.subscriptionSubmitted)}</p>`)}${stageList(['Проверка заявления','Уточнение тарифа','Проверка комплектности сведений','Согласование расчётного периода','Активация доступа'])}<div class="space"></div><div class="stack">${btn('Проверить статус','subscription-status','','secondary')}${btn('Вернуться к подготовке','tab','data-id="home"')}</div>`);}
function editorPage() {const qs=questionsFor(route.id);shell('Редактор вопросов',`<p class="caption">${escape(subjectById.get(route.id).title)}</p>${qs.map(q=>row(q.text,q.options.find(o=>o.is_correct).text,'edit',`data-id="${q.id}"`,'edit')).join('')}`);}
function editPage() {editing||=structuredClone(question(route.id));shell('Редактор вопроса',`<form id="editor-form"><label class="field"><span>Вопрос</span><textarea name="text" required>${escape(editing.text)}</textarea></label>${editing.options.map((o,i)=>field(`Вариант ${String.fromCharCode(1040+i)}`,`option-${i}`,o.text,'text','required')).join('')}<label class="field"><span>Правильный ответ</span><select name="correct">${editing.options.map((o,i)=>`<option value="${i}" ${o.is_correct?'selected':''}>Вариант ${String.fromCharCode(1040+i)}</option>`).join('')}</select></label><label class="field"><span>Пояснение</span><textarea name="explanation" required>${escape(editing.explanation)}</textarea></label>${btn('Сохранить вопрос','save-question','type="submit"')}${state.overrides[editing.id]?`<div class="space"></div>${btn('Восстановить исходный вопрос','reset-question','','secondary')}`:''}</form>`);}
function render(reverse=false) {
  const screens={welcome:splashPage,register:registrationPage,home:homePage,subject:subjectPage,quiz:quizPage,result:resultPage,review:reviewPage,mistakes:mistakesPage,transcript:transcriptPage,profile:profilePage,settings:settingsPage,documents:documentsPage,document:documentPage,application:applicationPage,plan:planPage,'add-plan':addPlanPage,notifications:notificationsPage,subscription:subscriptionPage,checkout:checkoutPage,terms:termsPage,subapproval:subapprovalPage,editor:editorPage,edit:editPage};
  (screens[route.name]||homePage)();if(reverse)$('#page').classList.add('reverse');document.title=($('#page h1')?.textContent||'Зачётка');
}
function openOffer(step,continuation) {currentOffer=[offers[step][0],priceFor('onboarding-popup:'+step,offers[step][1]+10)];offerContinue=continuation;showModal(currentOffer[0],`<div class="metric">${currentOffer[1]} ₽ <span class="caption">/ месяц</span></div><div class="stack">${btn('Подключить доступ','buy-offer')}${btn('Продолжить','continue-offer','','secondary')}</div>`);}
function captureRegistration() {const form=$('#registration-form');if(!form.reportValidity())return false;const f=new FormData(form);for(const k of ['name','group','email']){if(!String(f.get(k)).trim()){toast('Заполните все поля');return false;}registration[k]=String(f.get(k)).trim();}return true;}
document.addEventListener('submit',e=>{
 e.preventDefault();const form=e.target;if(!form.reportValidity())return;const f=new FormData(form);
 if(form.id==='registration-form'){if(captureRegistration())openOffer(0,nextStep);}
 if(form.id==='settings-form'){
  const phone=String(f.get('phone'));if(phone.replace(/\D/g,'').length<10){toast('Проверьте номер телефона');return;}
  for(const k of ['name','group','email','phone'])if(!String(f.get(k)).trim()){toast('Заполните все поля');return;}
  state.profile=Object.fromEntries(f);settings=null;save();back();toast('Профиль сохранён');
 }
 if(form.id==='plan-form'){const subjectId=String(f.get('subjectId')),date=String(f.get('date'));if(!subjectById.has(subjectId)||date<today()){toast('Проверьте дату');return;}state.plan=state.plan.filter(p=>p.subjectId!==subjectId);state.plan.push({subjectId,date,done:false});planDraft=null;save();back();toast('Занятие добавлено');}
 if(form.id==='editor-form'){
  const q=structuredClone(editing);q.text=String(f.get('text')).trim();q.explanation=String(f.get('explanation')).trim();q.options=q.options.map((o,i)=>({...o,text:String(f.get('option-'+i)).trim(),is_correct:i===Number(f.get('correct'))}));
  if(!q.text||!q.explanation||q.options.some(o=>!o.text)){toast('Заполните все поля');return;}
  state.overrides[q.id]=q;delete state.answers[q.id];if(state.draft?.ids.includes(q.id))state.draft=null;save();editing=null;back();toast('Вопрос сохранён');
 }
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.name==='password'){password=t.value;$('#password-rules').innerHTML=rulesHTML();$('[data-action="next-onboarding"]').disabled=!passwordChecks(password).every(Boolean);}
 if(t.id==='search') {search=t.value;const list=catalog.subjects.filter(s=>s.semester===state.semester&&s.title.toLowerCase().includes(search.toLowerCase()));$('#subject-list').innerHTML=list.map(subjectRow).join('')||'<div class="empty">Дисциплина не найдена. Попробуйте другое название.</div>';}
 if(t.closest('#settings-form'))settings={...settings,[t.name]:t.value};
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='checkout-agreed'){checkoutAgreed=t.checked;$('[data-action="submit-subscription"]').disabled=!t.checked;}
 if(t.id==='document-file'||t.id==='camera-file'){
  const file=t.files?.[0];if(!file)return;
  if(file.size>20*1024*1024){toast('Выберите файл размером до 20 МБ');return;}
  if(!/\.(pdf|jpe?g|png|heic|heif)$/i.test(file.name)){toast('Выберите PDF, JPG или PNG');return;}
  state.documents[documents[route.id][0]]={name:file.name,bytes:file.size};save();render();toast('Документ прикреплён');
 }
});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-action]');if(!t||t.disabled)return;const a=t.dataset.action,id=t.dataset.id;
 if(['submit-registration','save-settings','save-plan','save-question'].includes(a))return;
 if(a==='begin'){registration={...state.profile};go('register',{step:0});}
 else if(a==='back')back();
 else if(a==='tab')go(id,{},true);
 else if(a==='semester'){state.semester=Number(id);save();render();maybePromotion();}
 else if(a==='next-onboarding'){if(route.step===4&&!passwordChecks(password).every(Boolean))return;openOffer(route.step,nextStep);}
 else if(a==='offer')openOffer(Number(t.dataset.step),null);
 else if(a==='open-promotion'){currentOffer=['Зачётка Плюс',priceFor('banner:'+t.dataset.key)];go('subscription');}
 else if(a==='terms')go('terms');
 else if(a==='accept-terms'){checkoutAgreed=true;back();}
 else if(a==='continue-offer'){const fn=offerContinue;offerContinue=null;closeModal();fn?.();}
 else if(a==='buy-offer'){offerContinue=null;go('subscription');}
 else if(a==='close-modal')closeModal();
 else if(a==='random-phone'){let n=Array.from({length:10},()=>Math.floor(Math.random()*10)).join('');registration.phone=`+7 (${n.slice(0,3)}) ${n.slice(3,6)}-${n.slice(6,8)}-${n.slice(8)}`;$('#phone-display').textContent=registration.phone;}
 else if(a==='calendar-day'){const [y,m]=registration.birthday.split('-').map(Number);registration.birthday=dateISO(y,m,Number(id));render();}
 else if(a==='calendar-month'){let[y,m]=registration.birthday.split('-').map(Number);if(m===12){m=1;y++;}else m++;registration.birthday=dateISO(y,m,1);render();}
 else if(a==='new-password-task'){newChallenge();render();}
 else if(a==='open-doc'){activeDoc=Number(id);go('document',{id:activeDoc});}
 else if(a==='pick-file')$('#document-file').click();
 else if(a==='pick-camera')$('#camera-file').click();
 else if(a==='remove-doc'){delete state.documents[documents[Number(id)][0]];save();render();}
 else if(a==='subject')go('subject',{id});
 else if(a==='start-quiz')startQuiz(id,t.dataset.mode,t.dataset.set);
 else if(a==='confirm-new-quiz'){state.draft=null;closeModal();startQuiz(id,t.dataset.mode,t.dataset.set);}
 else if(a==='resume'){closeModal();go('quiz');}
 else if(a==='answer'){
  const s=state.draft,q=question(s.ids[s.index]);if(s.mode!=='assessment'&&s.answers[q.id])return;
  if(!q.options.some(o=>o.id===id))return;s.answers[q.id]=id;save();const scroll=window.scrollY;render();window.scrollTo(0,scroll);
 }
 else if(a==='next-question'){const s=state.draft;if(!s?.answers[s.ids[s.index]])return;if(s.index===s.ids.length-1)finishQuiz();else{s.index++;save();render();window.scrollTo(0,0);maybePromotion('question');}}
 else if(a==='previous-question'){if(state.draft.index>0){state.draft.index--;save();render();window.scrollTo(0,0);}}
 else if(a==='result')go('result',{id});
 else if(a==='review')go('review',{id});
 else if(a==='subject-mistakes')go('mistakes',{id});
 else if(a==='all-mistakes')go('mistakes');
 else if(a==='stats-semester'){statsSemester=Number(id);render();}
 else if(a==='settings'){settings=null;go('settings');}
 else if(a==='documents')go('documents');
 else if(a==='application')go('application');
 else if(a==='open-plan')go('plan');
 else if(a==='add-plan'){planDraft=null;go('add-plan');}
 else if(a==='toggle-plan'){const p=state.plan.find(p=>p.subjectId===id);p.done=t.checked;save();}
 else if(a==='delete-plan'){state.plan=state.plan.filter(p=>p.subjectId!==id);save();render();}
 else if(a==='notifications')go('notifications');
 else if(a==='read-notifications'){state.notificationsRead=true;save();render();}
 else if(a==='subscription'){currentOffer=null;go('subscription');}
 else if(a==='checkout'){checkoutAgreed=false;go('checkout');}
 else if(a==='submit-subscription'){if(!checkoutAgreed)return;state.subscriptionSubmitted||=new Date().toISOString();state.notificationsRead=false;save();go('subapproval');}
 else if(a==='subapproval')go('subapproval');
 else if(a==='subscription-status')toast('Заявление находится на согласовании');
 else if(a==='editor')go('editor',{id});
 else if(a==='edit'){editing=null;go('edit',{id});}
 else if(a==='reset-question'){delete state.overrides[editing.id];delete state.answers[editing.id];if(state.draft?.ids.includes(editing.id))state.draft=null;editing=null;save();back();toast('Исходный вопрос восстановлен');}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeModal();
 const modal=$('#overlay .sheet');if(e.key==='Tab'&&modal){const fs=modal.querySelectorAll('button:not(:disabled),input,select,textarea');const first=fs[0],last=fs[fs.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
});
$('#overlay').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeModal();});
setInterval(()=>{if(route.name==='quiz'&&state.draft&&!document.hidden&&!$('#overlay').innerHTML){state.draft.elapsedSeconds++;const timer=$('#quiz-timer');if(timer)timer.textContent=formatTime(state.draft.elapsedSeconds);if(state.draft.elapsedSeconds%15===0)save();}},1000);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
render();
})();
