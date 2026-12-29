const menu=document.querySelector('.menu');
const nav=document.querySelector('.header nav');
menu.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menu.setAttribute('aria-expanded',String(open));
});
nav.addEventListener('click',event=>{
  if(event.target.closest('a')){
    nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
  }
});
const filters=[...document.querySelectorAll('[data-filter]')];
const projects=[...document.querySelectorAll('[data-categories]')];
filters.forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  projects.forEach(card=>{card.hidden=filter!=='all'&&!card.dataset.categories.split(' ').includes(filter);});
}));
const dialog=document.querySelector('#document');
document.querySelectorAll('.open-doc').forEach(button=>button.addEventListener('click',()=>{
  document.querySelector('#document-title').textContent=button.dataset.title;
  const image=document.querySelector('#document-image');
  image.src=button.dataset.src;image.alt=button.dataset.title+' public copy';
  dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
document.querySelector('#year').textContent=new Date().getFullYear();
