(() => {
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const progressFill = document.getElementById('progressFill');
  const navLinks = document.querySelectorAll('[data-nav]');
  const backToTopBtn = document.getElementById('backToTop');

  /* ---------- Explore button: centered between hero headline and info bar ---------- */
  const hero = document.querySelector('.hero');
  const heroHeadline = document.querySelector('.hero-headline');
  const heroExplore = document.getElementById('heroExplore');
  const heroInfobar = document.getElementById('heroInfobar');
  function positionHeroExplore() {
    if (!hero || !heroHeadline || !heroExplore || !heroInfobar) return;
    const heroTop = hero.getBoundingClientRect().top;
    const headlineBottom = heroHeadline.getBoundingClientRect().bottom - heroTop;
    const infobarTop = heroInfobar.getBoundingClientRect().top - heroTop;
    const exploreHeight = heroExplore.offsetHeight;
    const midpoint = headlineBottom + (infobarTop - headlineBottom) / 2;
    heroExplore.style.top = Math.max(0, midpoint - exploreHeight / 2) + 'px';
  }
  positionHeroExplore();
  window.addEventListener('resize', positionHeroExplore);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(positionHeroExplore);
  }
  // Re-measure after the reveal-on-scroll transform (translateY) settles,
  // since measuring mid-transition bakes in a stale offset.
  [heroHeadline, heroExplore, heroInfobar].forEach(el => {
    if (el) el.addEventListener('transitionend', positionHeroExplore);
  });
  setTimeout(positionHeroExplore, 1200);

  /* ---------- River divider: fades in smoothly as it scrolls into view ---------- */
  const riverDivider = document.getElementById('riverDivider');
  const riverImg = document.getElementById('riverImg');
  if (riverDivider && riverImg) {
    function updateRiver() {
      const rect = riverDivider.getBoundingClientRect();
      const vh = window.innerHeight;
      let progress = (vh - rect.top) / (vh + rect.height);
      progress = Math.min(1, Math.max(0, progress));
      riverImg.style.opacity = progress * 0.5;
    }
    updateRiver();
    window.addEventListener('scroll', updateRiver, { passive: true });
    window.addEventListener('resize', updateRiver);
  }

  /* ---------- River caption: types in once the divider is in view ---------- */
  const riverCaptionClip = document.getElementById('riverCaptionClip');
  const riverCaption = document.getElementById('riverCaption');
  if (riverCaptionClip && riverCaption) {
    function fitCaptionSize() {
      const containerWidth = riverDivider.clientWidth;
      const targetWidth = Math.min(containerWidth * 0.86, 1116) * 0.9;
      riverCaption.style.fontSize = '16px';
      const baseWidth = riverCaption.scrollWidth;
      const newSize = Math.max(16, 16 * (targetWidth / baseWidth));
      riverCaption.style.fontSize = newSize + 'px';
    }
    function measureCaption() {
      fitCaptionSize();
      riverCaptionClip.style.setProperty('--caption-w', riverCaption.scrollWidth + 'px');
    }
    measureCaption();
    window.addEventListener('resize', measureCaption);
    const captionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          measureCaption();
          riverCaptionClip.classList.add('is-typing');
          captionObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    captionObserver.observe(riverCaptionClip);
  }

  /* ---------- Header scroll state + scroll progress ---------- */
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > window.innerHeight * 0.8);

    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? (y / scrollable) * 100 : 0;
    progressFill.style.width = pct + '%';
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  navToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('is-open');
    header.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  mainNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mainNav.classList.remove('is-open');
      header.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Reveal-on-scroll ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  // Safety net: a fast scroll (Page Down, trackpad flick) can move an element
  // from "below the fold" to "above the fold" between frames, so the
  // IntersectionObserver never sees it intersect and it stays hidden forever.
  // Catch anything that has already been scrolled past and reveal it instantly.
  let revealSweepQueued = false;
  function sweepPassedReveals() {
    revealSweepQueued = false;
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        if (rect.bottom < 0) el.classList.add('is-visible');
      }
    });
  }
  document.addEventListener('scroll', () => {
    if (!revealSweepQueued) {
      revealSweepQueued = true;
      requestAnimationFrame(sweepPassedReveals);
    }
  }, { passive: true });

  /* ---------- Scroll-spy active nav link ---------- */
  const navSections = [
    { id: 'hero', href: '#top' },
    { id: 'programme', href: '#dayProgramme' },
    { id: 'venue', href: '#venue' },
    { id: 'media', href: '#media' },
    { id: 'faq', href: '#faq' }
  ];

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const match = navSections.find(s => s.id === entry.target.id);
        if (!match) return;
        navLinks.forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === match.href);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navSections.forEach(s => {
    const el = document.getElementById(s.id);
    if (el) spyObserver.observe(el);
  });

  /* ---------- Hero countdown to opening (2 Apr 2027, Bangkok time UTC+7) ---------- */
  const heroCountdown = document.getElementById('heroCountdown');
  if (heroCountdown) {
    const opening = new Date('2027-04-02T00:00:00+07:00').getTime();
    const cdDays = heroCountdown.querySelector('[data-cd="d"]');
    const cdHours = heroCountdown.querySelector('[data-cd="h"]');
    const cdMins = heroCountdown.querySelector('[data-cd="m"]');
    const cdSecs = heroCountdown.querySelector('[data-cd="s"]');
    function pad(n) { return String(n).padStart(2, '0'); }
    function tickCountdown() {
      const diff = Math.max(opening - Date.now(), 0);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      cdDays.textContent = pad(days);
      cdHours.textContent = pad(hours);
      cdMins.textContent = pad(mins);
      cdSecs.textContent = pad(secs);
    }
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  /* ---------- Count-up stats ---------- */
  const stats = document.querySelectorAll('.stat[data-count]');
  function animateCount(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const numEl = el.querySelector('.stat-num');
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      numEl.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
      else numEl.textContent = target.toLocaleString();
    }
    requestAnimationFrame(tick);
  }
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  stats.forEach(el => statsObserver.observe(el));

  /* ---------- Venue Map: floor plan image + programme by room ---------- */
  const MAP_DAYS = [1, 2];

  // Programme by room, from the 5th MRC International Conference agenda (updated 23 Dec 2026)
  const VENUE_DAYS = {
    1: [
      { room: 'Plenary Hall · Plenary Session', rows: [
        { t: '08:00', s: 'Registration' },
        { t: '09:00', s: 'Welcome Session: Setting the scene cultural performance', p: [
          'Performance from the winner of the Mekong Song Competition'
        ] },
        { t: '09:10', s: 'Welcome and opening remarks', p: [
          'Welcome remarks: Ms. Busadee Santipitaks, Chief Executive Officer, Mekong River Commission Secretariat',
          'Welcome remarks: Mr. Chadchart Sittipunt, Governor of Bangkok',
          'Opening remarks: Chairperson of the Thai National Mekong Committee, Member of the MRC Council for Thailand'
        ] },
        { t: '09:35', s: 'Conference Objective and Structure', p: [
          'Master of the Ceremonies'
        ] },
        { t: '09:40', s: 'Opening Sessions: Mekong Developments, Challenges, and Opportunities', p: [
          'Facilitator: Master of the Ceremonies',
          'Keynote 1: From the UN Water Action Agenda to Mekong Action: Scaling Cross-Border Projects that Protect People and Prosperity – Ms. Retno Marsudi, UN Special Envoy on Water',
          'Keynote 2: Science to Solutions: Advancing Basin Management Through Data, Models, and Policy – Professor Kaveh Madani, United Nations University, 2026 Stockholm Water Prize Laureate',
          'Keynote 3: Water Cooperation in a Changing World: River Basin Organisations and Shared Benefits – Dr. Claudia Sadoff, International Water Policy Advisor',
          'Keynote 4: Youth’s Perspectives on Climate, Health, and River Resilience – Mr. Moroti Adegboyega, Winner of the Stockholm Junior Water Prize 2026',
          'Keynote 5: Growing Together and Stronger for People, Partnership and Prosperity in the Mekong River Basin – Ms. Busadee Santipitaks, CEO, MRCS'
        ] },
        { t: '10:50', s: 'Summary of keynotes', p: [
          'Master of the Ceremonies'
        ] },
        { t: '13:00', s: 'MRC Beyond 2030: What Will a Self-Financing MRC Look Like?', p: [
          'Panel: Mrs. Nguyen Thi Thu Linh, Member of the MRC Joint Committee for Viet Nam, Chairperson of the Joint Committee for 2027',
          'Panel: H.E. Mr. So Sophort, Member of the MRC Joint Committee for Cambodia',
          'Panel: Mr. Phonepaseuth Phoulipanh, Member of the MRC Joint Committee for Lao PDR',
          'Panel: Mr. Chayan Muangsong, Member of the MRC Joint Committee for Thailand',
          'Panel: Ms. Busadee Santipitaks, CEO, MRCS',
          'Moderator: Mr. Benjamin Hodick, Regional Head of Project, Germany'
        ] },
        { t: '14:00', s: '1A: Inclusive Cooperation and Engagement on Water Infrastructure Development', p: [
          'Facilitator: Mr. Sophearin Chea'
        ] },
        { t: '15:40', s: '2A: Mekong Games: Solving Development Challenges Through AI', p: [
          'Facilitator: Mr. Matthew Phillips, United Kingdom'
        ] }
      ] },
      { room: 'Meeting Room 1', rows: [
        { t: '14:00', s: '1B: Community Knowledge and Action for Climate and Livelihood Resilience', p: [
          'Facilitator: ONWR / Academia'
        ] },
        { t: '15:40', s: '2B: In Conversation – The Water Leaders’ Table', p: [
          'Facilitator: Mr. Benjamin Hodick, Germany'
        ] }
      ] },
      { room: 'Meeting Room 2', rows: [
        { t: '14:00', s: '1C: Empowering Communities through Citizen Science', p: [
          'Facilitator: Stockholm Environment Institute (SEI)'
        ] },
        { t: '15:40', s: '2C: Monitoring the Mekong Together: From Data to Action', p: [
          'Facilitator: Ms. Hoa Nguyen Ngoc'
        ] }
      ] },
      { room: 'Meeting Room 3', rows: [
        { t: '14:00', s: '1D: Enhancing Data, Monitoring, and Modelling Capabilities for Decision Support', p: [
          'Facilitator: Dr. Michelle Hilleary, United States Army Corps of Engineers (USACE)'
        ] },
        { t: '15:40', s: '2D: Advancing Water Flow and Hydropower Coordination for Sustainable Energy Cooperation', p: [
          'Facilitator: Mr. John Dore, Australia / DFAT'
        ] }
      ] },
      { room: 'Exhibition Hall', rows: [
        { t: '11:00', s: 'Visit to Conference Exhibition', p: [
          'Brief tour for Ministers, Governor, Joint Committee Members and Ambassadors, led by Ms. Busadee Santipitaks, CEO, MRCS'
        ] }
      ] },
      { room: 'Lunch & Dinner', rows: [
        { t: '', s: 'Lunch Break' }
      ] }
    ],
    2: [
      { room: 'Plenary Hall', rows: [
        { t: '09:00', s: 'Summary of Day One and Opening of Day Two, and Setting the Scene for Day Two', p: [
          'Facilitator: Mr. Santi Baran, Chief Strategy and Partnership Officer, MRCS'
        ] },
        { t: '09:30', s: '3A: Smart Agriculture, Aquaculture, and Water Quality', p: [
          'Facilitator: Mr. Louis Mulvaney, United Kingdom'
        ] },
        { t: '11:00', s: 'Plenary Session: Reflections on the International Conference and Ways Forward', p: [
          'Facilitator: Dr. Susanne Schmeier',
          'Speakers: Development Partners, Youth (riverpreneur, Mekong River Basin) and Community Representatives, ASEAN Secretariat, Joint Committee Chair'
        ] },
        { t: '12:00', s: 'Conference Key Messages and Closing Session', p: [
          'Key messages from the International Conference to the Ministerial Meeting and the Summit: Ms. Busadee Santipitaks, CEO, MRCS',
          'Closing remarks: Host Country'
        ] }
      ] },
      { room: 'Meeting Room 1', rows: [
        { t: '09:00', s: 'Youth-led Riverpreneur Challenge: Business Idea Pitch · 9:00–11:00', p: [
          'Facilitator: Ms. Latdavanh Keodala, Founder of NaturePreneur, Lao PDR'
        ] }
      ] },
      { room: 'Meeting Room 2', rows: [
        { t: '09:30', s: '3B: Transboundary Fishery Management', p: [
          'Facilitator: IUCN / FAO'
        ] }
      ] },
      { room: 'Meeting Room 3', rows: [
        { t: '09:30', s: '3C: From Nexus Thinking to Nexus Action: Solutions for the Mekong', p: [
          'Facilitator: Mekong Institute (MI)'
        ] }
      ] },
      { room: 'Meeting Room 4', rows: [
        { t: '09:30', s: '3D: Through the Lens: Youth Stories of the Mekong', p: [
          'Facilitator: Mr. Bright (CSO youth), New Zealand'
        ] }
      ] },
      { room: 'Coffee Break Areas', rows: [
        { t: '10:30', s: 'Coffee break' }
      ] },
      { room: 'Exhibition Hall', rows: [
        { t: '', s: 'Exhibitions and Activities', p: [
          'Mekong Youth Innovation Showcase Exhibition',
          'Community Knowledge Marketplace featuring tools, local products, and resilience stories',
          'Photo Booths',
          'Interactive Games',
          'Water Quality in Action: Test, Analyze and Understand'
        ] }
      ] }
    ]
  };

  const venueTabs = document.querySelectorAll('.venue-tab');
  const venueLive = document.getElementById('venueLive');
  const venueSoon = document.getElementById('venueSoon');
  const venueDayHeading = document.getElementById('venueDayHeading');
  const venueRoomList = document.getElementById('venueRoomList');
  const venueFloorplanImg = document.getElementById('venueFloorplanImg');
  const mapLightboxImg = document.getElementById('mapLightboxImg');
  const downloadMapBtn = document.getElementById('downloadMapBtn');
  const MAP_PDFS = {
    1: { href: 'assets/venue-map-day1.pdf', filename: '5th-MRC-Summit-Venue-Map-Day-1.pdf' },
    2: { href: 'assets/venue-map-day2.pdf', filename: '5th-MRC-Summit-Venue-Map-Day-2.pdf' }
  };
  let currentVenueDay = 1;

  function sessionsHtml(rows) {
    if (!rows || !rows.length) return '<p class="fp-empty">No sessions scheduled.</p>';
    return rows.map(r => `
      <div class="venue-session">
        <span class="venue-session-time">${r.t || ''}</span>
        <div class="venue-session-body">
          <p class="venue-session-title">${r.s}</p>
          ${r.p ? `<ul class="venue-session-people">${r.p.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        </div>
      </div>`).join('');
  }

  function renderRoomList(day) {
    const rooms = VENUE_DAYS[day];
    if (!venueRoomList || !rooms) return;
    venueRoomList.innerHTML = rooms.map(g => `
      <div class="venue-room-group">
        <h4>${g.room}</h4>
        ${sessionsHtml(g.rows)}
      </div>`).join('');
  }

  function showMap(day) {
    if (MAP_DAYS.indexOf(day) < 0) return;
    const src = `assets/floorplans/day${day}.webp?v=3`;
    const alt = `Level 1 floor plan for Day ${day}, with each room's sessions`;
    if (venueFloorplanImg && venueFloorplanImg.getAttribute('src') !== src) {
      venueFloorplanImg.src = src;
      venueFloorplanImg.alt = alt;
    }
    if (mapLightboxImg && mapLightboxImg.getAttribute('src') !== src) {
      mapLightboxImg.src = src;
      mapLightboxImg.alt = alt + ', zoomed in';
    }
  }

  function setVenueDay(day) {
    currentVenueDay = day;
    showMap(day);
    if (VENUE_DAYS[day]) {
      if (venueLive) venueLive.hidden = false;
      if (venueSoon) venueSoon.hidden = true;
      if (venueDayHeading) venueDayHeading.textContent = `Day ${day} Programme by Room`;
      renderRoomList(day);
    } else {
      if (venueLive) venueLive.hidden = true;
      if (venueSoon) venueSoon.hidden = false;
    }
    if (downloadMapBtn) {
      const pdf = MAP_PDFS[day];
      if (pdf) {
        downloadMapBtn.href = pdf.href;
        downloadMapBtn.setAttribute('download', pdf.filename);
        downloadMapBtn.textContent = `Download Day ${day} Map (PDF)`;
        downloadMapBtn.classList.remove('is-disabled');
        downloadMapBtn.removeAttribute('aria-disabled');
      } else {
        downloadMapBtn.removeAttribute('href');
        downloadMapBtn.removeAttribute('download');
        downloadMapBtn.textContent = `Day ${day} Map Coming Soon`;
        downloadMapBtn.classList.add('is-disabled');
        downloadMapBtn.setAttribute('aria-disabled', 'true');
      }
    }
  }

  venueTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      venueTabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      setVenueDay(parseInt(tab.getAttribute('data-day'), 10));
    });
  });

  setVenueDay(1);

  /* ---------- Badge circles: tap to reveal on touch devices ---------- */
  document.querySelectorAll('.badge-circle').forEach(circle => {
    circle.addEventListener('click', () => {
      const isActive = circle.classList.contains('is-active');
      document.querySelectorAll('.badge-circle').forEach(c => c.classList.remove('is-active'));
      if (!isActive) circle.classList.add('is-active');
    });
  });

  /* ---------- Venue map zoom lightbox ---------- */
  const mapZoomBtn = document.getElementById('mapZoomBtn');
  const mapLightbox = document.getElementById('mapLightbox');
  const mapLightboxClose = document.getElementById('mapLightboxClose');
  if (mapZoomBtn && mapLightbox) {
    const openLightbox = () => {
      mapLightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    const closeLightbox = () => {
      mapLightbox.hidden = true;
      document.body.style.overflow = '';
    };
    mapZoomBtn.addEventListener('click', openLightbox);
    if (venueFloorplanImg) venueFloorplanImg.addEventListener('click', openLightbox);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !mapLightbox.hidden) closeLightbox();
    });
    if (mapLightboxClose) mapLightboxClose.addEventListener('click', closeLightbox);
    mapLightbox.addEventListener('click', e => {
      if (e.target === mapLightbox) closeLightbox();
    });
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
    });
  });

  /* ---------- Smooth-scroll offset for sticky header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const headerH = header.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - (headerH - 10);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
