/* Данные демо-сайта: меню, настройки, заявки (хранятся в localStorage браузера) */
(function(){
  var MENU_KEY='vm_menu_v1', SET_KEY='vm_settings_v1', BOOK_KEY='vm_bookings_v1';

  var DEFAULT_MENU=[
    {id:'burgers', title:'Бургеры', items:[
      {name:'Чизбургер', desc:'бифштекс, чеддер, барбекю, горчичный соус', price:480},
      {name:'Кимчи', desc:'бифштекс, чеддер, кимчи', price:580},
      {name:'Рояль', desc:'бифштекс, чеддер, бекон, помидор', price:580},
      {name:'Ультрачиз', desc:'бифштекс ×2, очень много чеддера, бекон', price:630},
      {name:'Медовая курочка', desc:'хрустящее филе, салат, острый мед', price:580}
    ]},
    {id:'taco', title:'Тако', items:[
      {name:'Аль Пастор', desc:'маринованная свинина, чипотле, ананас', price:420},
      {name:'Эль Полло', desc:'бедро цыпленка, трюфельный айоли, салат', price:420},
      {name:'Де Камарон', desc:'креветки, карри, вяленые томаты', price:420},
      {name:'Карне Пикада', desc:'рубленая говядина, барбекю, чеддер', price:420}
    ]},
    {id:'noodles', title:'Лапша', items:[
      {name:'Хияши Эби Рамен', desc:'холодный сёю рамен с креветками и свежими овощами', price:550},
      {name:'Удон с рубленой говядиной', desc:'жареный удон с говядиной и паприкой', price:550},
      {name:'Удон с креветками', desc:'креветки, соус пад-тай, ростки сои, арахис', price:590},
      {name:'Удон с цыпленком', desc:'цыпленок с вертела, яйцо адзитама, соус тонкацу', price:520}
    ]},
    {id:'snacks', title:'Закуски', items:[
      {name:'Жареный чеддер', desc:'со сметаной и острым медом', price:390},
      {name:'Картофель фри', desc:'', price:270},
      {name:'Батат фри', desc:'добавь любимый соус', price:370},
      {name:'Начос с гуакамоле', desc:'', price:300},
      {name:'Байтсы куриные', desc:'филе цыпленка в панировке со сладким чили и кунжутом', price:400},
      {name:'Хрустящие куриные крылья', desc:'соус шрирача / блючиз / сырный', price:400},
      {name:'Картошка биф', desc:'рубленая говядина, чеддер, барбекю', price:490},
      {name:'Картошка с курицей', desc:'бедро цыпленка, овощи, карри, ранч', price:490}
    ]},
    {id:'salads', title:'Салаты', items:[
      {name:'Салат с креветками', desc:'хрустящий салат, креветки, огурец, ореховый соус', price:520},
      {name:'Тако-салат с цыпленком', desc:'хрустящий салат, цыпленок с вертела, бекон, соус ранч, начос', price:520}
    ]},
    {id:'desserts', title:'Десерты', items:[
      {name:'Себастьян', desc:'чизкейк Сан-Себастьян', price:450}
    ]}
  ];

  var DEFAULT_SETTINGS={
    name:'Вечно молодой',
    tagline:'бар · Самара',
    phone:'+7 (937) 187-26-20',
    phoneHref:'+79371872620',
    address:'Самара, Ленинградская ул., 77',
    hours:'Ежедневно · до 02:00',
    rating:'4,8',
    reviews:'1176'
  };

  var mem={}; /* fallback, если localStorage недоступен */
  function read(key, def){
    try{ var raw=localStorage.getItem(key); if(raw){return JSON.parse(raw);} }
    catch(e){ if(mem[key]) return mem[key]; }
    return def;
  }
  function write(key, val){
    try{ localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch(e){ mem[key]=val; return false; }
  }

  var API={
    getMenu:function(){ return read(MENU_KEY, JSON.parse(JSON.stringify(DEFAULT_MENU))); },
    setMenu:function(m){ return write(MENU_KEY, m); },
    resetMenu:function(){ try{localStorage.removeItem(MENU_KEY);}catch(e){} mem[MENU_KEY]=null; },
    getSettings:function(){ var s=read(SET_KEY, {}); return Object.assign({}, DEFAULT_SETTINGS, s); },
    setSettings:function(s){ return write(SET_KEY, s); },
    getBookings:function(){ return read(BOOK_KEY, []); },
    addBooking:function(b){ var a=read(BOOK_KEY, []); a.unshift(b); return write(BOOK_KEY, a); },
    delBooking:function(i){ var a=read(BOOK_KEY, []); a.splice(i,1); return write(BOOK_KEY, a); },
    clearBookings:function(){ return write(BOOK_KEY, []); },
    storageOk:function(){ try{ localStorage.setItem('__t','1'); localStorage.removeItem('__t'); return true; }catch(e){ return false; } }
  };

  /* подстановка настроек в разметку: элементы с data-vm="phone" и т.п. */
  function applySettings(){
    var s=API.getSettings();
    document.querySelectorAll('[data-vm]').forEach(function(el){
      var k=el.getAttribute('data-vm');
      if(s[k]!==undefined && s[k]!=='') el.textContent=s[k];
    });
    document.querySelectorAll('[data-vm-href]').forEach(function(el){
      var k=el.getAttribute('data-vm-href');
      if(k==='phone'){ el.setAttribute('href','tel:'+s.phoneHref); }
    });
  }

  window.VM=API;
  document.addEventListener('DOMContentLoaded',function(){
    applySettings();
    if(API.enabled()){ API.refreshSettingsFromApi(); }
  });

  /* ── API бота (если задан window.VM_API_BASE) ── */
  function apiBase(){ return (typeof window.VM_API_BASE==='string' && window.VM_API_BASE) ? window.VM_API_BASE.replace(/\/$/,'') : ''; }
  API.enabled=function(){ return !!apiBase(); };

  API.apiMenu=async function(){
    if(!apiBase()) return null;
    try{ var r=await fetch(apiBase()+'/api/menu',{cache:'no-store'}); if(!r.ok) return null; var m=await r.json(); return Array.isArray(m)?m:null; }catch(e){ return null; }
  };
  API.apiSettings=async function(){
    if(!apiBase()) return null;
    try{ var r=await fetch(apiBase()+'/api/settings',{cache:'no-store'}); if(!r.ok) return null; return await r.json(); }catch(e){ return null; }
  };
  API.apiOrder=async function(data){
    if(!apiBase()) return false;
    try{ var r=await fetch(apiBase()+'/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}); return r.ok; }catch(e){ return false; }
  };
  /* если API доступен — подменяем настройки на серверные */
  API.refreshSettingsFromApi=async function(){
    var s=await API.apiSettings();
    if(s){ Object.keys(s).forEach(function(k){ if(s[k]!==undefined) DEFAULT_SETTINGS[k]=s[k]; }); applySettings(); }
    return s;
  };
})();