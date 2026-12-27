(() => {
  try {
    const saved=localStorage.getItem('portfolio-theme');
    const paper=saved==='light'||(saved===null&&localStorage.getItem('aks-light')==='true');
    document.documentElement.dataset.theme=paper?'light':'dark';
    if(localStorage.getItem('aks-motion')==='off')document.documentElement.classList.add('paused');
  } catch {}
})();
