document.addEventListener('DOMContentLoaded',function(){
  var nav=document.querySelector('.nav-links');
  var burger=document.querySelector('.burger');
  if(burger&&nav){
    burger.addEventListener('click',function(){
      nav.classList.toggle('open');
      burger.setAttribute('aria-expanded',nav.classList.contains('open')?'true':'false');
    });
    nav.addEventListener('click',function(e){
      if(e.target.tagName==='A'){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');}
    });
  }
  var rev=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:0.1});
    rev.forEach(function(r){io.observe(r);});
  }else{
    rev.forEach(function(r){r.classList.add('in');});
  }
});