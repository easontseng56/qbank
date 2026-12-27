const HydrogenLab = (() => {
  const lab = LabHost.frameLab('hydrogen-lab-overlay','氫原子光譜與焰色','lab_hydrogen.html','close-spectrum');
  return {open(view){lab.open('', view === 'flame' ? '#flame' : '')}, close:lab.close};
})();
window.openHydrogenLab = () => HydrogenLab.open();
