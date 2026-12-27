const EquilibriumLab = (() => {
  const lab = LabHost.frameLab('equilibrium-lab-wrapper','化學平衡','lab_equilibrium.html','closeEquilibriumLab',true);
  return {open(scene){lab.open('', typeof scene === 'string' ? '#' + encodeURIComponent(scene) : '')}, close:lab.close};
})();
