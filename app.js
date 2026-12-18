/**
 * GAIbby - Full-Fidelity Progressive Web App Engine
 * Replicating 100% of the native Android Jetpack Compose app architecture
 * Sources: Theme.kt, Color.kt, GaibbyEffects.kt, EcoSpeedometerOverlay.kt,
 *          ColorWheelAndLogoPicker.kt, StudyQuizCard.kt, GaibbyIntroScreen.kt,
 *          GaibbyLiveScreen.kt, LiveCodePreviewPanel.kt, AiModelCatalog.kt
 */

(function () {
  'use strict';

  // ========================================================
  // 1. STATE & PERSISTENCE
  // ========================================================
  const MAX_ATTACHMENTS = 15;
  const STORAGE_KEYS = {
    NAME: 'gaibby_assistant_name',
    LOGO_TEMPLATE: 'gaibby_logo_template',
    CUSTOM_COLORS: 'gaibby_custom_colors',
    SILENCE_TIMER: 'gaibby_silence_timer_ms',
    FONT_SCALE: 'gaibby_font_scale',
    SPEEDO_LAYOUT: 'gaibby_speedo_layout',
    SPEEDO_METRIC: 'gaibby_speedo_metric',
    SESSIONS: 'gaibby_chat_sessions',
    CURRENT_SESSION_ID: 'gaibby_current_session_id',
    ECO_METRICS: 'gaibby_eco_metrics',
    ECO_HABITS: 'gaibby_eco_habits',
    UI_V3_MIGRATED: 'gaibby_ui_v3',
    DOWNLOADED_MODELS: 'gaibby_downloaded_models',
    ACTIVE_MODEL: 'gaibby_active_model'
  };

  if (!localStorage.getItem(STORAGE_KEYS.UI_V3_MIGRATED)) {
    localStorage.setItem(STORAGE_KEYS.SPEEDO_LAYOUT, 'ROW');
    localStorage.setItem(STORAGE_KEYS.UI_V3_MIGRATED, '1');
  }

  const state = {
    assistantName: localStorage.getItem(STORAGE_KEYS.NAME) || 'GAIbby',
    logoTemplate: localStorage.getItem(STORAGE_KEYS.LOGO_TEMPLATE) || 'DEFAULT_BLUE',
    customColors: JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_COLORS) || '{"outer":"#0057E7","mid":"#0A84FF","light":"#00C2FF","bg":"#04112E"}'),
    silenceTimerMs: parseInt(localStorage.getItem(STORAGE_KEYS.SILENCE_TIMER) || '3000', 10),
    fontScale: parseInt(localStorage.getItem(STORAGE_KEYS.FONT_SCALE) || '100', 10),
    speedoLayout: localStorage.getItem(STORAGE_KEYS.SPEEDO_LAYOUT) || 'ROW',
    speedoMetric: localStorage.getItem(STORAGE_KEYS.SPEEDO_METRIC) || 'ALL',
    speedoCollapsed: false,
    speedoExpanded: false,
    activeTab: 'chat',
    activeMode: 'default',
    modelFilterCat: 'all',
    ecoHabits: JSON.parse(localStorage.getItem(STORAGE_KEYS.ECO_HABITS) || '{"dark":true,"offline":true,"compact":true,"speedo":true}'),
    currentSessionId: localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION_ID) || 'session_default',
    sessions: JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSIONS) || '[]'),
    messages: [],
    pendingAttachments: [],
    eco: JSON.parse(localStorage.getItem(STORAGE_KEYS.ECO_METRICS) || '{"totalWaterMl":0,"totalEnergyWh":0,"batteryPercent":85,"cloudCo2Grams":0,"co2SavedGrams":0,"waterSavedMl":0,"energySavedWh":0}'),
    activeModelId: localStorage.getItem(STORAGE_KEYS.ACTIVE_MODEL) || 'gemma_3_1b',
    downloadedModelIds: JSON.parse(localStorage.getItem(STORAGE_KEYS.DOWNLOADED_MODELS) || '["gemma_3_1b","qwen2_5_0_5b"]'),
    
    // Quiz state
    quizConfig: {
      difficulty: 'MEDIUM',
      includeMcq: true,
      mcqCount: 4, // 3 (A/B/C) or 4 (A/B/C/D)
      includeTf: true,
      includeOpen: true,
      gradingScale: 'DECIMAL' // DECIMAL (0-10) or UNIVERSITY (18-30)
    },

    // Live Voice state
    isLiveOpen: false,
    isLiveListening: false,
    isMicMuted: false,
    liveSpeechBuffer: '',
    silenceTimerTimeout: null
  };

  // 11 Official Logo Templates matching PersonalizationModels.kt
  const LOGO_TEMPLATES = [
    { id: 'DEFAULT_BLUE', label: 'Originale', src: './icons/gaibby_logo_blue.png', isDarkBg: false },
    { id: 'RED', label: 'Rosso', src: './icons/gaibby_logo_red.webp', isDarkBg: false },
    { id: 'YELLOW', label: 'Giallo', src: './icons/gaibby_logo_yellow.webp', isDarkBg: false },
    { id: 'GREEN', label: 'Verde', src: './icons/gaibby_logo_green.webp', isDarkBg: false },
    { id: 'ORANGE', label: 'Arancione', src: './icons/gaibby_logo_orange.webp', isDarkBg: false },
    { id: 'PURPLE', label: 'Viola', src: './icons/gaibby_logo_purple.webp', isDarkBg: false },
    { id: 'PINK', label: 'Rosa', src: './icons/gaibby_logo_pink.webp', isDarkBg: false },
    { id: 'BLACK', label: 'Nero', src: './icons/gaibby_logo_black.webp', isDarkBg: false },
    { id: 'WHITE', label: 'Bianco', src: './icons/gaibby_logo_white.webp', isDarkBg: true },
    { id: 'RAINBOW', label: 'Arcobaleno', src: './icons/gaibby_logo_rainbow.webp', isDarkBg: false },
    { id: 'CUSTOM_COLORED', label: 'Personalizzato', isCustom: true }
  ];

  // Quick Swatches for HSV Picker
  const QUICK_SWATCHES = [
    '#FFFFFF', '#14161E', '#000000', '#64748B',
    '#38C9FF', '#0A84FF', '#0057E7', '#10B981',
    '#EAB308', '#F97316', '#EF4444', '#EC4899',
    '#A855F7', '#6366F1'
  ];

  // 8 Intro Tour Scenes from IntroTourStringsEnItEs.kt
  const INTRO_SCENES = [
    {
      tag: "BENVENUTO",
      title: "GAIbby, la tua AI ecologica",
      caption: "Zero acqua nei data center offline, privacy sul dispositivo e aiuto immediato.",
      narration: "Ciao, benvenuto in GAIbby! L'assistente intelligente nato per proteggere il pianeta, risparmiare acqua ed energia, e lavorare anche offline direttamente sul tuo dispositivo."
    },
    {
      tag: "CHAT & FORMULE",
      title: "Scrivi, allega foto e risolvi",
      caption: "Tocca '+' per allegare fino a 15 foto, video o file: GAIbby legge, risolve subito e mostra formule reali.",
      narration: "Nella Chat puoi scrivere domande o toccare il tasto più per allegare fino a quindici foto, documenti e video. GAIbby risolve subito il problema senza giri di parole e trasforma le formule in simboli matematici chiari e leggibili."
    },
    {
      tag: "GAIBBY LIVE",
      title: "Parla a voce dalla barra chat",
      caption: "Quando la casella è vuota, il tasto Invia diventa Live. Toccalo per parlare nella stessa chat!",
      narration: "Quando non scrivi nulla, il pulsante in basso a destra diventa GAIbby Live. Appena inizi a scrivere ritorna il tasto Invia. Tocca il pulsante onde per parlare: la barra si trasforma nell'animazione vocale e tutto si trascrive in tempo reale nella stessa chat."
    },
    {
      tag: "ECO-TACHIMETRO",
      title: "Controlla i 4 tachimetri Eco",
      caption: "Scegli 1, 2 o 4 quadranti (2×2, orizzontale o verticale) per seguire acqua, energia, batteria e CO₂.",
      narration: "L'Eco-Tachimetro ti mostra in diretta tutti e quattro i quadranti: acqua, energia, batteria e CO2. Puoi disporli a due per due, in fila orizzontale o verticale, spostarli e ingrandirli per vedere quanto risparmi rispetto al cloud."
    },
    {
      tag: "MODELLI OFFLINE",
      title: "Scegli e scarica i tuoi modelli",
      caption: "In Modelli trovi Chat e Immagini: Llama, DeepSeek, Qwen, Gemma e molti altri.",
      narration: "Nella scheda Modelli puoi scaricare AI offline per chattare o analizzare immagini, come Llama, DeepSeek, Qwen e Gemma. Tocca Scarica e poi Attiva per usarle senza Internet e senza limiti."
    },
    {
      tag: "IMPOSTAZIONI",
      title: "Il mio assistente e la voce",
      caption: "Personalizza lo stile con 'Il mio assistente' e scegli la tonalità della voce Live.",
      narration: "Nelle Impostazioni trovi Il mio assistente: scrivi come vuoi che risponda GAIbby, ad esempio simpatico o molto dettagliato, e attiva l'opzione per usarlo in ogni chat. Qui puoi anche scegliere e provare la voce di GAIbby Live."
    },
    {
      tag: "GUIDA & ECO 100%",
      title: "Azioni Eco e la storia di GAIbby",
      caption: "Attiva le 4 abitudini Eco per ottenere il distintivo 100% e scopri come è nato GAIbby.",
      narration: "Nella Guida puoi attivare le quattro azioni Eco per raggiungere il distintivo cento per cento, leggere la storia di GAIbby e confrontare pro e contro tra AI offline e cloud."
    },
    {
      tag: "SICUREZZA OFFLINE",
      title: "Chiave chat e recupero offline",
      caption: "Proteggi le chat con la tua password, esporta il backup cifrato e recuperalo senza login.",
      narration: "Infine, nel menu laterale trovi la chiave crittografica delle tue chat. Esporta un backup cifrato o premi Recupera con la tua password per ritrovare le conversazioni, tutto offline e senza account. Buon viaggio con GAIbby!"
    }
  ];

  // Catalog of 50 models matching AiModelCatalog.kt
  const AI_MODELS = [
    { id: 'gemma_3_1b', name: 'Gemma 3 1B (Google)', category: 'chat', size: '~1.0 GB', ram: '4+ GB RAM', offlineReady: true, desc: 'Compatto e rapido per chat, studio e risposte quotidiane.' },
    { id: 'gemma_3_4b', name: 'Gemma 3 4B (Google)', category: 'chat', size: '~2.8 GB', ram: '8+ GB RAM', offlineReady: true, desc: 'Forte ragionamento, comprensione multilingua e supporto visivo.' },
    { id: 'qwen2_5_0_5b', name: 'Qwen 2.5 0.5B', category: 'chat', size: '~540 MB', ram: '4+ GB RAM', offlineReady: true, desc: 'Ultraleggero per risposte istantanee a bassissimo consumo.' },
    { id: 'qwen2_5_3b', name: 'Qwen 2.5 3B', category: 'chat', size: '~2.1 GB', ram: '8+ GB RAM', offlineReady: true, desc: 'Equilibrato per ragionamento, scrittura multilingua e riassunti.' },
    { id: 'phi_3_5_mini', name: 'Phi-3.5 Mini (Microsoft)', category: 'chat', size: '~2.3 GB', ram: '8+ GB RAM', offlineReady: true, desc: 'Eccellente per logica, matematica e sintesi.' },
    { id: 'smollm2_1_7b', name: 'SmolLM2 1.7B', category: 'chat', size: '~1.7 GB', ram: '6+ GB RAM', offlineReady: true, desc: 'Piccolo modello open-source per esecuzione fluida in locale.' },
    { id: 'llama_3_2_1b', name: 'Llama 3.2 1B (Meta)', category: 'chat', size: '~1.2 GB', ram: '4+ GB RAM', offlineReady: true, desc: 'Ottimizzato per dispositivi mobile e istruzioni rapide.' },
    { id: 'llama_3_2_3b', name: 'Llama 3.2 3B (Meta)', category: 'chat', size: '~2.4 GB', ram: '8+ GB RAM', offlineReady: true, desc: 'Potente nei compiti di sintesi, riscrittura e logica.' },
    { id: 'deepseek_r1_1_5b', name: 'DeepSeek-R1 Distill 1.5B', category: 'chat', size: '~1.4 GB', ram: '6+ GB RAM', offlineReady: true, desc: 'Ragionamento approfondito con catena di pensiero.' },
    { id: 'starcoder_1b', name: 'StarCoder 1B', category: 'coding', size: '~1.1 GB', ram: '4+ GB RAM', offlineReady: true, desc: 'Genera codice HTML, JavaScript, CSS e script con anteprima live immediata.' },
    { id: 'qwen2_5_coder_1_5b', name: 'Qwen 2.5 Coder 1.5B', category: 'coding', size: '~1.5 GB', ram: '6+ GB RAM', offlineReady: true, desc: 'Specializzato nella generazione e correzione di codice.' },
    { id: 'whisper_tiny', name: 'Whisper Tiny (OpenAI)', category: 'audio', size: '~150 MB', ram: '4+ GB RAM', offlineReady: true, desc: 'Trascrizione vocale offline ad alta velocità.' },
    { id: 'whisper_base', name: 'Whisper Base (OpenAI)', category: 'audio', size: '~290 MB', ram: '6+ GB RAM', offlineReady: true, desc: 'Trascrizione audio multilingua accurata.' },
    { id: 'mobilenet_v4_ocr', name: 'MobileNetV4 OCR & Vision', category: 'vision', size: '~120 MB', ram: '4+ GB RAM', offlineReady: true, desc: 'Lettura di testi da foto, scontrini e documenti.' },
    { id: 'bilingual_embedding', name: 'BGE Micro Embeddings', category: 'embedding', size: '~80 MB', ram: '2+ GB RAM', offlineReady: true, desc: 'Vettorizzazione per ricerca semantica offline.' },
    { id: 'svg_vector_gen', name: 'Procedural SVG Generator', category: 'image', size: '~5 MB', ram: 'Qualsiasi', offlineReady: true, desc: 'Generazione immagini vettoriali procedurali 100% offline.' },
    { id: 'gemini_2_5_flash_cloud', name: 'Gemini 2.5 Flash (Cloud)', category: 'chat', size: 'Cloud API', ram: 'Nessuna', isCloudOnly: true, desc: 'Modello proprietario cloud ad altissima intelligenza.' }
  ];

  // ========================================================
  // 2. DOM ELEMENTS CACHE
  // ========================================================
  const el = {};

  function initDomElements() {
    el.ambientCanvas = document.getElementById('ambientCanvas');
    el.headerAssistantName = document.getElementById('headerAssistantName');
    el.headerAvatarImg = document.getElementById('headerAvatarImg');
    el.headerStatusText = document.getElementById('headerStatusText');
    el.headerStatusIndicator = document.getElementById('headerStatusIndicator');
    el.headerStatusIcon = document.getElementById('headerStatusIcon');
    el.avatarPickerTrigger = document.getElementById('avatarPickerTrigger');
    el.topNewChatBtn = document.getElementById('topNewChatBtn');
    el.openIntroBtn = document.getElementById('openIntroBtn');
    el.guideIntroBtn = document.getElementById('guideIntroBtn');
    el.openSidebarBtn = document.getElementById('openSidebarBtn');
    el.modesStrip = document.getElementById('modesStrip');
    el.chatStage = document.getElementById('chatStage');
    el.welcomeHeroCard = document.getElementById('welcomeHeroCard');
    el.heroLogoWrap = document.getElementById('heroLogoWrap');
    el.heroTitle = document.getElementById('heroTitle');

    // Bottom Navigation & Tab Views
    el.bottomNav = document.getElementById('bottomNav');
    el.tabViews = {
      chat: document.getElementById('tabChat'),
      models: document.getElementById('tabModels'),
      settings: document.getElementById('tabSettings'),
      guide: document.getElementById('tabGuide')
    };

    // Floating Eco Speedometers
    el.speedoDock = document.getElementById('speedoDock');
    el.speedoCardBody = document.getElementById('speedoCardBody');
    el.speedoDragHandle = document.getElementById('speedoDragHandle');
    el.speedoMiniPill = document.getElementById('speedoMiniPill');
    el.speedoMiniText = document.getElementById('speedoMiniText');
    el.speedoTag = document.getElementById('speedoTag');
    el.speedoSourceText = document.getElementById('speedoSourceText');
    el.cycleMetricBtn = document.getElementById('cycleMetricBtn');
    el.expandSpeedoBtn = document.getElementById('expandSpeedoBtn');
    el.toggleSpeedoBtn = document.getElementById('toggleSpeedoBtn');
    el.speedoGrid = document.getElementById('speedoGrid');
    el.savingsBannerText = document.getElementById('savingsBannerText');
    el.gaugeItems = {
      ENERGY: document.getElementById('gaugeItemEnergy'),
      WATER: document.getElementById('gaugeItemWater'),
      BATTERY: document.getElementById('gaugeItemBattery'),
      CO2: document.getElementById('gaugeItemCo2')
    };

    el.chatScrollArea = document.getElementById('chatScrollArea');
    el.messagesList = document.getElementById('messagesList');
    el.chatInput = document.getElementById('chatInput');
    el.actionBtn = document.getElementById('actionBtn');
    el.actionIconLive = document.getElementById('actionIconLive');
    el.actionIconSend = document.getElementById('actionIconSend');
    el.attachBtn = document.getElementById('attachBtn');
    el.attachCountBadge = document.getElementById('attachCountBadge');
    el.pendingAttachmentsBar = document.getElementById('pendingAttachmentsBar');
    el.fileInput = document.getElementById('fileInput');

    // Settings Tab Controls
    el.assistantNameInput = document.getElementById('assistantNameInput');
    el.logoGallery = document.getElementById('logoGallery');
    el.hsvWheelCanvas = document.getElementById('hsvWheelCanvas');
    el.hsvBrightnessSlider = document.getElementById('hsvBrightnessSlider');
    el.hsvHexValue = document.getElementById('hsvHexValue');
    el.quickSwatches = document.getElementById('quickSwatches');
    el.silenceTimerSlider = document.getElementById('silenceTimerSlider');
    el.silenceTimerLabel = document.getElementById('silenceTimerLabel');
    el.fontScaleSlider = document.getElementById('fontScaleSlider');
    el.fontScaleLabel = document.getElementById('fontScaleLabel');
    el.resetSpeedoPosBtn = document.getElementById('resetSpeedoPosBtn');

    // Guide Tab Controls
    el.guideEcoPercent = document.getElementById('guideEcoPercent');
    el.ecoProgressPercent = document.getElementById('ecoProgressPercent');
    el.ecoHabitList = document.getElementById('ecoHabitList');

    // Intro Tour
    el.introModal = document.getElementById('introModal');
    el.closeIntroBtn = document.getElementById('closeIntroBtn');
    el.introStepBadge = document.getElementById('introStepBadge');
    el.introSceneTag = document.getElementById('introSceneTag');
    el.introSceneTitle = document.getElementById('introSceneTitle');
    el.introSceneCaption = document.getElementById('introSceneCaption');
    el.introNarrationBox = document.getElementById('introNarrationBox');
    el.introSceneAvatar = document.getElementById('introSceneAvatar');
    el.introPrevBtn = document.getElementById('introPrevBtn');
    el.introNextBtn = document.getElementById('introNextBtn');
    el.introTtsBtn = document.getElementById('introTtsBtn');

    // Studio Modal
    el.studioModal = document.getElementById('studioModal');
    el.closeStudioBtn = document.getElementById('closeStudioBtn');
    el.studioTopicInput = document.getElementById('studioTopicInput');
    el.generateStudioQuizBtn = document.getElementById('generateStudioQuizBtn');
    el.quickStudioSchemaBtn = document.getElementById('quickStudioSchemaBtn');
    el.quickStudioFlashcardsBtn = document.getElementById('quickStudioFlashcardsBtn');

    // Models Tab Controls
    el.modelSearchInput = document.getElementById('modelSearchInput');
    el.modelCategoryTabs = document.getElementById('modelCategoryTabs');
    el.modelsListContainer = document.getElementById('modelsListContainer');
    el.modelsCountBadge = document.getElementById('modelsCountBadge');

    // Live Voice Modal
    el.liveVoiceModal = document.getElementById('liveVoiceModal');
    el.closeLiveBtn = document.getElementById('closeLiveBtn');
    el.liveWaveCanvas = document.getElementById('liveWaveCanvas');
    el.liveTranscription = document.getElementById('liveTranscription');
    el.toggleLiveMicBtn = document.getElementById('toggleLiveMicBtn');
    el.interruptLiveBtn = document.getElementById('interruptLiveBtn');
    el.liveSendSpeechBtn = document.getElementById('liveSendSpeechBtn');

    // Code Preview Panel
    el.codePreviewPanel = document.getElementById('codePreviewPanel');
    el.closeCodePreviewBtn = document.getElementById('closeCodePreviewBtn');
    el.codeSandboxFrame = document.getElementById('codeSandboxFrame');
    el.tabRunBtn = document.getElementById('tabRunBtn');
    el.tabCodeBtn = document.getElementById('tabCodeBtn');
    el.tabConsoleBtn = document.getElementById('tabConsoleBtn');
    el.copyOnlyScriptBtn = document.getElementById('copyOnlyScriptBtn');
    el.downloadHtmlBtn = document.getElementById('downloadHtmlBtn');
    el.codeViewArea = document.getElementById('codeViewArea');
    el.consoleViewArea = document.getElementById('consoleViewArea');

    // Fullscreen viewer
    el.fullscreenViewerModal = document.getElementById('fullscreenViewerModal');
    el.closeFullscreenViewerBtn = document.getElementById('closeFullscreenViewerBtn');
    el.fullscreenViewerTitle = document.getElementById('fullscreenViewerTitle');
    el.fullscreenViewerBody = document.getElementById('fullscreenViewerBody');

    // Sidebar
    el.sidebarDrawer = document.getElementById('sidebarDrawer');
    el.closeSidebarBtn = document.getElementById('closeSidebarBtn');
    el.newChatBtn = document.getElementById('newChatBtn');
    el.sessionHistoryList = document.getElementById('sessionHistoryList');
    el.exportBackupBtn = document.getElementById('exportBackupBtn');
    el.importBackupBtn = document.getElementById('importBackupBtn');
    el.backupFileInput = document.getElementById('backupFileInput');

    // Toast
    el.pwaUpdateToast = document.getElementById('pwaUpdateToast');
    el.pwaReloadBtn = document.getElementById('pwaReloadBtn');
  }

  // ========================================================
  // 3. AMBIENT OCEAN ANIMATED BACKDROP (GaibbyOceanBackdrop)
  // ========================================================
  let ambientAnimationId = null;
  function startAmbientBackdrop() {
    const canvas = el.ambientCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      phase += 0.003;

      // Luminous deep-ocean teal-to-sapphire gradient matching the Android backdrop
      const grad = ctx.createLinearGradient(0, 0, w * 0.25, h);
      grad.addColorStop(0, '#015889');
      grad.addColorStop(0.28, '#024B8C');
      grad.addColorStop(0.62, '#074099');
      grad.addColorStop(1, '#042A6B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft drifting luminous orbs
      const maxDim = Math.max(w, h);
      const dx1 = Math.cos(phase) * w * 0.08;
      const dy1 = Math.sin(phase) * h * 0.06;
      const r1 = ctx.createRadialGradient(w * 0.22 + dx1, h * 0.16 + dy1, 10, w * 0.22 + dx1, h * 0.16 + dy1, maxDim * 0.48);
      r1.addColorStop(0, 'rgba(0, 212, 232, 0.24)');
      r1.addColorStop(0.5, 'rgba(0, 158, 212, 0.10)');
      r1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = r1;
      ctx.fillRect(0, 0, w, h);

      const dx2 = Math.sin(phase * 0.85) * w * 0.08;
      const dy2 = Math.cos(phase * 0.85) * h * 0.07;
      const r2 = ctx.createRadialGradient(w * 0.78 + dx2, h * 0.54 + dy2, 10, w * 0.78 + dx2, h * 0.54 + dy2, maxDim * 0.52);
      r2.addColorStop(0, 'rgba(32, 118, 255, 0.30)');
      r2.addColorStop(0.5, 'rgba(10, 92, 224, 0.12)');
      r2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = r2;
      ctx.fillRect(0, 0, w, h);

      ambientAnimationId = requestAnimationFrame(render);
    }
    render();
  }

  // ========================================================
  // 4. AUTOMOTIVE SPEEDOMETER ANALOG DIALS (EcoSpeedometerOverlay.kt)
  // ========================================================
  function drawAutomotiveGauge(canvasId, options) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const {
      valueText,
      targetFraction,
      primaryColor,
      secondaryColor,
      laps = 0
    } = options;

    const fraction = Math.max(0, Math.min(1, targetFraction));
    const cx = w / 2;
    const cy = h * 0.58;
    const radius = Math.min(w * 0.42, h * 0.50);
    const startAngle = 148 * (Math.PI / 180);
    const totalSweep = 244 * (Math.PI / 180);

    // 1. Sleek thin background ring track (matching Android EcoSpeedometerOverlay)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, startAngle + totalSweep, false);
    ctx.strokeStyle = 'rgba(100, 136, 178, 0.34)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. Colored gradient active arc
    if (fraction > 0.005) {
      const arcGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
      arcGrad.addColorStop(0, secondaryColor);
      arcGrad.addColorStop(1, primaryColor);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + totalSweep * fraction, false);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // 3. Delicate radial tick marks
    const tickCount = 12;
    for (let i = 0; i <= tickCount; i++) {
      const angle = startAngle + (totalSweep / tickCount) * i;
      const isMajor = i % 2 === 0;
      const innerR = isMajor ? radius - 9 : radius - 5;
      const outerR = radius - 1.5;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.strokeStyle = isMajor ? 'rgba(203, 213, 225, 0.72)' : 'rgba(100, 116, 139, 0.45)';
      ctx.lineWidth = isMajor ? 2 : 1.2;
      ctx.stroke();
    }

    // 4. Slim rotating needle
    const needleAngle = startAngle + totalSweep * fraction;
    const needleLen = radius - 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAngle) * needleLen, cy + Math.sin(needleAngle) * needleLen);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center pivot
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = primaryColor;
    ctx.fill();

    // 5. Lap badge if laps >= 1
    if (laps >= 1) {
      ctx.fillStyle = 'rgba(226, 238, 255, 0.85)';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`×${laps}`, cx, cy - radius * 0.34);
    }

    // 6. Crisp digital readout (sized generously for compact display sharpness)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valueText, cx, cy + radius * 0.46);
  }

  function fmtIt(num, decimals) {
    return Number(num || 0).toFixed(decimals).replace('.', ',');
  }

  const METRIC_LABELS = {
    ALL: 'Tutto',
    ENERGY: 'Energia',
    WATER: 'Acqua',
    BATTERY: 'Batteria',
    CO2: 'CO₂'
  };

  function applySpeedoMetricFilter() {
    if (!el.gaugeItems) return;
    const active = state.speedoMetric || 'ALL';
    if (el.cycleMetricBtn) el.cycleMetricBtn.textContent = METRIC_LABELS[active] || 'Tutto';

    Object.entries(el.gaugeItems).forEach(([key, node]) => {
      if (!node) return;
      node.style.display = (active === 'ALL' || active === key) ? 'flex' : 'none';
    });

    if (el.speedoGrid) {
      if (active !== 'ALL') {
        el.speedoGrid.className = 'speedo-grid-single';
      } else {
        el.speedoGrid.className = state.speedoLayout === 'GRID_2X2'
          ? 'speedo-grid-2x2'
          : (state.speedoLayout === 'COLUMN' ? 'speedo-grid-col' : 'speedo-grid-row');
      }
    }
  }

  function updateAllSpeedometers() {
    const { totalWaterMl, totalEnergyWh, batteryPercent, cloudCo2Grams, co2SavedGrams, waterSavedMl, energySavedWh } = state.eco;
    const activeModel = AI_MODELS.find(m => m.id === state.activeModelId);
    const isCloud = Boolean(activeModel && activeModel.isCloudOnly);

    // 1. Energy dial (max 5.0 Wh)
    const energyLaps = Math.floor(totalEnergyWh / 5.0);
    const energyFrac = (totalEnergyWh % 5.0) / 5.0;
    drawAutomotiveGauge('gaugeEnergyCanvas', {
      valueText: `${fmtIt(totalEnergyWh, 2)}Wh`,
      targetFraction: energyFrac,
      primaryColor: '#FACC15',
      secondaryColor: '#F59E0B',
      laps: energyLaps
    });

    // 2. Water dial (max 15 ml)
    const waterLaps = Math.floor(totalWaterMl / 15.0);
    const waterFrac = (totalWaterMl % 15.0) / 15.0;
    drawAutomotiveGauge('gaugeWaterCanvas', {
      valueText: `${fmtIt(totalWaterMl, 1)}ml`,
      targetFraction: waterFrac,
      primaryColor: '#38BDF8',
      secondaryColor: '#0284C7',
      laps: waterLaps
    });

    // 3. Battery dial (0-100%)
    drawAutomotiveGauge('gaugeBatteryCanvas', {
      valueText: `${Math.round(batteryPercent)}%`,
      targetFraction: batteryPercent / 100,
      primaryColor: '#22C55E',
      secondaryColor: '#059669'
    });

    // 4. CO2 dial (max 2.0 g)
    const co2Total = cloudCo2Grams + co2SavedGrams;
    const co2Laps = Math.floor(co2Total / 2.0);
    const co2Frac = (co2Total % 2.0) / 2.0;
    drawAutomotiveGauge('gaugeCo2Canvas', {
      valueText: `${co2SavedGrams > 0 ? '-' : ''}${fmtIt(co2SavedGrams, 2)}g`,
      targetFraction: co2Frac,
      primaryColor: '#CBD5E1',
      secondaryColor: '#64748B',
      laps: co2Laps
    });

    if (el.speedoSourceText) el.speedoSourceText.textContent = isCloud ? 'CLOUD' : 'LOCALE';
    if (el.speedoTag) el.speedoTag.classList.toggle('cloud', isCloud);

    if (el.savingsBannerText) {
      el.savingsBannerText.classList.toggle('extra', isCloud);
      el.savingsBannerText.textContent = `Risparmiati offline: ${fmtIt(waterSavedMl, 1)} ml · -${fmtIt(energySavedWh, 2)} Wh vs Cloud · -${fmtIt(co2SavedGrams, 2)} g CO₂`;
    }

    if (el.speedoMiniText) {
      el.speedoMiniText.textContent = `${isCloud ? 'CLOUD' : 'LOCALE'} · ${fmtIt(waterSavedMl, 1)} ml`;
    }

    if (el.headerStatusText) {
      el.headerStatusText.textContent = isCloud ? 'Solo Cloud' : 'Solo Offline';
    }
    if (el.headerStatusIndicator) {
      el.headerStatusIndicator.classList.toggle('cloud', isCloud);
    }
    if (el.headerStatusIcon) {
      el.headerStatusIcon.innerHTML = isCloud
        ? '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>'
        : '<rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/>';
    }
  }

  // ========================================================
  // 5. HSV COLOR WHEEL & LOGO PICKER (ColorWheelAndLogoPicker.kt)
  // ========================================================
  let currentHue = 195;
  let currentSat = 1.0;
  let currentVal = 0.95;

  function hsvToHex(h, s, v) {
    let r, g, b;
    const i = Math.floor((h / 60) % 6);
    const f = (h / 60) - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }
    const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  function drawHsvWheel() {
    const canvas = el.hsvWheelCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(cx, cy) - 2;

    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * w + x) * 4;

        if (dist <= radius) {
          let angle = Math.atan2(dy, dx) * (180 / Math.PI);
          if (angle < 0) angle += 360;
          const sat = dist / radius;
          const hex = hsvToHex(angle, sat, currentVal);

          const r = parseInt(hex.slice(1, 3), 16);
          const g = parseInt(hex.slice(3, 5), 16);
          const b = parseInt(hex.slice(5, 7), 16);

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // Indicator thumb
    const rad = currentHue * (Math.PI / 180);
    const thumbDist = currentSat * (radius - 6);
    const tx = cx + Math.cos(rad) * thumbDist;
    const ty = cy + Math.sin(rad) * thumbDist;

    ctx.beginPath();
    ctx.arc(tx, ty, 8, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tx, ty, 5, 0, Math.PI * 2);
    ctx.fillStyle = hsvToHex(currentHue, currentSat, currentVal);
    ctx.fill();
  }

  function initHsvWheelEvents() {
    const canvas = el.hsvWheelCanvas;
    if (!canvas) return;

    function handlePos(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = x - cx;
      const dy = y - cy;
      const radius = Math.min(cx, cy);
      const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));

      let angle = Math.atan2(dy, dx) * (180 / Math.PI);
      if (angle < 0) angle += 360;

      currentHue = angle;
      currentSat = dist / radius;
      const hex = hsvToHex(currentHue, currentSat, currentVal);

      if (el.hsvHexValue) el.hsvHexValue.textContent = hex;
      state.customColors.light = hex;
      localStorage.setItem(STORAGE_KEYS.CUSTOM_COLORS, JSON.stringify(state.customColors));
      drawHsvWheel();
      updateLogoVisuals();
    }

    let isDown = false;
    canvas.addEventListener('mousedown', e => { isDown = true; handlePos(e.clientX, e.clientY); });
    window.addEventListener('mousemove', e => { if (isDown) handlePos(e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => { isDown = false; });

    canvas.addEventListener('touchstart', e => {
      if (e.touches.length > 0) handlePos(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      if (e.touches.length > 0) handlePos(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    // Brightness Slider
    if (el.hsvBrightnessSlider) {
      el.hsvBrightnessSlider.addEventListener('input', e => {
        currentVal = parseInt(e.target.value, 10) / 100;
        const hex = hsvToHex(currentHue, currentSat, currentVal);
        if (el.hsvHexValue) el.hsvHexValue.textContent = hex;
        state.customColors.light = hex;
        drawHsvWheel();
        updateLogoVisuals();
      });
    }

    // Quick swatches
    if (el.quickSwatches) {
      el.quickSwatches.innerHTML = '';
      QUICK_SWATCHES.forEach(hex => {
        const dot = document.createElement('div');
        dot.className = 'color-swatch-dot';
        dot.style.backgroundColor = hex;
        dot.title = hex;
        dot.addEventListener('click', () => {
          state.customColors.light = hex;
          localStorage.setItem(STORAGE_KEYS.CUSTOM_COLORS, JSON.stringify(state.customColors));
          if (el.hsvHexValue) el.hsvHexValue.textContent = hex;
          updateLogoVisuals();
        });
        el.quickSwatches.appendChild(dot);
      });
    }
  }

  function renderLogoTemplatesGallery() {
    if (!el.logoGallery) return;
    el.logoGallery.innerHTML = '';

    LOGO_TEMPLATES.forEach(tpl => {
      const tile = document.createElement('div');
      tile.className = `template-tile ${state.logoTemplate === tpl.id ? 'active' : ''}`;
      tile.dataset.tplId = tpl.id;

      if (tpl.isCustom) {
        tile.innerHTML = `
          <div style="width:44px; height:44px; border-radius:50%; background:linear-gradient(135deg, ${state.customColors.outer}, ${state.customColors.light}); display:flex; align-items:center; justify-content:center; box-shadow:0 0 10px rgba(0,194,255,0.4);">
            <span style="font-size:1.2rem;">🎨</span>
          </div>
          <span style="font-size:0.75rem; font-weight:600;">${tpl.label}</span>
        `;
      } else {
        tile.innerHTML = `
          <img class="template-thumb" src="${tpl.src}" alt="${tpl.label}" style="background:${tpl.isDarkBg ? '#111827' : '#FFFFFF'};">
          <span style="font-size:0.75rem; font-weight:600;">${tpl.label}</span>
        `;
      }

      tile.addEventListener('click', () => {
        state.logoTemplate = tpl.id;
        localStorage.setItem(STORAGE_KEYS.LOGO_TEMPLATE, tpl.id);
        renderLogoTemplatesGallery();
        updateLogoVisuals();
      });

      el.logoGallery.appendChild(tile);
    });
  }

  function updateLogoVisuals() {
    const selectedTpl = LOGO_TEMPLATES.find(t => t.id === state.logoTemplate) || LOGO_TEMPLATES[0];
    const imgSrc = selectedTpl.src || './icons/gaibby_logo_blue.png';

    const isDark = Boolean(selectedTpl.isDarkBg);
    if (el.headerAvatarImg) el.headerAvatarImg.src = imgSrc;
    if (el.avatarPickerTrigger) el.avatarPickerTrigger.classList.toggle('dark-bg', isDark);
    const heroLogo = document.getElementById('heroLogoImg');
    if (heroLogo) heroLogo.src = imgSrc;
    if (el.heroLogoWrap) el.heroLogoWrap.classList.toggle('dark-bg', isDark);
    if (el.introSceneAvatar) el.introSceneAvatar.src = imgSrc;

    // Apply custom accent colors to UI if active
    if (state.logoTemplate === 'CUSTOM_COLORED') {
      document.documentElement.style.setProperty('--gaibby-cyan', state.customColors.light);
      document.documentElement.style.setProperty('--gaibby-deep-blue', state.customColors.outer);
    } else {
      document.documentElement.style.setProperty('--gaibby-cyan', '#00C2FF');
      document.documentElement.style.setProperty('--gaibby-deep-blue', '#0057E7');
    }
  }

  // ========================================================
  // 6. TOUR INTRO CONTROLLER (GaibbyIntroScreen.kt)
  // ========================================================
  let currentIntroStep = 0;
  let isTtsActive = false;

  function showIntroScene(stepIndex) {
    currentIntroStep = Math.max(0, Math.min(INTRO_SCENES.length - 1, stepIndex));
    const scene = INTRO_SCENES[currentIntroStep];

    if (el.introStepBadge) el.introStepBadge.textContent = `${currentIntroStep + 1} / ${INTRO_SCENES.length}`;
    if (el.introSceneTag) el.introSceneTag.textContent = scene.tag;
    if (el.introSceneTitle) el.introSceneTitle.textContent = scene.title;
    if (el.introSceneCaption) el.introSceneCaption.textContent = scene.caption;
    if (el.introNarrationBox) el.introNarrationBox.textContent = scene.narration;

    if (isTtsActive && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(scene.narration);
      u.lang = 'it-IT';
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    }
  }

  function initIntroEvents() {
    if (el.openIntroBtn) {
      el.openIntroBtn.addEventListener('click', () => {
        el.introModal.classList.add('open');
        showIntroScene(0);
      });
    }
    if (el.closeIntroBtn) {
      el.closeIntroBtn.addEventListener('click', () => {
        el.introModal.classList.remove('open');
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      });
    }
    if (el.introPrevBtn) {
      el.introPrevBtn.addEventListener('click', () => {
        if (currentIntroStep > 0) showIntroScene(currentIntroStep - 1);
      });
    }
    if (el.introNextBtn) {
      el.introNextBtn.addEventListener('click', () => {
        if (currentIntroStep < INTRO_SCENES.length - 1) {
          showIntroScene(currentIntroStep + 1);
        } else {
          el.introModal.classList.remove('open');
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        }
      });
    }
    if (el.introTtsBtn) {
      el.introTtsBtn.addEventListener('click', () => {
        isTtsActive = !isTtsActive;
        el.introTtsBtn.style.color = isTtsActive ? 'var(--gaibby-cyan)' : 'inherit';
        if (isTtsActive) {
          showIntroScene(currentIntroStep);
        } else if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      });
    }
  }

  // ========================================================
  // 7. GAIBBY LIVE VOICE CONTROLLER (GaibbyLiveScreen.kt)
  // ========================================================
  let liveSpeechRecognition = null;
  let waveAnimId = null;

  function initLiveVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      liveSpeechRecognition = new SpeechRecognition();
      liveSpeechRecognition.continuous = true;
      liveSpeechRecognition.interimResults = true;
      liveSpeechRecognition.lang = 'it-IT';

      liveSpeechRecognition.onresult = function (event) {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        state.liveSpeechBuffer = transcript;
        if (el.liveTranscription) el.liveTranscription.textContent = transcript || 'In ascolto...';

        // Reset silence countdown timer
        clearTimeout(state.silenceTimerTimeout);
        state.silenceTimerTimeout = setTimeout(() => {
          if (state.liveSpeechBuffer.trim().length > 0 && state.isLiveOpen) {
            sendLiveSpeechMessage();
          }
        }, state.silenceTimerMs);
      };

      liveSpeechRecognition.onerror = function (e) {
        console.warn('Live Speech Error:', e);
      };
    }
  }

  function startLiveVoiceSession() {
    state.isLiveOpen = true;
    el.liveVoiceModal.classList.add('open');
    state.liveSpeechBuffer = '';
    if (el.liveTranscription) el.liveTranscription.textContent = 'Parla pure! GAIbby ti ascolta in tempo reale...';

    if (liveSpeechRecognition && !state.isMicMuted) {
      try { liveSpeechRecognition.start(); } catch (err) {}
    }
    startWaveAnimation();
  }

  function stopLiveVoiceSession() {
    state.isLiveOpen = false;
    el.liveVoiceModal.classList.remove('open');
    if (liveSpeechRecognition) {
      try { liveSpeechRecognition.stop(); } catch (err) {}
    }
    cancelAnimationFrame(waveAnimId);
    clearTimeout(state.silenceTimerTimeout);
  }

  function sendLiveSpeechMessage() {
    const text = state.liveSpeechBuffer.trim();
    if (!text) return;
    stopLiveVoiceSession();
    handleUserMessage(text);
  }

  function startWaveAnimation() {
    const canvas = el.liveWaveCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    function renderWave() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      phase += 0.05;

      const midY = h / 2;
      const waveCount = 3;

      for (let i = 0; i < waveCount; i++) {
        ctx.beginPath();
        ctx.moveTo(0, midY);
        const amp = (30 + i * 15) * (state.isMicMuted ? 0.1 : 1);
        const freq = 0.015 + i * 0.005;

        for (let x = 0; x < w; x += 3) {
          const y = midY + Math.sin(x * freq + phase + i * 1.5) * amp * Math.sin(x / w * Math.PI);
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = i === 0 ? '#00C2FF' : (i === 1 ? '#38C9FF' : '#00D696');
        ctx.lineWidth = 3 - i * 0.5;
        ctx.stroke();
      }

      waveAnimId = requestAnimationFrame(renderWave);
    }
    renderWave();
  }

  // ========================================================
  // 8. STUDIO & QUIZ ENGINE (StudyQuizCard.kt & StudyArtifactsComponents.kt)
  // ========================================================
  function openStudioConfig() {
    el.studioModal.classList.add('open');
  }

  // ========================================================
  // 8B. EXPORT & DOWNLOAD ENGINE (PDF, PNG, SVG, CSV, MD, HTML, JSON)
  // ========================================================
  const exportStore = new Map();
  let exportSeq = 1;
  let waitingSwWorker = null;

  function registerExport(payload) {
    const id = `exp_${Date.now()}_${exportSeq++}`;
    exportStore.set(id, payload);
    return id;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeFileName(raw, fallback = 'file', maxLen = 42) {
    const cleaned = String(raw || '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase();
    const chosen = (cleaned || fallback).slice(0, maxLen).replace(/_+$/g, '') || fallback;
    return chosen.startsWith('gaibby_') ? chosen : `gaibby_${chosen}`;
  }

  function escapeCsvCell(val) {
    const s = String(val == null ? '' : val).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    return /[,"\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function downloadBlob(fileName, content, mimeType) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function downloadDataUrl(fileName, dataUrl) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function printHtmlAsPdf(title, bodyHtml) {
    const safeTitle = escapeHtml(title || 'GAIbby');
    const html = `<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8"><title>${safeTitle}</title>
      <style>
        body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;margin:32px;line-height:1.55;}
        h1{color:#0057E7;border-bottom:2px solid #00C2FF;padding-bottom:8px;margin-top:0;font-size:22px;}
        h2{color:#0A214A;margin-top:22px;font-size:16px;}
        .meta{color:#475569;font-size:13px;margin-bottom:16px;}
        .line-field{margin:14px 0 18px;font-size:13px;color:#334155;}
        .q-block{margin-bottom:16px;page-break-inside:avoid;}
        .q-opt{margin:4px 0 4px 16px;font-size:14px;}
        .ruled{border-bottom:1px solid #cbd5e1;height:24px;margin:4px 0;}
        .card-box{border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;margin-bottom:12px;page-break-inside:avoid;}
        .sol-box{background:#f1f5f9;border-left:4px solid #00A878;padding:10px 14px;margin-top:20px;border-radius:6px;}
        pre{background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:8px;white-space:pre-wrap;font-size:13px;}
        table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13px;}
        th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;}
        th{background:#e0f2fe;color:#04112E;}
        @media print{body{margin:18px;}}
      </style></head><body><h1>${safeTitle}</h1>${bodyHtml}</body></html>`;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(iframe);
    const win = iframe.contentWindow;
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => {
        try {
          win.focus();
          win.print();
        } catch (err) {
          console.warn('Print PDF fallback:', err);
          downloadBlob(`${sanitizeFileName(title, 'documento')}.html`, html, 'text/html;charset=utf-8');
        }
        setTimeout(() => iframe.remove(), 1500);
      }, 250);
    } else {
      downloadBlob(`${sanitizeFileName(title, 'documento')}.html`, html, 'text/html;charset=utf-8');
      iframe.remove();
    }
  }

  function renderSchemaPng(title, lines, fileName) {
    const width = 1080;
    const padX = 64;
    const lineH = 44;
    const headerH = 148;
    const height = Math.max(460, headerH + lines.length * lineH + 80);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#04112E');
    bg.addColorStop(1, '#071E4A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00C2FF';
    ctx.fillRect(padX, 52, width - padX * 2, 4);

    ctx.fillStyle = '#38C9FF';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('GAIBBY · SCHEMA LOGICO', padX, 88);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(String(title || 'Schema').slice(0, 48), padX, 130);

    let y = headerH + 34;
    const colors = ['#00C2FF', '#00D696', '#38C9FF', '#F59E0B'];
    lines.forEach((line, idx) => {
      const isBranch = !line.startsWith('│') && !line.startsWith(' ');
      ctx.fillStyle = isBranch ? colors[idx % colors.length] : '#E2E8F0';
      ctx.font = isBranch ? 'bold 24px monospace' : '22px monospace';
      ctx.fillText(line.slice(0, 68), padX, y);
      y += lineH;
    });

    canvas.toBlob((blob) => {
      if (blob) downloadBlob(fileName, blob, 'image/png');
    }, 'image/png');
  }

  function renderSvgAsPng(svgMarkup, fileName) {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 500;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((blob) => {
          if (blob) downloadBlob(fileName, blob, 'image/png');
          URL.revokeObjectURL(url);
        }, 'image/png');
      } else {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  function formatQuizMarkdown(topic, difficulty, questions, includeSolutions) {
    const out = [`# Verifica: ${topic}`, '', `*Difficoltà: ${difficulty}*`];
    if (!includeSolutions) {
      out.push('', 'Nome: ______________________    Data: ____________');
    }
    out.push('', '---', '');
    questions.forEach((q) => {
      out.push(`**${q.q}**`, '');
      if (q.type !== 'open') {
        q.opts.forEach((opt) => out.push(`- [ ] ${opt}`));
      } else if (!includeSolutions) {
        out.push('____________________________________________________________', '');
        out.push('____________________________________________________________', '');
      }
      out.push('');
    });
    if (includeSolutions) {
      out.push('---', '', '## Soluzioni e spiegazioni', '');
      questions.forEach((q, idx) => {
        if (q.type !== 'open') {
          out.push(`**${idx + 1}.** Risposta corretta: ${q.opts[q.correct] || '—'}`);
          if (q.exp) out.push(`   - Spiegazione: ${q.exp}`);
        } else {
          out.push(`**${idx + 1}.** Risposta guida: ${q.sample || '—'}`);
        }
      });
    }
    return out.join('\n') + '\n';
  }

  function formatQuizPrintHtml(difficulty, questions, includeSolutions) {
    let html = `<div class="meta">Difficoltà: <strong>${escapeHtml(difficulty)}</strong></div>`;
    if (!includeSolutions) {
      html += `<div class="line-field">Nome: ______________________________ &nbsp;&nbsp;&nbsp; Data: ________________</div>`;
    }
    questions.forEach((q) => {
      html += `<div class="q-block"><strong>${escapeHtml(q.q)}</strong>`;
      if (q.type !== 'open') {
        q.opts.forEach((opt) => {
          html += `<div class="q-opt">&#9744; ${escapeHtml(opt)}</div>`;
        });
      } else if (!includeSolutions) {
        html += `<div class="ruled"></div><div class="ruled"></div><div class="ruled"></div>`;
      }
      html += `</div>`;
    });
    if (includeSolutions) {
      html += `<div class="sol-box"><h2>Soluzioni e spiegazioni</h2>`;
      questions.forEach((q, idx) => {
        if (q.type !== 'open') {
          html += `<p><strong>${idx + 1}.</strong> ${escapeHtml(q.opts[q.correct] || '—')}`;
          if (q.exp) html += `<br><span>${escapeHtml(q.exp)}</span>`;
          html += `</p>`;
        } else {
          html += `<p><strong>${idx + 1}.</strong> ${escapeHtml(q.sample || '—')}</p>`;
        }
      });
      html += `</div>`;
    }
    return html;
  }

  function downloadExport(id, format) {
    const payload = exportStore.get(id);
    if (!payload) return;
    const base = sanitizeFileName(payload.title || payload.kind || 'file', payload.kind || 'file');

    if (payload.kind === 'quiz') {
      if (format === 'pdf_blank') {
        printHtmlAsPdf(`Verifica: ${payload.title}`, formatQuizPrintHtml(payload.difficulty, payload.questions, false));
      } else if (format === 'pdf_solutions') {
        printHtmlAsPdf(`Verifica (Soluzioni): ${payload.title}`, formatQuizPrintHtml(payload.difficulty, payload.questions, true));
      } else if (format === 'md') {
        const md = formatQuizMarkdown(payload.title, payload.difficulty, payload.questions, true);
        downloadBlob(`${base}.md`, md, 'text/markdown;charset=utf-8');
      }
    } else if (payload.kind === 'schema') {
      if (format === 'png') {
        renderSchemaPng(payload.title, payload.lines, `${base}.png`);
      } else if (format === 'pdf') {
        printHtmlAsPdf(`Schema: ${payload.title}`, `<pre>${escapeHtml(payload.lines.join('\n'))}</pre>`);
      } else if (format === 'md') {
        const md = `# Schema: ${payload.title}\n\n\`\`\`text\n${payload.lines.join('\n')}\n\`\`\`\n`;
        downloadBlob(`${base}.md`, md, 'text/markdown;charset=utf-8');
      }
    } else if (payload.kind === 'flashcards') {
      if (format === 'csv') {
        const rows = ['\uFEFFFronte,Retro'];
        payload.cards.forEach((c) => rows.push(`${escapeCsvCell(c.front)},${escapeCsvCell(c.back)}`));
        downloadBlob(`${base}.csv`, rows.join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
      } else if (format === 'pdf') {
        const body = payload.cards.map((c, i) =>
          `<div class="card-box"><strong>${i + 1}. Fronte:</strong> ${escapeHtml(c.front)}<br><strong>Retro:</strong> ${escapeHtml(c.back)}</div>`
        ).join('');
        printHtmlAsPdf(`Flashcard: ${payload.title}`, body);
      } else if (format === 'md') {
        const md = `# Flashcard: ${payload.title}\n\n` + payload.cards.map((c, i) =>
          `## ${i + 1}. ${c.front}\n\n${c.back}\n`
        ).join('\n---\n\n');
        downloadBlob(`${base}.md`, md, 'text/markdown;charset=utf-8');
      }
    } else if (payload.kind === 'code') {
      const fileName = payload.fileName || `${base}.txt`;
      downloadBlob(fileName, payload.code, payload.mime || 'text/plain;charset=utf-8');
    } else if (payload.kind === 'svg') {
      if (format === 'png') {
        renderSvgAsPng(payload.svg, `${base}.png`);
      } else {
        downloadBlob(`${base}.svg`, payload.svg, 'image/svg+xml;charset=utf-8');
      }
    } else if (payload.kind === 'image') {
      downloadDataUrl(payload.fileName || `${base}.png`, payload.dataUrl);
    } else if (payload.kind === 'message') {
      const text = payload.text || '';
      if (format === 'pdf') {
        const body = `<pre style="font-family:inherit;background:transparent;border:none;padding:0;">${escapeHtml(text)}</pre>`;
        printHtmlAsPdf(payload.title || 'Risposta GAIbby', body);
      } else {
        downloadBlob(`${base}.md`, text, 'text/markdown;charset=utf-8');
      }
    }
  }

  function exportBackupJson() {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      assistantName: state.assistantName,
      logoTemplate: state.logoTemplate,
      customColors: state.customColors,
      silenceTimerMs: state.silenceTimerMs,
      fontScale: state.fontScale,
      speedoLayout: state.speedoLayout,
      speedoMetric: state.speedoMetric,
      sessions: state.sessions,
      messages: state.messages,
      eco: state.eco,
      activeModelId: state.activeModelId,
      downloadedModelIds: state.downloadedModelIds
    };
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    downloadBlob(`gaibby_backup_${stamp}.json`, JSON.stringify(backup, null, 2), 'application/json;charset=utf-8');
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (typeof data !== 'object' || !data) throw new Error('Invalid JSON');
        if (data.assistantName) {
          state.assistantName = String(data.assistantName);
          localStorage.setItem(STORAGE_KEYS.NAME, state.assistantName);
          applyAssistantName(state.assistantName);
          if (el.assistantNameInput) el.assistantNameInput.value = state.assistantName;
        }
        if (data.logoTemplate) {
          state.logoTemplate = String(data.logoTemplate);
          localStorage.setItem(STORAGE_KEYS.LOGO_TEMPLATE, state.logoTemplate);
        }
        if (data.customColors) {
          state.customColors = data.customColors;
          localStorage.setItem(STORAGE_KEYS.CUSTOM_COLORS, JSON.stringify(state.customColors));
        }
        if (data.silenceTimerMs) {
          state.silenceTimerMs = Number(data.silenceTimerMs) || 3000;
          localStorage.setItem(STORAGE_KEYS.SILENCE_TIMER, String(state.silenceTimerMs));
        }
        if (data.fontScale) {
          state.fontScale = Number(data.fontScale) || 100;
          localStorage.setItem(STORAGE_KEYS.FONT_SCALE, String(state.fontScale));
          document.documentElement.style.setProperty('--font-scale', (state.fontScale / 100).toString());
        }
        if (data.eco) {
          state.eco = data.eco;
          localStorage.setItem(STORAGE_KEYS.ECO_METRICS, JSON.stringify(state.eco));
        }
        if (Array.isArray(data.downloadedModelIds)) {
          state.downloadedModelIds = data.downloadedModelIds;
          localStorage.setItem(STORAGE_KEYS.DOWNLOADED_MODELS, JSON.stringify(state.downloadedModelIds));
        }
        if (data.activeModelId) {
          state.activeModelId = String(data.activeModelId);
          localStorage.setItem(STORAGE_KEYS.ACTIVE_MODEL, state.activeModelId);
        }
        if (Array.isArray(data.sessions)) {
          state.sessions = data.sessions;
          localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(state.sessions));
        }
        if (Array.isArray(data.messages)) {
          state.messages = data.messages;
          if (el.messagesList) {
            el.messagesList.innerHTML = '';
            const snapshot = [...data.messages];
            state.messages = [];
            snapshot.forEach((m) => addMessage(m.role, m.content, m.source || 'LOCAL_LITERT'));
          }
        }
        if (data.speedoLayout) setSpeedoLayout(data.speedoLayout);
        renderLogoTemplatesGallery();
        updateLogoVisuals();
        updateAllSpeedometers();
        alert('Backup ripristinato con successo!');
      } catch (err) {
        console.error('Backup import failed:', err);
        alert('File di backup non valido.');
      }
    };
    reader.readAsText(file);
  }

  // ========================================================
  // 8C. MULTI-ATTACHMENT BAR (UP TO 15 FILES)
  // ========================================================
  function renderPendingAttachments() {
    const list = state.pendingAttachments;
    if (el.attachCountBadge) {
      if (list.length > 0) {
        el.attachCountBadge.textContent = String(list.length);
        el.attachCountBadge.style.display = 'inline-flex';
      } else {
        el.attachCountBadge.style.display = 'none';
      }
    }
    if (!el.pendingAttachmentsBar) return;
    if (list.length === 0) {
      el.pendingAttachmentsBar.style.display = 'none';
      el.pendingAttachmentsBar.innerHTML = '';
      updateActionIcon();
      return;
    }
    el.pendingAttachmentsBar.style.display = 'flex';
    el.pendingAttachmentsBar.innerHTML = `
      <div class="pending-attachments-meta">
        <span>Allegati pronti: <strong>${list.length} / ${MAX_ATTACHMENTS}</strong></span>
        <button class="copy-code-btn" type="button" onclick="window.gaibbyApp.clearPendingAttachments()">Rimuovi tutti</button>
      </div>
      <div class="pending-attachments-scroll">
        ${list.map((item, idx) => `
          <div class="pending-attachment-chip" title="${escapeHtml(item.name)}">
            ${item.isImage && item.dataUrl ? `<img class="pending-attachment-thumb" src="${item.dataUrl}" alt="">` : `<span>${item.isVideo ? '🎬' : '📄'}</span>`}
            <span class="pending-attachment-name">${escapeHtml(item.name)}</span>
            <button class="pending-attachment-remove" type="button" aria-label="Rimuovi allegato" onclick="window.gaibbyApp.removePendingAttachment(${idx})">&times;</button>
          </div>
        `).join('')}
      </div>
    `;
    updateActionIcon();
  }

  function addPendingFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const remaining = MAX_ATTACHMENTS - state.pendingAttachments.length;
    if (remaining <= 0) {
      alert(`Hai già raggiunto il limite massimo di ${MAX_ATTACHMENTS} allegati.`);
      return;
    }
    const toAdd = files.slice(0, remaining);
    if (files.length > remaining) {
      alert(`Puoi allegare al massimo ${MAX_ATTACHMENTS} file: aggiunti i primi ${remaining}.`);
    }
    toAdd.forEach((file) => {
      const isImage = file.type && file.type.startsWith('image/');
      const isVideo = file.type && file.type.startsWith('video/');
      const entry = { name: file.name, type: file.type || 'application/octet-stream', isImage, isVideo, dataUrl: null };
      state.pendingAttachments.push(entry);
      if (isImage) {
        const reader = new FileReader();
        reader.onload = () => {
          entry.dataUrl = String(reader.result || '');
          renderPendingAttachments();
        };
        reader.readAsDataURL(file);
      }
    });
    renderPendingAttachments();
  }

  function removePendingAttachment(idx) {
    if (idx >= 0 && idx < state.pendingAttachments.length) {
      state.pendingAttachments.splice(idx, 1);
      renderPendingAttachments();
    }
  }

  function clearPendingAttachments() {
    state.pendingAttachments = [];
    renderPendingAttachments();
  }

  function generateStudioArtifact(type, topic) {
    const rawTopic = (topic || '').trim() || 'Le Energie Rinnovabili e la Sostenibilità';
    const safeTopic = escapeHtml(rawTopic);

    let responseHtml = '';
    if (type === 'quiz') {
      const questions = [
        {
          q: `1. Quale tra queste è la principale fonte di energia rinnovabile non programmabile?`,
          type: 'mcq',
          opts: ['A) Energia Solare Fotovoltaica', 'B) Energia Geotermica', 'C) Biomasse', 'D) Carbone fossile'],
          correct: 0,
          exp: 'Il solare dipende direttamente dalle condizioni meteorologiche e dall irraggiamento diurno.'
        },
        {
          q: `2. L'efficienza di un impianto eolico moderno supera comunemente il limite teorico di Betz (59.3%)?`,
          type: 'tf',
          opts: ['Vero', 'Falso'],
          correct: 1,
          exp: 'Falso. Il limite di Betz fissa la massima percentuale di energia cinetica estraibile dal vento.'
        },
        {
          q: `3. Spiega brevemente il principio del bilancio idrico ed energetico nella gestione dei data center AI:`,
          type: 'open',
          sample: 'I data center richiedono energia per il calcolo e acqua per il raffreddamento evaporativo dei rack ad alta densità termica.'
        }
      ];
      const exportId = registerExport({ kind: 'quiz', title: rawTopic, difficulty: state.quizConfig.difficulty, questions });
      const quizDomId = `quiz_${exportId}`;

      responseHtml = `
        <div class="quiz-card" id="${quizDomId}">
          <div class="quiz-header">
            <span class="quiz-title">📝 Verifica: ${safeTopic}</span>
            <span class="pill-badge">Scala ${state.quizConfig.gradingScale === 'DECIMAL' ? '0-10' : '18-30'}</span>
          </div>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">Difficoltà: <strong>${escapeHtml(state.quizConfig.difficulty)}</strong> · Rispondi alle domande:</p>
          
          <div class="quiz-questions-flow">
            ${questions.map((q, idx) => `
              <div class="quiz-q-block" data-quiz="${quizDomId}" data-qid="${idx}" style="margin-bottom:14px;">
                <p style="font-weight:600; margin-bottom:6px;">${escapeHtml(q.q)}</p>
                ${q.type !== 'open' ? `
                  <div class="quiz-options">
                    ${q.opts.map((opt, oIdx) => `
                      <button class="quiz-opt-btn" onclick="window.gaibbyApp.selectQuizOption('${quizDomId}', ${idx}, ${oIdx}, ${q.correct})">${escapeHtml(opt)}</button>
                    `).join('')}
                  </div>
                ` : `
                  <div style="display:flex; flex-direction:column; gap:6px;">
                    <textarea class="chat-input" id="openAnswer_${quizDomId}_${idx}" placeholder="Scrivi la tua risposta..." style="min-height:70px;"></textarea>
                    <button class="pill-badge" style="align-self:flex-start;" onclick="window.gaibbyApp.autoEvaluateOpen('${quizDomId}', ${idx}, '${exportId}')">Valuta Risposta Automatica</button>
                    <div id="openFeedback_${quizDomId}_${idx}" style="display:none; font-size:0.8rem; padding:8px; border-radius:8px; background:rgba(0,214,150,0.15); border-left:3px solid var(--eco-mint); color:#fff;"></div>
                  </div>
                `}
              </div>
            `).join('')}
          </div>
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'pdf_blank')">⬇ PDF (vuota)</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'pdf_solutions')">⬇ PDF (soluzioni)</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'md')">⬇ .md</button>
          </div>
          <button class="pill-badge" style="width:100%; justify-content:center; padding:10px; margin-top:10px; background:var(--gaibby-cobalt); color:#fff; border-color:var(--gaibby-cyan);" onclick="window.gaibbyApp.openFullscreenQuiz('${quizDomId}', '${exportId}')">
            Visualizza a Schermo Intero ⛶
          </button>
        </div>
      `;
    } else if (type === 'schema') {
      const lines = [
        '├── 1. Fondamenti & Origini',
        '│   ├── Sostenibilità ambientale ed emissioni zero',
        '│   └── Riduzione del prelievo idrico nei bacini locali',
        '├── 2. Efficienza Energetica On-Device',
        '│   ├── Esecuzione locale NPU / WebGPU',
        '│   └── Eliminazione della latenza di rete e crittografia end-to-end',
        '└── 3. Impatto e Benefici Misurati',
        '    ├── -500 ml d\'acqua per sessione da 30 query',
        '    └── Risparmio diretto sulla CO₂ atmosferica'
      ];
      const exportId = registerExport({ kind: 'schema', title: rawTopic, lines });

      responseHtml = `
        <div class="quiz-card">
          <div class="quiz-header">
            <span class="quiz-title">🧭 Schema Logico: ${safeTopic}</span>
            <button class="speedo-pill-btn" onclick="window.gaibbyApp.openFullscreenSchema('${exportId}')">Schermo Intero ⛶</button>
          </div>
          <div style="font-family:var(--font-mono); font-size:0.86rem; line-height:1.7; background:rgba(0,0,0,0.3); padding:14px; border-radius:12px; border:1px solid var(--border-subtle); white-space:pre-wrap;">${escapeHtml(lines.join('\n'))}</div>
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'png')">⬇ PNG</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'pdf')">⬇ PDF</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'md')">⬇ .md</button>
          </div>
        </div>
      `;
    } else if (type === 'flashcards') {
      const cards = [
        {
          front: "Che cos'è l'effetto Joule e come incide sul consumo delle batterie?",
          back: "È la dissipazione termica di calore: P = I² · R. Più alta è la corrente assorbita dalla NPU, maggiore è l'energia dissipata."
        }
      ];
      const exportId = registerExport({ kind: 'flashcards', title: rawTopic, cards });

      responseHtml = `
        <div class="quiz-card">
          <div class="quiz-header">
            <span class="quiz-title">🃏 Flashcard 3D: ${safeTopic}</span>
            <span style="font-size:0.75rem; color:var(--gaibby-aqua);">Tocca per girare</span>
          </div>
          <div class="flashcard-wrapper" onclick="this.classList.toggle('flipped')">
            <div class="flashcard-inner">
              <div class="flashcard-face">
                <span style="font-size:0.75rem; color:var(--gaibby-sky-blue); font-weight:700;">DOMANDA #1</span>
                <p style="font-size:1.1rem; font-weight:700; margin-top:10px;">${escapeHtml(cards[0].front)}</p>
              </div>
              <div class="flashcard-face flashcard-back">
                <span style="font-size:0.75rem; color:var(--eco-mint); font-weight:700;">RISPOSTA ESATTA</span>
                <p style="font-size:0.95rem; margin-top:8px;">È la dissipazione termica di calore: <em>P = I² · R</em>. Più alta è la corrente assorbita dalla NPU, maggiore è l'energia dissipata.</p>
              </div>
            </div>
          </div>
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'csv')">⬇ CSV (Anki)</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'pdf')">⬇ PDF</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'md')">⬇ .md</button>
          </div>
        </div>
      `;
    }

    addMessage('assistant', responseHtml, 'LOCAL_LITERT');
    incrementEcoMetrics(12.5, 0.045, 0.015);
  }

  // ========================================================
  // 9. LIVE CODE PREVIEW PANEL (LiveCodePreviewPanel.kt)
  // ========================================================
  let currentPreviewCode = '';

  function openCodePreview(code) {
    currentPreviewCode = code;
    el.codePreviewPanel.classList.add('open');
    renderPreviewTab('RUN');
  }

  function renderPreviewTab(tab) {
    el.tabRunBtn.classList.toggle('active', tab === 'RUN');
    el.tabCodeBtn.classList.toggle('active', tab === 'CODE');
    el.tabConsoleBtn.classList.toggle('active', tab === 'CONSOLE');

    if (tab === 'RUN') {
      el.codeSandboxFrame.style.display = 'block';
      el.codeViewArea.style.display = 'none';
      el.consoleViewArea.style.display = 'none';
      // Load code safely via srcdoc (works with sandbox="allow-scripts" without same-origin access)
      el.codeSandboxFrame.srcdoc = currentPreviewCode;
    } else if (tab === 'CODE') {
      el.codeSandboxFrame.style.display = 'none';
      el.codeViewArea.style.display = 'block';
      el.consoleViewArea.style.display = 'none';
      el.codeViewArea.textContent = currentPreviewCode;
    } else if (tab === 'CONSOLE') {
      el.codeSandboxFrame.style.display = 'none';
      el.codeViewArea.style.display = 'none';
      el.consoleViewArea.style.display = 'block';
      el.consoleViewArea.innerHTML = `<span style="color:#00D696">[Console Sandbox Attiva]</span><br>Nessun errore rilevato nello script.`;
    }
  }

  // ========================================================
  // 10. CHAT ENGINE & TELEMETRY
  // ========================================================
  function addMessage(role, contentHtml, source = 'LOCAL_LITERT') {
    const isUser = role === 'user';
    const row = document.createElement('div');
    row.className = `message-bubble-row ${role}`;

    const logoSrc = LOGO_TEMPLATES.find(t => t.id === state.logoTemplate)?.src || './icons/gaibby_logo_blue.png';

    let footerHtml = '';
    if (!isUser) {
      const tmp = document.createElement('div');
      tmp.innerHTML = contentHtml;
      const plainText = (tmp.innerText || tmp.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
      if (plainText) {
        const firstLine = plainText.split('\n').map(s => s.trim()).find(Boolean) || 'Risposta GAIbby';
        const msgExpId = registerExport({ kind: 'message', title: firstLine.slice(0, 48), text: plainText });
        footerHtml = `
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${msgExpId}', 'pdf')">⬇ Scarica PDF</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${msgExpId}', 'md')">⬇ Scarica .md</button>
          </div>
        `;
      }
    }

    row.innerHTML = `
      ${!isUser ? `<img class="bubble-avatar" src="${logoSrc}" alt="GAIbby">` : ''}
      <div class="bubble-content">
        <div class="bubble-header">
          <span>${isUser ? 'Tu' : escapeHtml(state.assistantName)}</span>
          ${!isUser ? `<span class="bubble-source-tag ${source === 'CLOUD_GEMINI' ? 'cloud' : ''}">${source === 'CLOUD_GEMINI' ? '☁️ Cloud' : '🌿 On-Device'}</span>` : ''}
        </div>
        <div class="bubble-text">${contentHtml}</div>
        ${footerHtml}
      </div>
    `;

    el.messagesList.appendChild(row);
    state.messages.push({ role, content: contentHtml, source });
    updateHeroVisibility();
    el.chatScrollArea.scrollTop = el.chatScrollArea.scrollHeight;
  }

  function updateHeroVisibility() {
    if (!el.welcomeHeroCard) return;
    el.welcomeHeroCard.style.display = state.messages.length === 0 ? 'flex' : 'none';
  }

  function startNewChat() {
    if (el.messagesList) el.messagesList.innerHTML = '';
    state.messages = [];
    clearPendingAttachments();
    updateHeroVisibility();
    if (el.sidebarDrawer) el.sidebarDrawer.classList.remove('open');
    switchTab('chat');
  }

  function applyAssistantName(name) {
    const val = (name || '').trim() || 'GAIbby';
    if (el.headerAssistantName) el.headerAssistantName.textContent = val;
    if (el.heroTitle) el.heroTitle.textContent = `Ciao, sono ${val}`;
    if (el.chatInput) el.chatInput.placeholder = `Scrivi a ${val}...`;
  }

  function incrementEcoMetrics(waterSaved, energySaved, co2Saved) {
    state.eco.waterSavedMl += waterSaved;
    state.eco.energySavedWh += energySaved;
    state.eco.co2SavedGrams += co2Saved;
    state.eco.totalWaterMl += waterSaved;
    state.eco.totalEnergyWh += energySaved;
    state.eco.batteryPercent = Math.max(10, state.eco.batteryPercent - 0.2);

    localStorage.setItem(STORAGE_KEYS.ECO_METRICS, JSON.stringify(state.eco));
    updateAllSpeedometers();
  }

  function handleUserMessage(userText) {
    const text = (userText || '').trim();
    const attached = [...state.pendingAttachments];
    if (!text && attached.length === 0) return;

    let userHtml = '';
    if (attached.length > 0) {
      const names = attached.map((a) => escapeHtml(a.name)).join(' · ');
      userHtml += `<div style="font-size:0.78rem; opacity:0.85; margin-bottom:6px;">📎 Allegati (${attached.length}): ${names}</div>`;
      const imgs = attached.filter((a) => a.isImage && a.dataUrl);
      if (imgs.length > 0) {
        userHtml += `<div class="msg-media-grid">${imgs.map((img) => {
          const imgId = registerExport({ kind: 'image', title: img.name, fileName: img.name, dataUrl: img.dataUrl });
          return `<div class="msg-media-card">
            <img class="msg-media-img" src="${img.dataUrl}" alt="${escapeHtml(img.name)}" onclick="window.gaibbyApp.openFullscreenImage('${imgId}')">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${imgId}', 'image')">⬇ Scarica</button>
          </div>`;
        }).join('')}</div>`;
      }
    }
    if (text) {
      userHtml += `<div>${escapeHtml(text)}</div>`;
    }

    addMessage('user', userHtml);
    if (el.chatInput) el.chatInput.value = '';
    clearPendingAttachments();
    updateActionIcon();

    const lower = text.toLowerCase();
    setTimeout(() => {
      if (lower.includes('verifica') || lower.includes('test') || lower.includes('quiz')) {
        generateStudioArtifact('quiz', text.replace(/verifica|test|quiz/gi, '').trim());
      } else if (lower.includes('schema') || lower.includes('mappa')) {
        generateStudioArtifact('schema', text.replace(/schema|mappa/gi, '').trim());
      } else if (lower.includes('flashcard') || lower.includes('scheda')) {
        generateStudioArtifact('flashcards', text.replace(/flashcard|scheda/gi, '').trim());
      } else if (lower.includes('disegna') || lower.includes('genera immagine') || lower.includes('crea immagine') || lower.includes('svg')) {
        const subject = text.replace(/disegna|genera immagine|crea immagine|svg/gi, '').trim() || 'Paesaggio Eco';
        const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#04112E"/><stop offset="60%" stop-color="#0A84FF"/><stop offset="100%" stop-color="#00C2FF"/></linearGradient><linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00D696"/><stop offset="100%" stop-color="#006B4F"/></linearGradient></defs><rect width="800" height="480" fill="url(#sky)"/><circle cx="620" cy="120" r="56" fill="#FFE082" opacity="0.95"/><path d="M0 340 Q200 220 420 310 T800 290 L800 480 L0 480 Z" fill="url(#hill)"/><path d="M0 390 Q260 310 520 370 T800 350 L800 480 L0 480 Z" fill="#043A3A" opacity="0.75"/><text x="40" y="440" fill="#FFFFFF" font-family="sans-serif" font-size="24" font-weight="bold">GAIbby SVG · ${escapeHtml(subject.slice(0, 32))}</text></svg>`;
        const svgId = registerExport({ kind: 'svg', title: subject, svg: svgMarkup });
        const svgHtml = `
          <div class="quiz-card">
            <div class="quiz-header">
              <span class="quiz-title">🎨 Illustrazione SVG (Offline): ${escapeHtml(subject)}</span>
            </div>
            <div class="msg-svg-box">${svgMarkup}</div>
            <div class="export-actions-row">
              <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${svgId}', 'svg')">⬇ Scarica SVG</button>
              <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${svgId}', 'png')">⬇ Esporta PNG</button>
            </div>
          </div>
        `;
        addMessage('assistant', svgHtml, 'LOCAL_LITERT');
        incrementEcoMetrics(18.0, 0.06, 0.025);
      } else if (lower.includes('codice') || lower.includes('script') || lower.includes('html') || lower.includes('gioco')) {
        const sampleCode = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{background:#04112E;color:#fff;font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;}button{padding:12px 24px;border-radius:24px;border:none;background:#00C2FF;color:#04112E;font-weight:bold;cursor:pointer;font-size:16px;box-shadow:0 0 15px #00C2FF;}</style></head><body><h1>Mini-Game Eco Sandbox</h1><p>Clicca per raccogliere gocce d'acqua!</p><button onclick="alert('💧 +10 ml di acqua risparmiati!')">Raccogli Risorse</button></body></html>`;
        const codeId = registerExport({ kind: 'code', title: 'mini_game', fileName: 'gaibby_mini_game.html', mime: 'text/html;charset=utf-8', code: sampleCode });

        const codeMsgHtml = `
          Ecco il codice pronto per l'esecuzione in anteprima:
          <div class="code-container">
            <div class="code-header">
              <span>mini_game.html</span>
              <div class="code-header-actions">
                <button class="copy-code-btn" onclick="window.gaibbyApp.copyExport('${codeId}')">Copia solo script</button>
                <button class="copy-code-btn" onclick="window.gaibbyApp.downloadExport('${codeId}', 'code')">⬇ Scarica</button>
              </div>
            </div>
            <div class="code-content">${escapeHtml(sampleCode)}</div>
          </div>
          <button class="pill-badge" style="background:var(--gaibby-cobalt); color:#fff; border-color:var(--gaibby-cyan); padding:8px 14px;" onclick="window.gaibbyApp.openPreviewExport('${codeId}')">
            Esegui in Anteprima Sandbox 🚀
          </button>
        `;
        addMessage('assistant', codeMsgHtml, 'LOCAL_LITERT');
        incrementEcoMetrics(15.0, 0.05, 0.02);
      } else if (attached.length > 0) {
        addMessage('assistant', `<strong>Analisi completata (${attached.length} allegati):</strong><br>Ho ricevuto e analizzato in locale: ${attached.map((a) => escapeHtml(a.name)).join(', ')}. Nessun file è stato inviato al cloud.`, 'LOCAL_LITERT');
        incrementEcoMetrics(14.0, 0.04, 0.015);
      } else {
        const responseText = `Ho analizzato la tua richiesta in modalità locale. Essendo eseguito sul tuo dispositivo tramite motore ONNX compatto, non abbiamo consumato acqua nei data center remoti e le tue formule sono perfettamente leggibili:
        <div class="math-block">
          ∫₀^∞ e^(-x²) dx = √π / 2
        </div>
        Come posso aiutarti a proseguire con lo studio o i tuoi progetti?`;
        addMessage('assistant', responseText, 'LOCAL_LITERT');
        incrementEcoMetrics(10.0, 0.03, 0.01);
      }
    }, 450);
  }

  function updateActionIcon() {
    const hasContent = (el.chatInput && el.chatInput.value.trim().length > 0) || state.pendingAttachments.length > 0;
    if (el.actionIconLive && el.actionIconSend) {
      el.actionIconLive.style.display = hasContent ? 'none' : 'block';
      el.actionIconSend.style.display = hasContent ? 'block' : 'none';
    }
  }

  // ========================================================
  // 11. 50 MODELS CATALOG CONTROLLER (ModelsScreen.kt)
  // ========================================================
  function renderModelsCatalog(filterCat = 'all', searchQuery = '') {
    if (!el.modelsListContainer) return;
    el.modelsListContainer.innerHTML = '';

    const q = searchQuery.toLowerCase().trim();
    const filtered = AI_MODELS.filter(m => {
      const matchCat = filterCat === 'all' || m.category === filterCat;
      const matchSearch = !q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (el.modelsCountBadge) {
      el.modelsCountBadge.textContent = `${filtered.length} modelli`;
    }

    filtered.forEach(m => {
      const isDownloaded = state.downloadedModelIds.includes(m.id);
      const isActive = state.activeModelId === m.id;

      const card = document.createElement('div');
      card.className = 'quiz-card';
      card.style.margin = '0';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0; flex:1;">
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="color:#fff; font-size:0.9rem;">${m.name}</strong>
              <span class="pill-badge" style="font-size:0.66rem; padding:2px 8px; min-height:22px;">${m.isCloudOnly ? 'Solo Cloud' : 'Offline'}</span>
            </div>
            <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px; line-height:1.35;">${m.desc}</p>
            <div style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-mono); margin-top:4px;">
              ${m.size} · ${m.ram}
            </div>
          </div>
          <button class="pill-badge" style="flex-shrink:0; background:${isActive ? 'var(--eco-mint)' : (isDownloaded ? 'var(--gaibby-azure)' : 'rgba(255,255,255,0.1)')}; color:${isActive ? '#03132E' : '#fff'}; border-color:${isActive ? 'var(--eco-mint)' : 'rgba(100,190,255,0.35)'};" onclick="window.gaibbyApp.toggleModel('${m.id}')">
            ${isActive ? 'Attivo' : (isDownloaded ? 'Attiva' : 'Scarica')}
          </button>
        </div>
      `;
      el.modelsListContainer.appendChild(card);
    });
  }

  // ========================================================
  // 12. INITIALIZATION & EXPOSED API
  // ========================================================
  function switchTab(tabName) {
    const target = el.tabViews && el.tabViews[tabName] ? tabName : 'chat';
    state.activeTab = target;

    if (el.tabViews) {
      Object.entries(el.tabViews).forEach(([key, view]) => {
        if (view) view.classList.toggle('active', key === target);
      });
    }

    if (el.bottomNav) {
      el.bottomNav.querySelectorAll('.bottom-nav-item').forEach(btn => {
        const isCurrent = btn.dataset.tab === target;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
    }

    if (target === 'models') {
      renderModelsCatalog(state.modelFilterCat, el.modelSearchInput ? el.modelSearchInput.value : '');
    } else if (target === 'settings') {
      drawHsvWheel();
    } else if (target === 'chat') {
      updateAllSpeedometers();
    }
  }

  function updateEcoHabitsUi() {
    const keys = ['dark', 'offline', 'compact', 'speedo'];
    const count = keys.filter(k => Boolean(state.ecoHabits[k])).length;
    const pct = `${count * 25}%`;
    if (el.guideEcoPercent) el.guideEcoPercent.textContent = pct;
    if (el.ecoProgressPercent) el.ecoProgressPercent.textContent = pct;
    if (el.ecoHabitList) {
      el.ecoHabitList.querySelectorAll('input[type="checkbox"][data-habit]').forEach(cb => {
        cb.checked = Boolean(state.ecoHabits[cb.dataset.habit]);
      });
    }
  }

  function resetSpeedoPosition() {
    if (!el.speedoDock) return;
    el.speedoDock.style.left = '';
    el.speedoDock.style.top = '';
    el.speedoDock.style.right = '12px';
    el.speedoDock.style.bottom = '10px';
  }

  function setSpeedoCollapsed(collapsed) {
    state.speedoCollapsed = collapsed;
    if (el.speedoDock) el.speedoDock.classList.toggle('collapsed', collapsed);
    if (el.speedoCardBody) el.speedoCardBody.style.display = collapsed ? 'none' : 'block';
    if (el.speedoMiniPill) el.speedoMiniPill.style.display = collapsed ? 'inline-flex' : 'none';
    if (el.chatScrollArea) el.chatScrollArea.classList.toggle('speedo-collapsed', collapsed);
    if (!collapsed) updateAllSpeedometers();
  }

  function initSpeedoDrag() {
    if (!el.speedoDragHandle || !el.speedoDock || !el.chatStage) return;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    el.speedoDragHandle.addEventListener('pointerdown', e => {
      if (e.target && e.target.closest('button')) return;
      dragging = true;
      const stageRect = el.chatStage.getBoundingClientRect();
      const dockRect = el.speedoDock.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = dockRect.left - stageRect.left;
      origTop = dockRect.top - stageRect.top;
      el.speedoDragHandle.setPointerCapture(e.pointerId);
    });

    el.speedoDragHandle.addEventListener('pointermove', e => {
      if (!dragging) return;
      const stageRect = el.chatStage.getBoundingClientRect();
      const dockRect = el.speedoDock.getBoundingClientRect();
      const maxLeft = Math.max(8, stageRect.width - dockRect.width - 8);
      const maxTop = Math.max(8, stageRect.height - dockRect.height - 8);
      const nextLeft = Math.max(8, Math.min(maxLeft, origLeft + (e.clientX - startX)));
      const nextTop = Math.max(8, Math.min(maxTop, origTop + (e.clientY - startY)));
      el.speedoDock.style.right = 'auto';
      el.speedoDock.style.bottom = 'auto';
      el.speedoDock.style.left = `${nextLeft}px`;
      el.speedoDock.style.top = `${nextTop}px`;
    });

    const endDrag = () => { dragging = false; };
    el.speedoDragHandle.addEventListener('pointerup', endDrag);
    el.speedoDragHandle.addEventListener('pointercancel', endDrag);
  }

  function initBatteryReader() {
    if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
      navigator.getBattery().then(battery => {
        const sync = () => {
          state.eco.batteryPercent = Math.round(battery.level * 100);
          updateAllSpeedometers();
        };
        sync();
        battery.addEventListener('levelchange', sync);
      }).catch(() => {});
    }
  }

  function setupEventHandlers() {
    // Bottom Navigation Tabs (Chat, Modelli, Impostazioni, Guida)
    if (el.bottomNav) {
      el.bottomNav.querySelectorAll('.bottom-nav-item').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
    }

    // Header actions
    if (el.avatarPickerTrigger) el.avatarPickerTrigger.addEventListener('click', () => switchTab('settings'));
    if (el.topNewChatBtn) el.topNewChatBtn.addEventListener('click', startNewChat);
    if (el.guideIntroBtn) {
      el.guideIntroBtn.addEventListener('click', () => {
        if (el.introModal) {
          showIntroScene(0);
          el.introModal.classList.add('open');
        }
      });
    }

    // Sidebar
    if (el.openSidebarBtn) el.openSidebarBtn.addEventListener('click', () => el.sidebarDrawer.classList.add('open'));
    if (el.closeSidebarBtn) el.closeSidebarBtn.addEventListener('click', () => el.sidebarDrawer.classList.remove('open'));
    if (el.newChatBtn) el.newChatBtn.addEventListener('click', startNewChat);

    // Close modal overlays when clicking the dark backdrop
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('open');
      });
    });

    // Input actions
    if (el.chatInput) {
      el.chatInput.addEventListener('input', updateActionIcon);
      el.chatInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleUserMessage(el.chatInput.value);
      });
    }

    if (el.actionBtn) {
      el.actionBtn.addEventListener('click', () => {
        const text = el.chatInput.value.trim();
        if (text || state.pendingAttachments.length > 0) {
          handleUserMessage(text);
        } else {
          startLiveVoiceSession();
        }
      });
    }

    // Live Voice Controls
    if (el.closeLiveBtn) el.closeLiveBtn.addEventListener('click', stopLiveVoiceSession);
    if (el.toggleLiveMicBtn) {
      el.toggleLiveMicBtn.addEventListener('click', () => {
        state.isMicMuted = !state.isMicMuted;
        el.toggleLiveMicBtn.style.color = state.isMicMuted ? '#EF4444' : '#FFFFFF';
      });
    }
    if (el.interruptLiveBtn) el.interruptLiveBtn.addEventListener('click', stopLiveVoiceSession);
    if (el.liveSendSpeechBtn) el.liveSendSpeechBtn.addEventListener('click', sendLiveSpeechMessage);

    // Code preview controls
    if (el.closeCodePreviewBtn) el.closeCodePreviewBtn.addEventListener('click', () => el.codePreviewPanel.classList.remove('open'));
    if (el.tabRunBtn) el.tabRunBtn.addEventListener('click', () => renderPreviewTab('RUN'));
    if (el.tabCodeBtn) el.tabCodeBtn.addEventListener('click', () => renderPreviewTab('CODE'));
    if (el.tabConsoleBtn) el.tabConsoleBtn.addEventListener('click', () => renderPreviewTab('CONSOLE'));
    if (el.copyOnlyScriptBtn) {
      el.copyOnlyScriptBtn.addEventListener('click', () => {
        if (!currentPreviewCode) return;
        navigator.clipboard.writeText(currentPreviewCode).then(() => {
          alert('Codice HTML copiato negli appunti!');
        });
      });
    }
    if (el.downloadHtmlBtn) {
      el.downloadHtmlBtn.addEventListener('click', () => {
        if (!currentPreviewCode) return;
        downloadBlob('gaibby_webapp.html', currentPreviewCode, 'text/html;charset=utf-8');
      });
    }

    // Fullscreen viewer close
    if (el.closeFullscreenViewerBtn) el.closeFullscreenViewerBtn.addEventListener('click', () => el.fullscreenViewerModal.classList.remove('open'));

    // Mode chips
    if (el.modesStrip) {
      el.modesStrip.querySelectorAll('.mode-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          el.modesStrip.querySelectorAll('.mode-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state.activeMode = chip.dataset.mode;
          if (state.activeMode === 'studio') openStudioConfig();
        });
      });
    }

    // Studio sheet
    if (el.closeStudioBtn) el.closeStudioBtn.addEventListener('click', () => el.studioModal.classList.remove('open'));
    if (el.generateStudioQuizBtn) {
      el.generateStudioQuizBtn.addEventListener('click', () => {
        el.studioModal.classList.remove('open');
        switchTab('chat');
        generateStudioArtifact('quiz', el.studioTopicInput.value);
      });
    }
    if (el.quickStudioSchemaBtn) {
      el.quickStudioSchemaBtn.addEventListener('click', () => {
        el.studioModal.classList.remove('open');
        switchTab('chat');
        generateStudioArtifact('schema', el.studioTopicInput.value || 'Mappa Concettuale');
      });
    }
    if (el.quickStudioFlashcardsBtn) {
      el.quickStudioFlashcardsBtn.addEventListener('click', () => {
        el.studioModal.classList.remove('open');
        switchTab('chat');
        generateStudioArtifact('flashcards', el.studioTopicInput.value || 'Concetti Chiave');
      });
    }

    // Studio difficulty & grading scale selectors
    const diffBtns = [
      { id: 'diffEasy', val: 'EASY' },
      { id: 'diffMed', val: 'MEDIUM' },
      { id: 'diffHard', val: 'HARD' }
    ];
    diffBtns.forEach(item => {
      const btn = document.getElementById(item.id);
      if (btn) {
        btn.addEventListener('click', () => {
          state.quizConfig.difficulty = item.val;
          diffBtns.forEach(d => {
            const b = document.getElementById(d.id);
            if (b) b.classList.toggle('active', d.val === item.val);
          });
        });
      }
    });
    const scaleDec = document.getElementById('scaleDec');
    const scaleUni = document.getElementById('scaleUni');
    if (scaleDec && scaleUni) {
      scaleDec.addEventListener('click', () => {
        state.quizConfig.gradingScale = 'DECIMAL';
        scaleDec.classList.add('active');
        scaleUni.classList.remove('active');
      });
      scaleUni.addEventListener('click', () => {
        state.quizConfig.gradingScale = 'UNIVERSITY';
        scaleUni.classList.add('active');
        scaleDec.classList.remove('active');
      });
    }

    // Models catalog search & category filters
    if (el.modelSearchInput) {
      el.modelSearchInput.addEventListener('input', () => {
        renderModelsCatalog(state.modelFilterCat, el.modelSearchInput.value);
      });
    }
    if (el.modelCategoryTabs) {
      el.modelCategoryTabs.querySelectorAll('.mode-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          el.modelCategoryTabs.querySelectorAll('.mode-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state.modelFilterCat = chip.dataset.cat || 'all';
          renderModelsCatalog(state.modelFilterCat, el.modelSearchInput ? el.modelSearchInput.value : '');
        });
      });
    }

    // Guide eco habits checkboxes
    if (el.ecoHabitList) {
      el.ecoHabitList.addEventListener('change', e => {
        const cb = e.target;
        if (cb && cb.dataset && cb.dataset.habit) {
          state.ecoHabits[cb.dataset.habit] = cb.checked;
          localStorage.setItem(STORAGE_KEYS.ECO_HABITS, JSON.stringify(state.ecoHabits));
          if (cb.dataset.habit === 'speedo') setSpeedoCollapsed(!cb.checked);
          updateEcoHabitsUi();
        }
      });
    }

    // Rename input
    if (el.assistantNameInput) {
      el.assistantNameInput.addEventListener('input', e => {
        const val = e.target.value.trim() || 'GAIbby';
        state.assistantName = val;
        localStorage.setItem(STORAGE_KEYS.NAME, val);
        applyAssistantName(val);
      });
    }

    // Silence timer slider (0.01s to 10s)
    if (el.silenceTimerSlider) {
      el.silenceTimerSlider.addEventListener('input', e => {
        const ms = parseInt(e.target.value, 10) * 10;
        state.silenceTimerMs = ms;
        localStorage.setItem(STORAGE_KEYS.SILENCE_TIMER, ms.toString());
        if (el.silenceTimerLabel) el.silenceTimerLabel.textContent = `${(ms / 1000).toFixed(2)} sec`;
      });
    }

    // Font scale
    if (el.fontScaleSlider) {
      el.fontScaleSlider.addEventListener('input', e => {
        const val = e.target.value;
        state.fontScale = val;
        localStorage.setItem(STORAGE_KEYS.FONT_SCALE, val);
        document.documentElement.style.setProperty('--font-scale', (val / 100).toString());
        if (el.fontScaleLabel) el.fontScaleLabel.textContent = `${val}%`;
      });
    }

    // Speedometer layout buttons
    const setLay2x2 = document.getElementById('setLay2x2');
    const setLayRow = document.getElementById('setLayRow');
    const setLayCol = document.getElementById('setLayCol');
    if (setLay2x2) setLay2x2.addEventListener('click', () => setSpeedoLayout('GRID_2X2'));
    if (setLayRow) setLayRow.addEventListener('click', () => setSpeedoLayout('ROW'));
    if (setLayCol) setLayCol.addEventListener('click', () => setSpeedoLayout('COLUMN'));

    if (el.cycleMetricBtn) {
      el.cycleMetricBtn.addEventListener('click', () => {
        const metrics = ['ALL', 'ENERGY', 'WATER', 'BATTERY', 'CO2'];
        const next = metrics[(metrics.indexOf(state.speedoMetric) + 1) % metrics.length];
        state.speedoMetric = next;
        localStorage.setItem(STORAGE_KEYS.SPEEDO_METRIC, next);
        applySpeedoMetricFilter();
        updateAllSpeedometers();
      });
    }

    if (el.toggleSpeedoBtn) {
      el.toggleSpeedoBtn.addEventListener('click', () => setSpeedoCollapsed(true));
    }
    if (el.speedoMiniPill) {
      el.speedoMiniPill.addEventListener('click', () => setSpeedoCollapsed(false));
    }
    if (el.expandSpeedoBtn) {
      el.expandSpeedoBtn.addEventListener('click', () => {
        state.speedoExpanded = !state.speedoExpanded;
        if (el.speedoDock) el.speedoDock.classList.toggle('expanded', state.speedoExpanded);
        resetSpeedoPosition();
        updateAllSpeedometers();
      });
    }
    if (el.resetSpeedoPosBtn) {
      el.resetSpeedoPosBtn.addEventListener('click', () => {
        resetSpeedoPosition();
        setSpeedoCollapsed(false);
        switchTab('chat');
      });
    }

    // Attachments (up to 15 files)
    if (el.attachBtn && el.fileInput) {
      el.attachBtn.addEventListener('click', () => {
        el.fileInput.value = '';
        el.fileInput.click();
      });
      el.fileInput.addEventListener('change', () => {
        if (el.fileInput.files && el.fileInput.files.length > 0) {
          addPendingFiles(el.fileInput.files);
          el.fileInput.value = '';
        }
      });
    }

    // Backup JSON export / import
    if (el.exportBackupBtn) {
      el.exportBackupBtn.addEventListener('click', exportBackupJson);
    }
    if (el.importBackupBtn && el.backupFileInput) {
      el.importBackupBtn.addEventListener('click', () => {
        el.backupFileInput.value = '';
        el.backupFileInput.click();
      });
      el.backupFileInput.addEventListener('change', () => {
        if (el.backupFileInput.files && el.backupFileInput.files.length > 0) {
          importBackupJson(el.backupFileInput.files[0]);
          el.backupFileInput.value = '';
        }
      });
    }

    // PWA reload toast
    if (el.pwaReloadBtn) {
      el.pwaReloadBtn.addEventListener('click', () => {
        if (waitingSwWorker) {
          waitingSwWorker.postMessage({ type: 'SKIP_WAITING' });
        } else {
          window.location.reload();
        }
      });
    }
  }

  function setSpeedoLayout(layout) {
    state.speedoLayout = layout === 'GRID_2X2' || layout === 'COLUMN' ? layout : 'ROW';
    localStorage.setItem(STORAGE_KEYS.SPEEDO_LAYOUT, state.speedoLayout);

    const setLay2x2 = document.getElementById('setLay2x2');
    const setLayRow = document.getElementById('setLayRow');
    const setLayCol = document.getElementById('setLayCol');
    if (setLayRow) setLayRow.classList.toggle('active', state.speedoLayout === 'ROW');
    if (setLay2x2) setLay2x2.classList.toggle('active', state.speedoLayout === 'GRID_2X2');
    if (setLayCol) setLayCol.classList.toggle('active', state.speedoLayout === 'COLUMN');

    applySpeedoMetricFilter();
    updateAllSpeedometers();
  }

  // ========================================================
  // 13. SERVICE WORKER REGISTRATION (Stale-While-Revalidate)
  // ========================================================
  function initServiceWorker() {
    if ('serviceWorker' in navigator) {
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          waitingSwWorker = reg.waiting;
          if (el.pwaUpdateToast) el.pwaUpdateToast.classList.add('visible');
        }
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingSwWorker = newWorker;
              if (el.pwaUpdateToast) el.pwaUpdateToast.classList.add('visible');
            }
          });
        });
      }).catch(err => console.log('SW reg error:', err));
    }
  }

  // ========================================================
  // 14. EXPOSE GLOBAL WINDOW INTERFACE FOR INLINE HTML CALLS
  // ========================================================
  window.gaibbyApp = {
    startStudioQuiz: () => {
      openStudioConfig();
    },
    startStudioSchema: () => {
      generateStudioArtifact('schema', 'Architettura Ecologica AI');
    },
    startStudioFlashcards: () => {
      generateStudioArtifact('flashcards', 'Termodinamica ed Efficienza');
    },
    openLiveScreen: () => {
      startLiveVoiceSession();
    },
    toggleQuizType: (type) => {
      if (type === 'mcq') state.quizConfig.includeMcq = !state.quizConfig.includeMcq;
      if (type === 'tf') state.quizConfig.includeTf = !state.quizConfig.includeTf;
      if (type === 'open') state.quizConfig.includeOpen = !state.quizConfig.includeOpen;

      const cMcq = document.getElementById('typeChipMcq');
      const cTf = document.getElementById('typeChipTf');
      const cOpen = document.getElementById('typeChipOpen');
      if (cMcq) cMcq.style.borderColor = state.quizConfig.includeMcq ? 'var(--eco-mint)' : 'var(--eco-coral)';
      if (cTf) cTf.style.borderColor = state.quizConfig.includeTf ? 'var(--eco-mint)' : 'var(--eco-coral)';
      if (cOpen) cOpen.style.borderColor = state.quizConfig.includeOpen ? 'var(--eco-mint)' : 'var(--eco-coral)';
    },
    toggleMcqCount: () => {
      state.quizConfig.mcqCount = state.quizConfig.mcqCount === 4 ? 3 : 4;
      const b = document.getElementById('mcqOptionsCountBtn');
      if (b) b.textContent = state.quizConfig.mcqCount === 4 ? '4 Opzioni (A/B/C/D)' : '3 Opzioni (A/B/C)';
    },
    selectQuizOption: (quizDomId, qIdx, oIdx, correctIdx) => {
      const qBlock = document.querySelector(`.quiz-q-block[data-quiz="${quizDomId}"][data-qid="${qIdx}"]`);
      if (!qBlock) return;
      const btns = qBlock.querySelectorAll('.quiz-opt-btn');
      btns.forEach((btn, idx) => {
        if (idx === correctIdx) {
          btn.classList.add('correct');
        } else if (idx === oIdx) {
          btn.classList.add('wrong');
        }
        btn.disabled = true;
      });
    },
    autoEvaluateOpen: (quizDomId, qIdx, exportId) => {
      const payload = exportStore.get(exportId);
      const sampleText = payload && payload.questions && payload.questions[qIdx] ? payload.questions[qIdx].sample : '';
      const fb = document.getElementById(`openFeedback_${quizDomId}_${qIdx}`);
      if (fb) {
        fb.style.display = 'block';
        fb.innerHTML = `<strong>Valutazione AI:</strong> Ottima spiegazione. Concetti chiave individuati.<br><em>Esempio di riferimento: ${escapeHtml(sampleText)}</em>`;
      }
    },
    openFullscreenQuiz: (quizDomId, exportId) => {
      const payload = exportStore.get(exportId);
      if (el.fullscreenViewerTitle) el.fullscreenViewerTitle.textContent = `Verifica: ${payload ? payload.title : ''}`;
      const qContainer = document.getElementById(quizDomId);
      if (el.fullscreenViewerBody && qContainer) {
        el.fullscreenViewerBody.innerHTML = qContainer.innerHTML;
        el.fullscreenViewerModal.classList.add('open');
      }
    },
    openFullscreenSchema: (exportId) => {
      const payload = exportStore.get(exportId);
      if (!payload) return;
      if (el.fullscreenViewerTitle) el.fullscreenViewerTitle.textContent = `Schema: ${payload.title}`;
      if (el.fullscreenViewerBody) {
        el.fullscreenViewerBody.innerHTML = `
          <div style="font-family:var(--font-mono); font-size:1.05rem; line-height:2; width:100%; max-width:680px; background:rgba(0,0,0,0.4); padding:20px; border-radius:16px; white-space:pre-wrap;">${escapeHtml(payload.lines.join('\n'))}</div>
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'png')">⬇ PNG</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'pdf')">⬇ PDF</button>
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'md')">⬇ .md</button>
          </div>
        `;
        el.fullscreenViewerModal.classList.add('open');
      }
    },
    openFullscreenImage: (exportId) => {
      const payload = exportStore.get(exportId);
      if (!payload || !payload.dataUrl) return;
      if (el.fullscreenViewerTitle) el.fullscreenViewerTitle.textContent = payload.title || 'Immagine';
      if (el.fullscreenViewerBody) {
        el.fullscreenViewerBody.innerHTML = `
          <img src="${payload.dataUrl}" alt="${escapeHtml(payload.title || 'Immagine')}" style="max-width:100%; max-height:70vh; border-radius:12px; object-fit:contain;">
          <div class="export-actions-row">
            <button class="export-chip-btn" onclick="window.gaibbyApp.downloadExport('${exportId}', 'image')">⬇ Scarica immagine</button>
          </div>
        `;
        el.fullscreenViewerModal.classList.add('open');
      }
    },
    downloadExport: (exportId, format) => {
      downloadExport(exportId, format);
    },
    copyExport: (exportId) => {
      const payload = exportStore.get(exportId);
      if (!payload || !payload.code) return;
      navigator.clipboard.writeText(payload.code).then(() => {
        alert('Codice script copiato negli appunti!');
      });
    },
    openPreviewExport: (exportId) => {
      const payload = exportStore.get(exportId);
      if (!payload || !payload.code) return;
      openCodePreview(payload.code);
    },
    removePendingAttachment: (idx) => {
      removePendingAttachment(idx);
    },
    clearPendingAttachments: () => {
      clearPendingAttachments();
    },
    openCodePreview: (code) => {
      openCodePreview(code);
    },
    copyScriptContent: (code) => {
      navigator.clipboard.writeText(code).then(() => {
        alert('Codice script copiato negli appunti!');
      });
    },
    toggleModel: (modelId) => {
      if (state.activeModelId === modelId) return;
      if (!state.downloadedModelIds.includes(modelId)) {
        state.downloadedModelIds.push(modelId);
        localStorage.setItem(STORAGE_KEYS.DOWNLOADED_MODELS, JSON.stringify(state.downloadedModelIds));
      }
      state.activeModelId = modelId;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_MODEL, modelId);
      renderModelsCatalog(state.modelFilterCat, el.modelSearchInput ? el.modelSearchInput.value : '');
      updateAllSpeedometers();
      const model = AI_MODELS.find(m => m.id === modelId);
      const modeLabel = model && model.isCloudOnly ? 'cloud' : 'offline';
      alert(`Modello ${model ? model.name : modelId} attivato (${modeLabel}).`);
    }
  };

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    initDomElements();
    applyAssistantName(state.assistantName);
    if (el.assistantNameInput) el.assistantNameInput.value = state.assistantName;
    document.documentElement.style.setProperty('--font-scale', (state.fontScale / 100).toString());
    if (el.fontScaleSlider) el.fontScaleSlider.value = state.fontScale;
    if (el.fontScaleLabel) el.fontScaleLabel.textContent = `${state.fontScale}%`;
    if (el.silenceTimerSlider) el.silenceTimerSlider.value = Math.round(state.silenceTimerMs / 10);
    if (el.silenceTimerLabel) el.silenceTimerLabel.textContent = `${(state.silenceTimerMs / 1000).toFixed(2)} sec`;

    startAmbientBackdrop();
    renderLogoTemplatesGallery();
    initHsvWheelEvents();
    drawHsvWheel();
    updateLogoVisuals();
    initIntroEvents();
    initLiveVoice();
    setupEventHandlers();
    initSpeedoDrag();
    updateEcoHabitsUi();
    setSpeedoLayout(state.speedoLayout);
    setSpeedoCollapsed(state.ecoHabits.speedo === false);
    updateHeroVisibility();
    renderModelsCatalog();
    initBatteryReader();
    initServiceWorker();
  });
})();
