import { initMapBuilder } from './mapBuilder.js';
import { initCardStudio } from './cardStudio.js';
import { initAssetManagerUI } from './assetManagerUI.js';
import { initStyleStudioUI } from './styleStudioUI.js';
import { runPhase2DiagnosticMode } from './phase2Diagnostics.js';
import { runPhase3DiagnosticMode } from './phase3Diagnostics.js';
import { runPhase33DiagnosticMode } from './phase33Diagnostics.js';

let activeTab = 'map-builder';

const mapApi = initMapBuilder();
const cardApi = initCardStudio();
let styleStudioApi = null;
const assetManagerApi = initAssetManagerUI({
  mapApi,
  cardApi,
  onRegistryChanged: () => {
    styleStudioApi?.refreshUI?.();
  },
});
styleStudioApi = initStyleStudioUI({ mapApi, cardApi });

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
    document.getElementById(`tab-${activeTab}`)?.classList.add('active');

    if (activeTab === 'asset-manager') assetManagerApi?.refreshUI?.();
    else if (activeTab === 'style-studio') styleStudioApi?.refreshUI?.();
    else if (activeTab === 'map-builder') mapApi?.refreshUI?.();
    else if (activeTab === 'card-studio') cardApi?.refreshUI?.();
  });
});

const params = new URLSearchParams(window.location.search);
const urlTab = params.get('tab');
if (urlTab) {
  document.querySelector(`.tab-btn[data-tab="${urlTab}"]`)?.click();
}
const cardEditId = params.get('cardedit');
if (cardEditId) {
  cardApi.openCardInEditor(cardEditId);
}

const diagMode = params.get('diag');
if (diagMode) {
  runPhase2DiagnosticMode(diagMode, cardApi);
}

const mapDiagMode = params.get('mapdiag');
if (mapDiagMode) {
  runPhase3DiagnosticMode(mapDiagMode, mapApi, cardApi);
}

const p33DiagMode = params.get('p33diag');
if (p33DiagMode) {
  runPhase33DiagnosticMode(p33DiagMode, {
    mapApi,
    cardApi,
    assetManagerApi,
    styleStudioApi,
  });
}

document.getElementById('btn-export-png').addEventListener('click', () => {
  if (activeTab === 'map-builder') {
    mapApi.exportPNG();
  } else if (activeTab === 'card-studio') {
    cardApi.exportPNG();
  } else {
    mapApi.exportPNG();
  }
});
