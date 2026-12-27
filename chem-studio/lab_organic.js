const OrganicLab = (() => {
  const lab = LabHost.frameLab('organic-lab-wrapper','官能基檢驗','lab_organic.html','closeOrganicLab',true);
  function open(test, sample) {
    const linked = typeof test === 'string' && typeof sample === 'string';
    lab.open(linked ? '&' + new URLSearchParams({test,sample}) : '');
  }
  return {open, close:lab.close};
})();
