import { initMapBuilder } from './mapBuilder.js';
import { initCardStudio } from './cardStudio.js';

const mapApi = initMapBuilder();
const cardApi = initCardStudio();

let activeTab = 'map-builder';

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    activeTab = btn.dataset.tab;
    document.getElementById(`tab-${activeTab}`).classList.add('active');
  });
});

document.getElementById('btn-export-png').addEventListener('click', () => {
  if (activeTab === 'map-builder') {
    mapApi.exportPNG();
  } else {
    cardApi.exportPNG();
  }
});
