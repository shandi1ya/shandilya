(() => {
  try {
    if(localStorage.getItem('aks-light')==='true')document.documentElement.dataset.theme='light';
    if(localStorage.getItem('aks-motion')==='off')document.documentElement.classList.add('paused');
  } catch {}
})();
