(() => {
  try {
    if(localStorage.getItem('aks-light')==='false')document.documentElement.dataset.theme='dark';
    if(localStorage.getItem('aks-motion')==='off')document.documentElement.classList.add('paused');
  } catch {}
})();
