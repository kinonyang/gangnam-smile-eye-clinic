/* 랜딩페이지(index_31.html)와 같은 공통 동작: GNB, 상담폼, 모달, 맨 위로 버튼, 하단 고정바 */
  var smoother = null; // 상세페이지는 브라우저 기본 스크롤 사용
  // 특정 섹션으로 스크롤 (헤더 버튼 등에서 사용) — ScrollSmoother가 있으면 그걸로, 없으면 네이티브로 폴백
  function scrollToSection(id){
    var target = document.getElementById(id);
    if(!target) return;
    if(smoother){
      smoother.scrollTo(target, true, 'top top');
    } else {
      target.scrollIntoView({ behavior:'smooth' });
    }
  }

  // 페이지 내 #앵커 링크(예: 로고 -> #top)도 ScrollSmoother를 통해 부드럽게 이동
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href^="#"]');
    if(!a) return;
    var id = a.getAttribute('href').slice(1);
    if(!id) return;
    var target = document.getElementById(id);
    if(!target) return;
    e.preventDefault();
    if(smoother){
      smoother.scrollTo(target, true, 'top top');
    } else {
      target.scrollIntoView({ behavior:'smooth' });
    }
  });
  // Privacy consent modal
  var privacyModal = document.getElementById('privacyModal');

  function openPrivacyModal(e){
    if(e){ e.preventDefault(); }
    if(!privacyModal) return false;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    privacyModal.classList.add('is-open');
    return false;
  }

  function closePrivacyModal(){
    if(!privacyModal) return;
    privacyModal.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  if(privacyModal){
    privacyModal.addEventListener('click', function(e){
      if(e.target === privacyModal){ closePrivacyModal(); }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && privacyModal.classList.contains('is-open')){ closePrivacyModal(); }
    });
  }

  // Consult success modal
  var successModal = document.getElementById('successModal');

  function openSuccessModal(){
    if(!successModal) return;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    successModal.classList.add('is-open');
  }

  function closeSuccessModal(){
    if(!successModal) return;
    successModal.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  if(successModal){
    successModal.addEventListener('click', function(e){
      if(e.target === successModal){ closeSuccessModal(); }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && successModal.classList.contains('is-open')){ closeSuccessModal(); }
    });
  }

  function handleConsultSubmit(e){
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    if(!name){ return false; }
    form.reset();
    openSuccessModal();
    return false;
  }

  // GNB: opacity increases on scroll (20% -> 60%); logo swaps to white
  // whenever the header is currently overlapping a dark-background section.
  (function(){
    const header = document.querySelector('.site-header');
    const logo = header ? header.querySelector('.brand-logo') : null;
    if(!header || !logo) return;

    const SCROLL_THRESHOLD = 10;
    const LOGO_LIGHT = 'assets/logo.svg';
    const LOGO_WHITE = 'assets/logo-white.svg';
    const darkSections = Array.from(document.querySelectorAll('[data-header-theme="dark"]'));

    let ticking = false;

    function updateHeader(){
      ticking = false;
      const headerHeight = header.offsetHeight;

      // 1) scroll-based opacity
      header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);

      // 2) background-darkness-based logo color
      const onDark = darkSections.some(sec => {
        const r = sec.getBoundingClientRect();
        return r.top < headerHeight && r.bottom > 0;
      });
      if(header.classList.contains('on-dark') !== onDark){
        header.classList.toggle('on-dark', onDark);
        logo.src = onDark ? LOGO_WHITE : LOGO_LIGHT;
      }
    }

    function onScroll(){
      if(!ticking){
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }

    updateHeader();
    window.addEventListener('scroll', onScroll, { passive:true });
    window.addEventListener('resize', updateHeader);
  })();

  // Top button: show after scrolling down, click to scroll to top
  (function(){
    const btnTop = document.getElementById('btnTop');
    if(!btnTop) return;
    const SHOW_AFTER = 400;

    function toggleBtnTop(){
      btnTop.classList.toggle('is-visible', window.scrollY > SHOW_AFTER);
    }

    btnTop.addEventListener('click', function(){
      if(smoother){
        smoother.scrollTo(0, true);
      } else {
        window.scrollTo({ top:0, behavior:'smooth' });
      }
    });

    toggleBtnTop();
    window.addEventListener('scroll', toggleBtnTop, { passive:true });
  })();

  // Scroll reveal: elements fade in + slide up from below as they enter the viewport
  (function(){
    const els = Array.from(document.querySelectorAll('.reveal-up'));
    if(!els.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion){
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }

    // Stagger elements that share a data-reveal-group so grids/rows cascade in naturally
    const groups = {};
    els.forEach(el => {
      const key = el.dataset.revealGroup;
      if(!key) return;
      (groups[key] = groups[key] || []).push(el);
    });
    Object.values(groups).forEach(group => {
      group.forEach((el, i) => { el.style.transitionDelay = (i * 0.12) + 's'; });
    });

    if(!('IntersectionObserver' in window)){
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    els.forEach(el => io.observe(el));
  })();

  // Final reservation heading: split into characters and slide them up into place
  // the first time it scrolls into view (plays once — no infinite looping on a landing page).
  (function(){
    const heading = document.getElementById('reservationHeading');
    if(!heading) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function wrapChars(root){
      const frag = document.createDocumentFragment();
      Array.from(root.childNodes).forEach(node => {
        if(node.nodeType === Node.TEXT_NODE){
          Array.from(node.textContent).forEach(ch => {
            const span = document.createElement('span');
            span.className = 'char-reveal';
            span.textContent = ch;
            frag.appendChild(span);
          });
        } else {
          frag.appendChild(node.cloneNode(true));
        }
      });
      root.innerHTML = '';
      root.appendChild(frag);
    }

    wrapChars(heading);
    const chars = Array.from(heading.querySelectorAll('.char-reveal'));

    if(reduceMotion){
      chars.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
      return;
    }

    if(!('IntersectionObserver' in window)){
      chars.forEach((el, i) => {
        el.style.animationDelay = (i * 0.04) + 's';
        el.classList.add('play');
      });
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          chars.forEach((el, i) => {
            el.style.animationDelay = (i * 0.04) + 's';
            el.classList.add('play');
          });
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    io.observe(heading);
  })();

  // 하단 고정바: 첫 상담 카드를 지나면 보이고, 맨 아래 상담신청 섹션이 화면에 들어오면 숨김
  (function(){
    const bar = document.getElementById('quickbar');
    if(!bar) return;
    const first = document.getElementById('consult');
    const last = document.getElementById('reservation');
    let ticking = false, lastShow = null;
    const header = document.querySelector('.site-header');
    function update(){
      ticking = false;
      const vh = window.innerHeight;
      const passedFirst = first ? first.getBoundingClientRect().bottom < 0 : window.scrollY > vh * .5;
      const atLast = last ? last.getBoundingClientRect().top < vh * .85 : false;
      const show = passedFirst && !atLast;
      if(show === lastShow) return;   // 상태가 바뀔 때만 DOM 변경
      lastShow = show;
      bar.classList.toggle('is-visible', show);
      document.body.classList.toggle('has-quickbar', show);
      // 하단 고정바가 떠 있으면 GNB 숨김, 없으면 GNB 표시
      if(header) header.classList.toggle('is-hidden', show);
    }
    function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive:true });
    window.addEventListener('resize', onScroll);
    if(window.smoother && window.gsap) gsap.ticker.add(update);   // PC(ScrollSmoother 사용 시)만 매 프레임 갱신
    update();
  })();


