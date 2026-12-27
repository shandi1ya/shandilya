(() => {
  try {
    const saved=localStorage.getItem('portfolio-theme');
    const previous=localStorage.getItem('aks-light')==='false'?'dark':'light';
    document.documentElement.dataset.theme=['light','dark','blueprint'].includes(saved)?saved:previous;
    if(localStorage.getItem('aks-motion')==='off')document.documentElement.classList.add('paused');
  } catch {}
})();
