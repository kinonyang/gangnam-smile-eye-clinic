/* 예약 섹션: 화면에 들어오면 왼쪽 세로선이 시간차를 두고 내려옴 (홈페이지와 같은 효과) */
(function(){
  var section = document.querySelector('.reserve');
  var box = section && section.querySelector('.reserve-lines');
  if(!box) return;
  for(var i = 0; i < 98; i++){
    var line = document.createElement('span');
    line.style.transitionDuration = (2 + (i % 10) * .2) + 's';
    box.appendChild(line);
  }
  if(!('IntersectionObserver' in window)){ section.classList.add('is-drawn'); return; }
  new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.intersectionRatio >= .15) section.classList.add('is-drawn');
      else if(!e.isIntersecting && e.boundingClientRect.top > 0) section.classList.remove('is-drawn'); // 위로 벗어나면 다음에 다시 재생
    });
  }, { threshold:[0, .15] }).observe(section);
})();
