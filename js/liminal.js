document.documentElement.classList.add('js');
const button=document.querySelector('.navigation-toggle');
const nav=document.getElementById('navlinks');
if(button&&nav){function setOpen(open){nav.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');}button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){setOpen(false);button.focus();}});nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});}

// Animate ordinary desktop navigation while keeping the links usable on their own.
const animatedNavigation = window.matchMedia('(min-width: 1021px) and (prefers-reduced-motion: no-preference)');
if (nav && typeof nav.animate === 'function') {
  let navigating = false;
  nav.addEventListener('click', async event => {
    const destination = event.target.closest('a[href]');
    const current = nav.querySelector('[aria-current="page"]');
    if (!destination || destination === current || !animatedNavigation.matches ||
        event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (navigating) return;
    navigating = true;

    const halo = document.createElement('li');
    halo.className = 'navigation-halo';
    halo.setAttribute('aria-hidden', 'true');
    const start = (current || destination).getBoundingClientRect();
    const end = destination.getBoundingClientRect();
    const origin = nav.getBoundingClientRect();
    const frame = (rect, opacity) => ({
      transform: `translate(${rect.left - origin.left}px, ${rect.top - origin.top}px)`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      opacity
    });
    nav.prepend(halo);
    nav.classList.add('is-navigating');
    function reset() {
      halo.remove();
      nav.classList.remove('is-navigating');
      navigating = false;
      window.removeEventListener('pageshow', reset);
    }
    const animation = halo.animate(
      [frame(start, current ? 1 : 0), frame(end, 1)],
      { duration: 210, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
    );
    await animation.finished.catch(() => {});
    window.addEventListener('pageshow', reset, { once: true });
    window.setTimeout(reset, 1500);
    window.location.assign(destination.href);
  });
}

// Kontaktformular: ausschließlich an einen konfigurierten Formspree-HTTPS-Endpunkt senden.
const contactForm=document.getElementById('contact-form');
if(contactForm){
  const fields=contactForm.querySelector('fieldset');
  const submit=contactForm.querySelector('button[type="submit"]');
  const status=document.getElementById('form-status');
  const preview=contactForm.querySelector('.form-preview');
  const endpoint=(contactForm.getAttribute("action")||"").trim();
  let configured=false;
  try { const url=new URL(endpoint); configured=contactForm.dataset.release==="enabled" && url.origin==='https://formspree.io' && /^\/f\/[a-zA-Z0-9]+$/.test(url.pathname) && !url.search && !url.hash; } catch(e) { configured=false; }
  if(configured){submit.textContent='Nachricht senden';preview.hidden=true;contactForm.hidden=false;}
  function showStatus(message,kind){status.hidden=false;status.textContent=message;status.dataset.state=kind;}
  contactForm.addEventListener('submit',async e=>{
    e.preventDefault();
    if(submit.disabled||!contactForm.reportValidity())return;
    if(!configured){showStatus('Formular vollständig. Der Versand ist noch nicht eingerichtet; es wurden keine Daten gesendet.','neutral');return;}
    status.hidden=true;submit.disabled=true;submit.textContent='Wird gesendet …';
    try{
      const response=await fetch(endpoint,{method:'POST',body:new FormData(contactForm),headers:{Accept:'application/json'},credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw new Error('Sendefehler');
      showStatus('Deine Nachricht wurde übermittelt. Vielen Dank!','success');contactForm.reset();
    }catch(error){showStatus('Die Nachricht konnte nicht übermittelt werden. Bitte versuche es später erneut.','error');}
    finally{submit.disabled=false;submit.textContent='Nachricht senden';}
  });
  fields.disabled=!configured;
}

// Literature filters: all cards stay available without JavaScript.
const researchFilters=document.querySelector('.research-filter');
if(researchFilters){
  const chips=[...researchFilters.querySelectorAll('button[data-filter]')];
  const cards=[...document.querySelectorAll('#research-grid [data-topic]')];
  const count=document.getElementById('research-count');
  researchFilters.hidden=false;
  chips.forEach(chip=>chip.addEventListener('click',()=>{
    const topic=chip.dataset.filter;let visible=0;
    chips.forEach(c=>c.setAttribute('aria-pressed',String(c===chip)));
    cards.forEach(card=>{card.hidden=topic!=='all'&&card.dataset.topic!==topic;if(!card.hidden)visible++;});
    count.textContent=visible+(visible===1?' Fachartikel':' Fachartikel');
  }));
}
