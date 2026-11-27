(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reliable photographic replacements for the broken/irrelevant sample image URLs.
  const images = window.PORTFOLIO_ASSETS || {};
  const imageMap = [
    ['.profile-image, .about-profile-image', images.profile],
    ['.project-image, .project-thumbnail, .mockup-image, .service-image', images.code],
    ['.design-image', images.design],
    ['.media-thumbnail', images.video],
    ['.creative-image', images['3d']]
  ];
  imageMap.forEach(([selector, src]) => { if (src) $$(selector).forEach(img => { img.src = src; img.loading = 'lazy'; img.decoding = 'async'; }); });
  // Give project tiles distinct photographic treatments rather than repeating one image.
  const projectPhotos = [images.workspace, images.code, images.branding, images.camera, images.video, images['3d']];
  $$('.project-image, .project-thumbnail').forEach((img,i) => { if(projectPhotos[i]) img.src=projectPhotos[i]; });
  $$('.service-image').forEach((img,i) => { const arr=[images.code,images.design,images.video,images['3d']]; if(arr[i]) img.src=arr[i]; });
  $$('.media-thumbnail').forEach((img,i) => { const arr=[images.video,images.camera,images.workspace]; if(arr[i]) img.src=arr[i]; });
  $$('.creative-image').forEach((img,i) => { const arr=[images['3d'],images.creative,images.workspace,images.design]; if(arr[i]) img.src=arr[i]; });
  $$('.design-image').forEach((img,i) => { const arr=[images.branding,images.design,images.workspace,images.camera,images.creative,images.video]; if(arr[i]) img.src=arr[i]; });

  // Lightweight intro sequence.
  const loader = $('#preloader');
  const fill = $('.loading-fill');
  const percent = $('.percent-number');
  if (loader && !reduceMotion) {
    let n=0; const tick=()=>{ n=Math.min(100,n+4+Math.random()*13); if(fill)fill.style.width=n+'%'; if(percent)percent.textContent=Math.round(n); if(n<100)requestAnimationFrame(tick); else setTimeout(()=>loader.classList.add('is-done'),220); }; requestAnimationFrame(tick);
  } else if(loader) loader.classList.add('is-done');

  // Mobile navigation.
  const toggle=$('#navToggle'), menu=$('#navMenu');
  toggle?.addEventListener('click',()=>{ const open=menu.classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open)); });
  $$('.nav-link').forEach(link=>link.addEventListener('click',()=>{menu?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}));
  document.addEventListener('click',e=>{if(menu?.classList.contains('open')&&!menu.contains(e.target)&&!toggle?.contains(e.target)){menu.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}});

  // Scroll progress, active navigation and back-to-top.
  const progress=$('.progress-bar');
  const topButton=document.createElement('button'); topButton.className='back-to-top'; topButton.type='button'; topButton.setAttribute('aria-label','Back to top'); topButton.textContent='↑'; document.body.append(topButton);
  topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'}));
  const sections=$$('main section, body > section[id]');
  const navLinks=$$('.nav-link');
  const onScroll=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    if(progress)progress.style.width=(max>0?window.scrollY/max*100:0)+'%';
    topButton.classList.toggle('visible',window.scrollY>600);
    let current='hero'; sections.forEach(sec=>{if(window.scrollY>=sec.offsetTop-180)current=sec.id;});
    navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+current));
  };
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Scroll reveal with staggered entrance.
  const revealTargets=$$('.section-title,.section-subtitle,.section-description,.about-layout,.skill-category,.featured-project,.project-card,.design-item,.media-item,.creative-item,.timeline-item,.service-item,.contact-info,.contact-form-container,.tech-showcase');
  revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%4)*65+'ms';});
  if('IntersectionObserver' in window && !reduceMotion){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealTargets.forEach(el=>observer.observe(el));
  } else revealTargets.forEach(el=>el.classList.add('is-visible'));

  // Skill and project filters.
  $$('.category-btn').forEach(btn=>btn.addEventListener('click',()=>{
    $$('.category-btn').forEach(b=>b.classList.toggle('active',b===btn));
    const filter=btn.dataset.category;
    $$('.skill-category').forEach(card=>card.classList.toggle('is-hidden',filter!=='all'&&card.dataset.category!==filter));
  }));
  $$('.project-filter-btn').forEach(btn=>btn.addEventListener('click',()=>{
    $$('.project-filter-btn').forEach(b=>b.classList.toggle('active',b===btn));
    const filter=btn.dataset.filter;
    $$('.featured-project,.project-card').forEach(card=>card.classList.toggle('is-hidden',filter!=='all'&&card.dataset.category!==filter));
  }));

  // Subtle pointer light on larger screens.
  if(window.matchMedia('(pointer:fine)').matches&&!reduceMotion){
    const glow=document.createElement('div');glow.className='cursor-glow';document.body.append(glow);
    let x=-400,y=-400,tx=x,ty=y;
    window.addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;},{passive:true});
    const move=()=>{x+=(tx-x)*.09;y+=(ty-y)*.09;glow.style.left=x+'px';glow.style.top=y+'px';requestAnimationFrame(move);};move();
    $$('.project-card,.service-item,.design-item,.creative-item').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',`${e.clientX-r.left}px`);card.style.setProperty('--my',`${e.clientY-r.top}px`);}));
  }

  // Contact form: mailto fallback, since static HTML has no server endpoint.
  const form=$('#contactForm');
  form?.addEventListener('submit',e=>{
    e.preventDefault(); const data=new FormData(form);
    const name=data.get('name'), email=data.get('email'), service=data.get('service'), message=data.get('message');
    const subject=encodeURIComponent(`Portfolio enquiry — ${service}`);
    const body=encodeURIComponent(`Name: ${name}\nEmail: ${email}\nProject: ${service}\n\n${message}`);
    window.location.href=`mailto:hello@michaelkarina.com?subject=${subject}&body=${body}`;
  });
  const year=$('#copyrightYear'); if(year)year.textContent=new Date().getFullYear();
  // Lucide is optional; the layout remains complete if the CDN is unavailable.
  // Interactive portfolio terminal: safe, local commands only (no shell execution).
  const terminal=$('#terminalContainer'), terminalToggle=$('#terminalToggle'), terminalInput=$('#terminalInput'), terminalOutput=$('#terminalOutput');
  const toggleTerminal=()=>{const open=terminal?.classList.toggle('is-open');terminalToggle?.setAttribute('aria-expanded',String(!!open));if(open)terminalInput?.focus();};
  terminalToggle?.addEventListener('click',toggleTerminal);
  const commands={help:'Available commands: about, skills, projects, services, contact, clear, date',about:'Michael Karina — creative developer and digital designer based in Kenya.',skills:'Web development · Graphic design · Digital media · 3D visualization · Creative coding.',projects:'Explore the selected work section to view web, branding, media and 3D projects.',services:'Web development, visual design, digital media and creative technology.',contact:'Use the contact form or email hello@michaelkarina.com.',date:()=>new Date().toLocaleDateString()};
  const runCommand=()=>{if(!terminalInput||!terminalOutput)return;const raw=terminalInput.value.trim();if(!raw)return;const cmd=raw.toLowerCase();const line=document.createElement('div');line.className='terminal-line';line.textContent='$ '+raw;terminalOutput.append(line);if(cmd==='clear'){terminalOutput.innerHTML='';}else{const out=document.createElement('div');out.className='terminal-line terminal-text';out.textContent=commands[cmd]?(typeof commands[cmd]==='function'?commands[cmd]():commands[cmd]):`Command not found: ${cmd}. Type help to see available commands.`;terminalOutput.append(out);}terminalInput.value='';terminalOutput.scrollTop=terminalOutput.scrollHeight;};
  $('#terminalRun')?.addEventListener('click',runCommand);terminalInput?.addEventListener('keydown',e=>{if(e.key==='Enter')runCommand();});
  $('#terminalClear')?.addEventListener('click',()=>{if(terminalOutput)terminalOutput.innerHTML='';});
  // Code tabs swap the preview snippet without executing arbitrary code.
  const editor=$('#codeEditor');const snippets=[`<pre class="code-line"><span class="token-tag">&lt;</span>header <span class="token-attr">class</span><span class="token-operator">=</span><span class="token-string">"site-header"</span><span class="token-tag">&gt;</span>
  <span class="token-tag">&lt;</span>nav<span class="token-tag">&gt;</span>Home · Work · Contact<span class="token-tag">&lt;/</span>nav<span class="token-tag">&gt;</span>
<span class="token-tag">&lt;/</span>header<span class="token-tag">&gt;</span></pre>`,`<pre class="code-line"><span class="token-comment">/* Dimensional glass card */</span>
.card {
  backdrop-filter: blur(18px);
  transform-style: preserve-3d;
  border: 1px solid #8baaff33;
}</pre>`,`<pre class="code-line"><span class="token-comment">// Smooth interaction</span>
const card = document.querySelector('.card');
card?.addEventListener('pointermove', (event) => {
  card.style.setProperty('--x', event.clientX + 'px');
});</pre>`];
  $$('.editor-tabs .tab').forEach((tab,i)=>tab.addEventListener('click',()=>{$$('.editor-tabs .tab').forEach(t=>t.classList.toggle('active',t===tab));if(editor)editor.innerHTML=snippets[i]||snippets[0];}));
  // Replace unavailable images with a graceful visual fallback, never a broken icon.
  $$('img').forEach(img=>{img.addEventListener('error',()=>{img.style.opacity='0';img.parentElement?.classList.add('image-unavailable');},{once:true});});
  if(window.lucide?.createIcons) window.lucide.createIcons();
})();
