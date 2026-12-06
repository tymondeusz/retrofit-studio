import { initMapBuilder } from './mapBuilder.js';
import { initCardStudio } from './cardStudio.js';
import { runPhase2DiagnosticMode } from './phase2Diagnostics.js';
import { runPhase3DiagnosticMode } from './phase3Diagnostics.js';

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

const urlTab = new URLSearchParams(window.location.search).get('tab');
if (urlTab) {
  document.querySelector(`.tab-btn[data-tab="${urlTab}"]`)?.click();
}

const mapApi = initMapBuilder();
const cardApi = initCardStudio();

const diagMode = new URLSearchParams(window.location.search).get('diag');
if (diagMode) {
  runPhase2DiagnosticMode(diagMode, cardApi);
}

const mapDiagMode = new URLSearchParams(window.location.search).get('mapdiag');
if (mapDiagMode) {
  runPhase3DiagnosticMode(mapDiagMode, mapApi, cardApi);
}

document.getElementById('btn-export-png').addEventListener('click', () => {
  if (activeTab === 'map-builder') {
    mapApi.exportPNG();
  } else {
    cardApi.exportPNG();
  }
});
