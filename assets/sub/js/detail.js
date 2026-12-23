/* 진료 상세 본문 동작 (홈페이지의 효과를 jQuery 없이 다시 작성) */
(function(){
  var hp = document.querySelector('.hp');
  if(!hp) return;
  var $ = function(s, r){ return Array.prototype.slice.call((r || hp).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) 스크롤 등장 효과
  var pending = $('[data-aos]');
  pending.forEach(function(el){
    el.style.transitionDuration = (el.dataset.aosDuration || 1500) + 'ms';
    if(el.dataset.aosDelay) el.style.transitionDelay = el.dataset.aosDelay + 'ms';
  });
  // 등장 전 아래로 밀린 거리(100px)를 빼고 원래 자리로 계산
  function reveal(){
    var vh = window.innerHeight;
    pending = pending.filter(function(el){
      var shift = /^fade-up/.test(el.dataset.aos) ? 100 : 0;
      if(el.getBoundingClientRect().top - shift < vh * .95){ el.classList.add('aos-animate'); return false; }
      return true;
    });
  }

  // 2) 화면에 들어오면 콜백
  function onView(el, fn, threshold, repeat){
    if(!el) return;
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){ fn(true, el); if(!repeat) io.disconnect(); }
        else if(repeat) fn(false, el);
      });
    }, { threshold: threshold || 0 });
    io.observe(el);
  }

  // 숫자 올라가는 효과
  function countUp(el, ms){
    var raw = el.textContent.trim(), end = parseInt(raw.replace(/,/g, ''), 10);
    if(reduce || isNaN(end)) return;
    onView(el, function(){
      var t0 = null;
      requestAnimationFrame(function step(t){
        t0 = t0 || t;
        var p = Math.min((t - t0) / ms, 1);
        el.textContent = p < 1 ? Math.round(end * p).toLocaleString('en-US') : raw;
        if(p < 1) requestAnimationFrame(step);
      });
    });
  }
  $('.numbox .one, .numbox .two').forEach(function(el){ countUp(el, 1000); });
  $('.counter').forEach(function(el){ countUp(el, 1500); });

  // 스크롤 위치에 따라 .on 토글
  var toggles = [];
  if(hp.querySelector('.presbyopia')) toggles.push([hp.querySelector('.con1'), hp.querySelector('.con1'), .7]);
  if(hp.querySelector('.con5 .m-box')) toggles.push([hp.querySelector('.con5'), hp.querySelector('.con5 .m-box'), .6]);
  function toggleOn(){
    toggles.forEach(function(t){ t[0].classList.toggle('on', t[1].getBoundingClientRect().top < window.innerHeight * t[2]); });
  }

  var tick = false;
  function onScroll(){ if(!tick){ tick = true; requestAnimationFrame(function(){ tick = false; reveal(); toggleOn(); }); } }
  window.addEventListener('scroll', onScroll, { passive:true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- 뉴스마일프로 ---------- */
  // 이미지가 차례로 나타남
  function sequence(imgs, gap){
    imgs.forEach(function(img, i){ setTimeout(function(){ img.classList.add('active'); }, i * gap); });
  }
  onView(hp.querySelector('.pro .sec10 .cont_box'), function(v, el){ el.classList.add('active'); }, .2);
  onView(hp.querySelector('.pro .scroll_ani'), function(v, el){
    el.classList.add('active');
    sequence($(window.innerWidth < 768 ? 'img.m' : 'img.pc', el), 1000);
  }, .2);
  onView(hp.querySelector('.pro .sec04_01'), function(v, el){ sequence($('.slide', el), 500); }, .3);
  onView(hp.querySelector('.pro .sec06_01 .title_area'), function(v, el){
    $('.ani_load', el).forEach(function(x){ x.classList.add('ani_view'); });
  }, .3);

  // 화면 밖 영상은 멈춰 둠
  $('video').forEach(function(v){
    onView(v, function(vis){ if(vis){ var p = v.play(); if(p) p.catch(function(){}); } else v.pause(); }, .05, true);
  });

  /* ---------- 노안·백내장 ---------- */
  $('.presbyopia .con3 ul li').forEach(function(li){
    li.addEventListener('click', function(){ li.classList.toggle('mobile'); });
  });
  var time = hp.querySelector('.presbyopia .top .time');
  if(time){
    var cell = ['.hour', '.minute', '.second', '.millisecond'].map(function(c){ return time.querySelector(c + ' p'); });
    setInterval(function(){
      var n = new Date();
      [n.getHours(), n.getMinutes(), n.getSeconds(), Math.floor(n.getMilliseconds() / 10)].forEach(function(x, i){ cell[i].textContent = x; });
    }, 40);
  }

  /* ---------- 안내렌즈삽입술 ---------- */
  // 첫 화면: 스크롤하면 렌즈가 커졌다가 다음 문구가 나타남 (PC)
  if(hp.querySelector('.evo-clippath') && window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(min-width:768px)', function(){
      gsap.timeline({ scrollTrigger:{ trigger:'.evo-clippath', start:'top top', end:'+=2000', pin:true, scrub:true } })
        .to('.evo-clip', { scale:2, duration:5 })
        .to('.textbox1', { opacity:0, duration:1 })
        .to('.evo-clip', { scale:1, duration:5 })
        .to('.evo-clip', { clipPath:'none', duration:.2 })
        .to('.evo-clip', { position:'absolute', duration:.2 })
        .to('.evo-clip2', { opacity:1, duration:3 })
        .to('.textbox2', { opacity:1, duration:3 });
    });
  }
  // 특징 슬라이드 (자동 넘김)
  var big = $('.con3 .l-box .swiper-slide'), small = $('.con3 .s-box .swiper-slide'), pag = hp.querySelector('.con3 .pagination');
  if(big.length && pag){
    var cur = 0, timer = null;
    var dots = big.map(function(_, i){
      var b = document.createElement('span');
      b.className = 'swiper-pagination-bullet'; b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.setAttribute('aria-label', (i + 1) + '번째 특징');
      function sel(){ go(i); start(); }
      b.addEventListener('click', sel);
      b.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sel(); } });
      pag.appendChild(b); return b;
    });
    var go = function(i){
      cur = (i + big.length) % big.length;
      [big, small].forEach(function(g){ g.forEach(function(s, k){ s.classList.toggle('swiper-slide-active', k === cur); }); });
      dots.forEach(function(d, k){ d.classList.toggle('swiper-pagination-bullet-active', k === cur); });
    };
    var start = function(){ clearInterval(timer); if(!reduce) timer = setInterval(function(){ go(cur + 1); }, 3500); };
    var box = hp.querySelector('.con3 .l-box'), sx = null;
    box.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, { passive:true });
    box.addEventListener('touchend', function(e){
      if(sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if(Math.abs(dx) > 40){ go(cur + (dx < 0 ? 1 : -1)); start(); }
    });
    go(0); start();
  }
  // 효과 목록: PC는 마우스 올리면, 모바일은 누르면 설명이 열림
  var touch = !window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  $('.mouseover-list > ul > li').forEach(function(li, _, all){
    if(touch){
      li.addEventListener('click', function(){ all.forEach(function(x){ x.classList.toggle('on', x === li && !li.classList.contains('on')); }); });
    } else {
      var img = li.querySelector('img');
      li.addEventListener('mouseenter', function(){ li.classList.add('on'); if(window.gsap) gsap.to(img, { autoAlpha:1 }); });
      li.addEventListener('mouseleave', function(){ li.classList.remove('on'); if(window.gsap) gsap.to(img, { autoAlpha:0 }); });
      li.addEventListener('mousemove', function(e){ if(window.gsap) gsap.set(img, { x:e.clientX - li.getBoundingClientRect().left }); });
    }
  });
})();
