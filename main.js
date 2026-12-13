document.addEventListener('DOMContentLoaded',function(){
  var nav=document.querySelector('.nav');
  var burger=document.querySelector('.burger');
  if(burger&&nav){
    burger.addEventListener('click',function(){
      nav.classList.toggle('open');
      burger.setAttribute('aria-expanded',nav.classList.contains('open')?'true':'false');
    });
    nav.addEventListener('click',function(e){
      if(e.target.tagName==='A'&&nav.classList.contains('open')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');}
    });
  }
});