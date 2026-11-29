import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Waves,
  Thermometer,
  Monitor,
  Activity,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  Gauge,
  Wind,
  Utensils,
  Settings,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  Power,
  RotateCcw,
  Save,
  Droplets,
  Clock,
  Wifi,
  Lock,
  Eye,
  EyeOff,
  Radio,
  ArrowLeft,
  User,
  LogOut,
  ShieldCheck,
  Snowflake,
  Sun,
  Moon
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const SNOWFLAKES = [
  { left: '4%', size: 12, duration: '11s', delay: '0s', drift: '18px' },
  { left: '11%', size: 9, duration: '14s', delay: '2.2s', drift: '-14px' },
  { left: '19%', size: 14, duration: '10s', delay: '4.1s', drift: '22px' },
  { left: '27%', size: 10, duration: '13s', delay: '1.3s', drift: '-18px' },
  { left: '35%', size: 13, duration: '9.5s', delay: '3.5s', drift: '16px' },
  { left: '44%', size: 9, duration: '12.5s', delay: '0.7s', drift: '-20px' },
  { left: '53%', size: 15, duration: '10.8s', delay: '5.2s', drift: '20px' },
  { left: '61%', size: 10, duration: '13.5s', delay: '2.8s', drift: '-15px' },
  { left: '70%', size: 13, duration: '11.4s', delay: '0.4s', drift: '24px' },
  { left: '78%', size: 9, duration: '14.5s', delay: '4.8s', drift: '-18px' },
  { left: '86%', size: 14, duration: '10.2s', delay: '1.9s', drift: '15px' },
  { left: '94%', size: 11, duration: '12.2s', delay: '3.1s', drift: '-22px' },
];

const SITE_BUBBLES = [
  { left: '3%', size: 10, duration: '13s', delay: '0s', sway: '14px' },
  { left: '8%', size: 18, duration: '17s', delay: '2.5s', sway: '-18px' },
  { left: '14%', size: 12, duration: '14.5s', delay: '5.1s', sway: '20px' },
  { left: '22%', size: 8, duration: '11.5s', delay: '1.2s', sway: '-12px' },
  { left: '29%', size: 15, duration: '16s', delay: '4.4s', sway: '16px' },
  { left: '37%', size: 9, duration: '12.5s', delay: '6.8s', sway: '-16px' },
  { left: '46%', size: 14, duration: '15.5s', delay: '2.1s', sway: '18px' },
  { left: '55%', size: 10, duration: '13.5s', delay: '7.4s', sway: '-14px' },
  { left: '63%', size: 19, duration: '18s', delay: '0.8s', sway: '22px' },
  { left: '71%', size: 11, duration: '12s', delay: '3.9s', sway: '-20px' },
  { left: '79%', size: 16, duration: '16.5s', delay: '5.6s', sway: '15px' },
  { left: '87%', size: 9, duration: '11s', delay: '1.7s', sway: '-12px' },
  { left: '92%', size: 14, duration: '14s', delay: '4.8s', sway: '18px' },
  { left: '96%', size: 20, duration: '19s', delay: '3.1s', sway: '-22px' },
];

const CHRISTMAS_LIGHTS = [
  '#EF4444',
  '#10B981',
  '#FBBF24',
  '#38BDF8',
  '#EF4444',
  '#10B981',
  '#FBBF24',
  '#EF4444',
  '#10B981',
  '#FBBF24',
  '#38BDF8',
  '#EF4444',
  '#10B981',
  '#FBBF24',
];

const GRAMS_PER_DOSE = 3;
const TOTAL_FEEDER_COMPARTMENTS = 12;
const MAX_FEEDER_GRAMS = TOTAL_FEEDER_COMPARTMENTS * GRAMS_PER_DOSE; // 36g
const FEEDER_LOW_ALERT_COMPS = 4;      // <= 12g
const FEEDER_CRITICAL_ALERT_COMPS = 2; // <= 6g
const MIN_PORTION_GRAMS = 3;
const MAX_PORTION_GRAMS = MAX_FEEDER_GRAMS;
const PORTION_OPTIONS_GRAMS = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];

const parsePortionGrams = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const doses = Math.max(
      1,
      Math.min(MAX_PORTION_GRAMS / GRAMS_PER_DOSE, Math.round(value / GRAMS_PER_DOSE))
    );
    return doses * GRAMS_PER_DOSE;
  }
  const match = String(value || '').match(/(\d+)/);
  const raw = match ? parseInt(match[1], 10) : GRAMS_PER_DOSE;
  const doses = Math.max(
    1,
    Math.min(MAX_PORTION_GRAMS / GRAMS_PER_DOSE, Math.round(raw / GRAMS_PER_DOSE))
  );
  return doses * GRAMS_PER_DOSE;
};

const formatPortionGrams = (value) => `${parsePortionGrams(value)}g`;

const formatPortionDetail = (value) => {
  const grams = parsePortionGrams(value);
  const doses = grams / GRAMS_PER_DOSE;
  return `${grams}g (${doses}× 3g)`;
};

const stepPortionGrams = (currentValue, deltaSteps) => {
  const current = parsePortionGrams(currentValue);
  const next = Math.max(
    MIN_PORTION_GRAMS,
    Math.min(MAX_PORTION_GRAMS, current + deltaSteps * GRAMS_PER_DOSE)
  );
  return `${next}g`;
};

const escapeIlike = (val) => String(val || '').replace(/[\\%_]/g, '\\$&');

const normalizePumpHHMM = (value, fallback = '08:00') => {
  const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  const h = Math.max(0, Math.min(23, parseInt(match[1], 10)));
  const m = Math.max(0, Math.min(59, parseInt(match[2], 10)));
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const sanitizeLcdCustomText = (value) =>
  String(value ?? 'NETUNO AQUARIO')
    .replace(/[~|"\r\n\\]/g, ' ')
    .toUpperCase()
    .slice(0, 16);

const VALID_LCD_LINE1_MODES = [
  'water_pct',
  'volume_liters',
  'rtc_datetime',
  'rtc_time',
  'feeder_stock',
  'pump_status',
  'custom_title',
];

const VALID_LCD_LINE2_MODES = [
  'temp_c',
  'next_feed',
  'feeder_alert',
  'rtc_time',
  'pump_status',
  'volume_liters',
];

const parsePumpModeString = (rawMode, fallbackCycleOn = 45, fallbackSafetyPct = 30) => {
  const safeOn = Math.max(1, Math.min(240, Number(fallbackCycleOn) || 45));
  const safeCutoff = Math.max(10, Math.min(50, Number(fallbackSafetyPct) || 30));
  const fullRaw = String(rawMode || '').trim();
  const lcdSepIdx = fullRaw.indexOf('~lcd|');
  const raw = lcdSepIdx >= 0 ? fullRaw.slice(0, lcdSepIdx).trim() : fullRaw;

  let lcdFields = {};
  if (lcdSepIdx >= 0) {
    const lcdParts = fullRaw.slice(lcdSepIdx + 5).split('|');
    const parsedL1 = VALID_LCD_LINE1_MODES.includes(lcdParts[1]) ? lcdParts[1] : 'water_pct';
    const parsedL2 = VALID_LCD_LINE2_MODES.includes(lcdParts[2]) ? lcdParts[2] : 'temp_c';
    lcdFields = {
      lcdCarousel: lcdParts[0] !== '0',
      lcdLine1Mode: parsedL1,
      lcdLine2Mode: parsedL2,
      lcdCustomText: sanitizeLcdCustomText(lcdParts.slice(3).join(' ') || 'NETUNO AQUARIO'),
    };
  }

  if (raw === 'manual') {
    return {
      pumpMode: 'manual',
      pumpCycleOnMin: safeOn,
      pumpCycleOffMin: 15,
      pumpScheduleOn: '08:00',
      pumpScheduleOff: '22:00',
      pumpSafetyCutoffPct: safeCutoff,
      ...lcdFields,
    };
  }

  if (raw.startsWith('schedule|')) {
    const parts = raw.split('|');
    return {
      pumpMode: 'schedule',
      pumpCycleOnMin: safeOn,
      pumpCycleOffMin: 15,
      pumpScheduleOn: normalizePumpHHMM(parts[1], '08:00'),
      pumpScheduleOff: normalizePumpHHMM(parts[2], '22:00'),
      pumpSafetyCutoffPct: Math.max(10, Math.min(50, Number(parts[3]) || safeCutoff)),
      ...lcdFields,
    };
  }

  if (raw.startsWith('cycle|')) {
    const parts = raw.split('|');
    return {
      pumpMode: 'cycle',
      pumpCycleOnMin: Math.max(1, Math.min(240, Number(parts[1]) || safeOn)),
      pumpCycleOffMin: Math.max(1, Math.min(240, Number(parts[2]) || 15)),
      pumpScheduleOn: '08:00',
      pumpScheduleOff: '22:00',
      pumpSafetyCutoffPct: Math.max(10, Math.min(50, Number(parts[3]) || safeCutoff)),
      ...lcdFields,
    };
  }

  return {
    pumpMode: raw === 'schedule' ? 'schedule' : 'cycle',
    pumpCycleOnMin: safeOn,
    pumpCycleOffMin: 15,
    pumpScheduleOn: '08:00',
    pumpScheduleOff: '22:00',
    pumpSafetyCutoffPct: safeCutoff,
    ...lcdFields,
  };
};

const serializePumpModeString = (cfg) => {
  const safety = Math.max(10, Math.min(50, Number(cfg.pumpSafetyCutoffPct) || 30));
  let pumpPart = '';
  if (cfg.pumpMode === 'manual') {
    pumpPart = 'manual';
  } else if (cfg.pumpMode === 'schedule') {
    pumpPart = `schedule|${normalizePumpHHMM(cfg.pumpScheduleOn, '08:00')}|${normalizePumpHHMM(
      cfg.pumpScheduleOff,
      '22:00'
    )}|${safety}`;
  } else {
    const onMin = Math.max(1, Math.min(240, Number(cfg.pumpCycleOnMin) || 45));
    const offMin = Math.max(1, Math.min(240, Number(cfg.pumpCycleOffMin) || 15));
    pumpPart = `cycle|${onMin}|${offMin}|${safety}`;
  }

  const l1 = VALID_LCD_LINE1_MODES.includes(cfg.lcdLine1Mode) ? cfg.lcdLine1Mode : 'water_pct';
  const l2 = VALID_LCD_LINE2_MODES.includes(cfg.lcdLine2Mode) ? cfg.lcdLine2Mode : 'temp_c';
  const customTxt = sanitizeLcdCustomText(cfg.lcdCustomText || 'NETUNO AQUARIO');
  const carouselFlag = cfg.lcdCarousel !== false ? '1' : '0';

  return `${pumpPart}~lcd|${carouselFlag}|${l1}|${l2}|${customTxt}`;
};

const isWithinPumpSchedule = (currentHHMM, onHHMM, offHHMM) => {
  const toMinutes = (str) => {
    const [h, m] = normalizePumpHHMM(str, '08:00').split(':').map(Number);
    return h * 60 + m;
  };
  const nowMin = toMinutes(currentHHMM);
  const startMin = toMinutes(onHHMM);
  const endMin = toMinutes(offHHMM);
  if (startMin === endMin) return true;
  if (startMin < endMin) {
    return nowMin >= startMin && nowMin < endMin;
  }
  return nowMin >= startMin || nowMin < endMin;
};

const DEFAULT_CONFIG = {
  deviceUsername: '',
  devicePassword: '',
  aquariumName: 'Aquário Principal',
  lengthCm: 25,
  widthCm: 13,
  heightCm: 18,
  gravelHeightCm: 2,
  sensorOffsetCm: 2,
  criticalLevelPct: 35,
  warningLevelPct: 65,
  maxAlertLevelPct: 95,
  tempMinC: 22,
  tempMaxC: 29,
  lcdLine1Mode: 'water_pct', // 'water_pct' | 'volume_liters' | 'rtc_datetime' | 'rtc_time' | 'feeder_stock' | 'pump_status' | 'custom_title'
  lcdLine2Mode: 'temp_c', // 'temp_c' | 'next_feed' | 'feeder_alert' | 'rtc_time' | 'pump_status' | 'volume_liters'
  lcdCarousel: true,
  lcdCustomText: 'NETUNO AQUARIO',
  pumpMode: 'cycle', // 'cycle' | 'schedule' | 'manual'
  pumpCycleOnMin: 45,
  pumpCycleOffMin: 15,
  pumpScheduleOn: '08:00',
  pumpScheduleOff: '22:00',
  pumpSafetyCutoffPct: 30,
  gramsPerDose: GRAMS_PER_DOSE,
  defaultPortion: '3g',
  setupCompleted: true,
};

export default function App() {
  // Carrega configurações salvas localmente (ou usa padrão, sem persistir senhas no navegador)
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('netuno_router_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        const { wifiPassword: _wp, savedWifiNetworks: _swn, ...safeParsed } = parsed;
        const normalizedPumpMode =
          safeParsed.pumpMode === 'auto' ? 'cycle' : safeParsed.pumpMode || 'cycle';
        return {
          ...DEFAULT_CONFIG,
          ...safeParsed,
          pumpMode: normalizedPumpMode,
          pumpScheduleOn: normalizePumpHHMM(safeParsed.pumpScheduleOn, '08:00'),
          pumpScheduleOff: normalizePumpHHMM(safeParsed.pumpScheduleOff, '22:00'),
          devicePassword: '',
          gramsPerDose: GRAMS_PER_DOSE,
          defaultPortion: formatPortionGrams(parsed.defaultPortion || '3g'),
        };
      }
    } catch (e) {
      // ignore
    }
    return DEFAULT_CONFIG;
  });

  // Rascunho para o Assistente de Configuração
  const [draftConfig, setDraftConfig] = useState(config);
  const [wizardStep, setWizardStep] = useState(1); // 1 a 8
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showWifiPassword, setShowWifiPassword] = useState(false);

  // Estados de leitura e operação
  const [loading, setLoading] = useState(true);
  const [espOnline, setEspOnline] = useState(false);
  const [lastSeenIso, setLastSeenIso] = useState(null);
  const prevEspLastSeenRef = useRef(null);

  const [waterLevelPct, setWaterLevelPct] = useState(null);
  const [distanceCm, setDistanceCm] = useState(null);
  const [temperatureC, setTemperatureC] = useState(null);
  const [rtcTimestamp, setRtcTimestamp] = useState(() => new Date().toISOString());
  const [pumpRelayOn, setPumpRelayOn] = useState(true);
  const [pumpMode, setPumpMode] = useState(config.pumpMode || 'cycle');
  const [feedNowCommand, setFeedNowCommand] = useState(false);
  const [feedNowPortion, setFeedNowPortion] = useState(() =>
    formatPortionGrams(config.defaultPortion || '3g')
  );
  const [feederCompartmentsLeft, setFeederCompartmentsLeft] = useState(TOTAL_FEEDER_COMPARTMENTS);
  const [feederOnBarrier, setFeederOnBarrier] = useState(true);
  const [feederRefillPending, setFeederRefillPending] = useState(false);
  const [feederConfirmNotice, setFeederConfirmNotice] = useState(false);
  const [feederBlockedNotice, setFeederBlockedNotice] = useState('');
  const [schedules, setSchedules] = useState([
    { id: 1, time: '08:00', portion: '3g', label: 'Manhã', enabled: true },
    { id: 2, time: '14:00', portion: '3g', label: 'Tarde', enabled: true },
    { id: 3, time: '20:00', portion: '6g', label: 'Noite', enabled: true },
  ]);
  const [newScheduleTime, setNewScheduleTime] = useState('18:00');
  const [newSchedulePortion, setNewSchedulePortion] = useState('3g');
  const [espRtcIso, setEspRtcIso] = useState(null);
  const [rtcSaveNotice, setRtcSaveNotice] = useState(false);
  const [wifiPortalCommandSent, setWifiPortalCommandSent] = useState(false);
  const [lastAutoFedMinuteKey, setLastAutoFedMinuteKey] = useState('');
  const feedDbCleanupTimerRef = useRef(null);
  const blockedNoticeTimerRef = useRef(null);
  const realtimeChannelRef = useRef(null);
  const prevFeederCompsRef = useRef(TOTAL_FEEDER_COMPARTMENTS);
  const prevDbFeedNowRef = useRef(false);
  const lastFeedAnimStartRef = useRef(0);
  const pumpPhaseStartRef = useRef(Date.now());
  const lastPumpScheduleWindowRef = useRef(null);

  const [logs, setLogs] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'setup' | 'history'
  const [carouselTick, setCarouselTick] = useState(0);
  const [christmasMode, setChristmasMode] = useState(() => {
    try {
      return localStorage.getItem('netuno_christmas_mode') === 'true';
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    document.body.classList.toggle('christmas-theme', christmasMode);
    try {
      localStorage.setItem('netuno_christmas_mode', String(christmasMode));
    } catch (e) {
      // ignore
    }
  }, [christmasMode]);

  const [themeMode, setThemeMode] = useState(() => {
    try {
      const saved = localStorage.getItem('netuno_theme_mode');
      return saved === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    document.body.classList.toggle('light-theme', themeMode === 'light');
    document.body.classList.toggle('dark-theme', themeMode === 'dark');
    try {
      localStorage.setItem('netuno_theme_mode', themeMode);
    } catch (e) {
      // ignore
    }
  }, [themeMode]);

  const isLightMode = themeMode === 'light';
  const toggleThemeMode = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const aquariumBackdrop = (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Halos subaquáticos difusos para realçar a refração do Glassmorphism no topo e na base */}
      <div
        className={`absolute -top-24 left-1/4 w-[28rem] h-56 rounded-full blur-3xl transition-colors duration-500 ${
          isLightMode
            ? 'bg-white/45'
            : christmasMode
            ? 'bg-emerald-400/20'
            : 'bg-[#11C3E3]/25'
        }`}
      />
      <div
        className={`absolute -top-20 right-1/5 w-[24rem] h-48 rounded-full blur-3xl transition-colors duration-500 ${
          isLightMode
            ? 'bg-[#E0F7FC]/45'
            : christmasMode
            ? 'bg-rose-500/18'
            : 'bg-[#47DDF5]/20'
        }`}
      />
      <div
        className={`absolute -bottom-16 inset-x-10 h-44 rounded-full blur-3xl transition-colors duration-500 ${
          isLightMode
            ? 'bg-[#066D86]/45'
            : christmasMode
            ? 'bg-emerald-500/18'
            : 'bg-[#11C3E3]/22'
        }`}
      />

      {/* Feixes suaves de luz subaquática (cáusticas) */}
      <div
        style={{ '--ray-duration': '11s', '--ray-delay': '0s' }}
        className={`caustic-ray absolute -top-10 left-[12%] w-28 sm:w-44 h-[72vh] blur-xl bg-gradient-to-b ${
          isLightMode ? 'from-white/35 via-white/10 to-transparent' : 'from-[#47DDF5]/16 via-[#11C3E3]/5 to-transparent'
        }`}
      />
      <div
        style={{ '--ray-duration': '14s', '--ray-delay': '-4s' }}
        className={`caustic-ray absolute -top-10 left-[48%] w-32 sm:w-52 h-[78vh] blur-xl bg-gradient-to-b ${
          isLightMode ? 'from-white/30 via-white/8 to-transparent' : 'from-[#11C3E3]/14 via-sky-400/5 to-transparent'
        }`}
      />
      <div
        style={{ '--ray-duration': '12.5s', '--ray-delay': '-7s' }}
        className={`caustic-ray hidden sm:block absolute -top-10 right-[14%] w-36 h-[68vh] blur-xl bg-gradient-to-b ${
          isLightMode ? 'from-white/32 via-white/8 to-transparent' : 'from-emerald-300/12 via-[#11C3E3]/4 to-transparent'
        }`}
      />

      {/* Bolhas subindo suavemente por todo o fundo do site */}
      {SITE_BUBBLES.map((b, idx) => (
        <span
          key={idx}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            '--site-duration': b.duration,
            '--site-delay': b.delay,
            '--site-sway': b.sway,
          }}
          className="site-bubble absolute bottom-0 rounded-full"
        />
      ))}

      {/* Plantas aquáticas e coral no canto inferior esquerdo */}
      <div
        className={`absolute bottom-5 left-2 sm:left-8 flex items-end gap-2 transition-opacity duration-500 ${
          isLightMode ? 'opacity-65' : 'opacity-40'
        }`}
      >
        <div className="animate-seaweed">
          <svg width="56" height="120" viewBox="0 0 56 120" fill="none">
            <path
              d="M18 118C12 94 25 74 16 49C9 30 20 14 23 2C28 18 20 33 26 51C32 72 20 94 24 118H18Z"
              fill={isLightMode ? '#059669' : '#10B981'}
            />
            <path
              d="M34 118C40 96 29 78 37 55C42 40 37 24 41 15C47 29 42 44 44 60C46 79 37 96 40 118H34Z"
              fill={isLightMode ? '#0D9488' : '#2DD4BF'}
            />
          </svg>
        </div>
        <svg width="46" height="52" viewBox="0 0 42 44" fill="none" className="hidden sm:block">
          <path
            d="M21 42V25M21 25C16 22 12 17 11 10M21 25C25 21 29 17 31 11M16 20C16 15 18 11 17 6M26 19C26 14 24 10 25 5"
            stroke={isLightMode ? '#E11D48' : '#FB7185'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Plantas aquáticas altas no canto inferior direito */}
      <div
        className={`absolute bottom-5 right-2 sm:right-8 flex items-end gap-2 transition-opacity duration-500 ${
          isLightMode ? 'opacity-65' : 'opacity-40'
        }`}
      >
        <div className="animate-seaweed-alt">
          <svg width="64" height="132" viewBox="0 0 64 132" fill="none">
            <path
              d="M16 130C10 102 24 80 15 54C9 34 20 16 23 3C28 20 20 36 26 56C33 80 20 102 24 130H16Z"
              fill={isLightMode ? '#047857' : '#34D399'}
            />
            <path
              d="M35 130C42 104 29 82 38 56C44 38 35 22 40 10C47 26 42 44 45 62C48 84 37 104 41 130H35Z"
              fill={isLightMode ? '#0D9488' : '#10B981'}
            />
            <path
              d="M50 130C54 112 48 94 54 76C57 65 54 52 57 44C61 55 57 68 58 81C60 98 52 114 55 130H50Z"
              fill={isLightMode ? '#10B981' : '#059669'}
            />
          </svg>
        </div>
      </div>

      {/* Fundo de areia e pedrinhas arredondadas na base inteira da tela */}
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 bottom-0 w-full h-10 sm:h-12 transition-opacity duration-500 ${
          isLightMode ? 'opacity-80' : 'opacity-70'
        }`}
      >
        <path
          d="M0 36C180 18 360 44 560 28C760 12 960 42 1180 24C1290 15 1380 20 1440 30V72H0V36Z"
          fill={isLightMode ? '#0A93B2' : '#07222F'}
          fillOpacity={isLightMode ? '0.55' : '0.85'}
        />
        <path
          d="M0 46C220 32 420 56 660 40C900 24 1140 54 1440 38V72H0V46Z"
          fill={isLightMode ? '#066D86' : '#04161F'}
          fillOpacity={isLightMode ? '0.65' : '0.95'}
        />
        {[
          { cx: 52, cy: 52, rx: 22, ry: 9, l: '#045569', d: '#0F384A' },
          { cx: 92, cy: 57, rx: 16, ry: 7, l: '#E0F7FC', d: '#1E40AF' },
          { cx: 148, cy: 55, rx: 20, ry: 8, l: '#0A7E99', d: '#0B2D3D' },
          { cx: 230, cy: 59, rx: 14, ry: 6, l: '#FFFFFF', d: '#1D4ED8' },
          { cx: 340, cy: 55, rx: 24, ry: 9, l: '#045569', d: '#0E3A4D' },
          { cx: 386, cy: 59, rx: 15, ry: 6.5, l: '#E0F7FC', d: '#0284C7' },
          { cx: 530, cy: 57, rx: 19, ry: 7.5, l: '#0A7E99', d: '#133D52' },
          { cx: 690, cy: 58, rx: 23, ry: 8.5, l: '#045569', d: '#0F384A' },
          { cx: 736, cy: 61, rx: 14, ry: 6, l: '#FFFFFF', d: '#1E40AF' },
          { cx: 910, cy: 56, rx: 21, ry: 8, l: '#0A7E99', d: '#0E3A4D' },
          { cx: 1060, cy: 59, rx: 17, ry: 7, l: '#E0F7FC', d: '#0284C7' },
          { cx: 1210, cy: 55, rx: 25, ry: 9, l: '#045569', d: '#133D52' },
          { cx: 1258, cy: 59, rx: 15, ry: 6.5, l: '#FFFFFF', d: '#1D4ED8' },
          { cx: 1365, cy: 56, rx: 22, ry: 8.5, l: '#0A7E99', d: '#0F384A' },
        ].map((p, i) => (
          <ellipse
            key={i}
            cx={p.cx}
            cy={p.cy}
            rx={p.rx}
            ry={p.ry}
            fill={isLightMode ? p.l : p.d}
            fillOpacity={isLightMode ? '0.78' : '0.9'}
          />
        ))}
      </svg>
    </div>
  );

  // Autenticação do ESP32 específico (usuário e senha cadastrados no portal 192.168.4.1 do ESP32)
  const [authDevice, setAuthDevice] = useState(() => {
    try {
      const saved = localStorage.getItem('netuno_esp_auth');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return null;
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const activeDeviceUsername = authDevice?.username || '';

  // Mantém o relógio do site sempre sincronizado segundo a segundo com o horário real da internet
  useEffect(() => {
    const timer = setInterval(() => {
      setRtcTimestamp(new Date().toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const rtcDateObj = rtcTimestamp ? new Date(rtcTimestamp) : new Date();
  const rtcTimeFormatted = rtcDateObj.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const rtcDateFormatted = rtcDateObj.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  // Alternância das 3 telas do LCD a cada 3 segundos (espelhando exatamente o LCD físico do ESP32)
  useEffect(() => {
    const currentCfg = activeTab === 'setup' ? draftConfig : config;
    if (!currentCfg.lcdCarousel) {
      setCarouselTick(0);
      return;
    }
    const timer = setInterval(() => {
      setCarouselTick((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(timer);
  }, [activeTab, config.lcdCarousel, draftConfig.lcdCarousel]);

  // Dimensões dinâmicas a partir da configuração ativa
  const activeCfg = activeTab === 'setup' ? draftConfig : config;
  const TANK_LENGTH_CM = Math.max(5, Number(activeCfg.lengthCm) || 25);
  const TANK_WIDTH_CM = Math.max(5, Number(activeCfg.widthCm) || 13);
  const TANK_HEIGHT_CM = Math.max(8, Number(activeCfg.heightCm) || 18);
  const rawGravelCm = Number(activeCfg.gravelHeightCm ?? 2);
  const GRAVEL_HEIGHT_CM = Math.max(0, Math.min(TANK_HEIGHT_CM - 4, Number.isFinite(rawGravelCm) ? rawGravelCm : 2));
  const EFFECTIVE_DEPTH_CM = Math.max(4, TANK_HEIGHT_CM - GRAVEL_HEIGHT_CM);
  const SENSOR_OFFSET_CM = Math.max(2, Math.min(10, Number(activeCfg.sensorOffsetCm) || 2));
  const MAX_COLUMN_CM = Math.max(1, EFFECTIVE_DEPTH_CM - SENSOR_OFFSET_CM);

  const hasSensorData = waterLevelPct !== null;

  const waterColumnCm =
    waterLevelPct !== null && Number(waterLevelPct) <= 0
      ? '0.0'
      : distanceCm !== null && Number(distanceCm) > 0
      ? Math.max(0, Math.min(MAX_COLUMN_CM, EFFECTIVE_DEPTH_CM - Number(distanceCm))).toFixed(1)
      : waterLevelPct !== null
      ? ((Number(waterLevelPct) / 100) * MAX_COLUMN_CM).toFixed(1)
      : null;

  const waterVolumeLiters =
    waterColumnCm !== null
      ? ((TANK_LENGTH_CM * TANK_WIDTH_CM * Number(waterColumnCm)) / 1000).toFixed(2)
      : null;
  const maxVolumeLiters = ((TANK_LENGTH_CM * TANK_WIDTH_CM * MAX_COLUMN_CM) / 1000).toFixed(2);

  // Status do Nível da Água usando os limites configurados
  const getWaterStatus = (pct, cfg = config) => {
    if (pct === null) {
      return {
        label: 'Sem leitura',
        color: 'text-slate-300',
        bg: 'bg-slate-500/15 border-slate-400/30',
      };
    }
    if (pct < Number(cfg.criticalLevelPct))
      return {
        label: 'CRÍTICO — Repor Água',
        color: 'text-rose-400',
        bg: 'bg-rose-500/15 border-rose-500/40',
      };
    if (pct < Number(cfg.warningLevelPct))
      return {
        label: 'ATENÇÃO — Nível Baixo',
        color: 'text-amber-300',
        bg: 'bg-amber-500/15 border-amber-500/40',
      };
    if (pct > Number(cfg.maxAlertLevelPct))
      return {
        label: 'ALERTA — Muito Cheio',
        color: 'text-amber-300',
        bg: 'bg-amber-500/15 border-amber-500/40',
      };
    return {
      label: 'IDEAL — Estável',
      color: 'text-emerald-300',
      bg: 'bg-emerald-500/15 border-emerald-400/30',
    };
  };

  // Status da Temperatura usando os limites configurados
  const getTempStatus = (temp, cfg = config) => {
    if (temp === null) {
      return {
        label: 'Sem leitura',
        color: 'text-slate-300',
        bg: 'bg-slate-500/15 border-slate-400/30',
      };
    }
    if (temp < Number(cfg.tempMinC))
      return {
        label: 'BAIXA — Água Fria',
        color: 'text-sky-300',
        bg: 'bg-sky-500/15 border-sky-400/40',
      };
    if (temp > Number(cfg.tempMaxC))
      return {
        label: 'ALTA — Água Quente',
        color: 'text-rose-400',
        bg: 'bg-rose-500/15 border-rose-500/40',
      };
    return {
      label: `IDEAL (${cfg.tempMinC}°C – ${cfg.tempMaxC}°C)`,
      color: 'text-emerald-300',
      bg: 'bg-emerald-500/15 border-emerald-400/30',
    };
  };

  const waterStatus = getWaterStatus(waterLevelPct, activeCfg);
  const tempStatus = getTempStatus(temperatureC, activeCfg);

  const feederGramsLeft = feederCompartmentsLeft * GRAMS_PER_DOSE;
  const feederPct = Math.round((feederCompartmentsLeft / TOTAL_FEEDER_COMPARTMENTS) * 100);
  const getFeederStatus = (comps) => {
    if (comps <= 0) {
      return {
        level: 'empty',
        label: 'ACABOU — Requer Abastecimento',
        shortLabel: 'Acabou',
        color: 'text-rose-400',
        bg: 'bg-rose-500/15 border-rose-500/45',
        accent: '#F43F5E',
      };
    }
    if (comps <= FEEDER_CRITICAL_ALERT_COMPS) {
      return {
        level: 'critical',
        label: 'CRÍTICO — Comida Quase Acabando',
        shortLabel: 'Quase acabando',
        color: 'text-rose-300',
        bg: 'bg-rose-500/15 border-rose-400/40',
        accent: '#FB7185',
      };
    }
    if (comps <= FEEDER_LOW_ALERT_COMPS) {
      return {
        level: 'low',
        label: 'AVISO — Comida Acabando',
        shortLabel: 'Acabando',
        color: 'text-amber-300',
        bg: 'bg-amber-500/15 border-amber-400/40',
        accent: '#F59E0B',
      };
    }
    return {
      level: 'ok',
      label: 'IDEAL — Estoque Cheio',
      shortLabel: 'Estoque OK',
      color: 'text-emerald-300',
      bg: 'bg-emerald-500/15 border-emerald-400/30',
      accent: '#10C3E3',
    };
  };
  const feederStatus = getFeederStatus(feederCompartmentsLeft);

  const activeSchedules = schedules
    .filter((s) => s.enabled)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Calcula o próximo horário de alimentação baseado exclusivamente no horário atual do módulo RTC
  const rtcCurrentHHMM = `${String(rtcDateObj.getHours()).padStart(2, '0')}:${String(
    rtcDateObj.getMinutes()
  ).padStart(2, '0')}`;
  const rtcCurrentSeconds = rtcDateObj.getSeconds();

  const nextSchedule =
    activeSchedules.find((s) => s.time > rtcCurrentHHMM) ||
    (activeSchedules.length > 0 ? activeSchedules[0] : null);

  const triggerBlockedFeedWarning = useCallback((reason) => {
    setFeederBlockedNotice(
      reason || 'Acabou a comida (0g)! Não é possível alimentar os peixes — requer abastecimento.'
    );
    if (blockedNoticeTimerRef.current) {
      clearTimeout(blockedNoticeTimerRef.current);
    }
    blockedNoticeTimerRef.current = setTimeout(() => {
      setFeederBlockedNotice('');
    }, 5500);
  }, []);

  // Inicia a animação visual de alimentação com trava curta para evitar duplicidade entre Broadcast/Realtime/ESP32
  const startFeedingAnimation = useCallback((portion) => {
    const now = Date.now();
    if (now - lastFeedAnimStartRef.current < 1200) return;
    lastFeedAnimStartRef.current = now;
    if (portion) {
      setFeedNowPortion(formatPortionGrams(portion));
    }
    setFeedNowCommand(true);
  }, []);

  // Finaliza apenas a animação visual breve (2.2s) no site sem limpar prematuramente o comando no Supabase antes do ESP32 ler
  const finishFeedingCycle = useCallback(() => {
    setFeedNowCommand(false);
  }, []);

  // Aplica configurações da bomba vindas do Supabase/Realtime mantendo estado e localStorage sincronizados
  const applyParsedPumpSettings = useCallback((rawMode, cycleMinutes, syncDraft = false) => {
    const parsed = parsePumpModeString(rawMode, cycleMinutes);
    setPumpMode(parsed.pumpMode);
    setConfig((prev) => {
      const updated = { ...prev, ...parsed };
      try {
        localStorage.setItem('netuno_router_config', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
    if (syncDraft) {
      setDraftConfig((prev) => ({ ...prev, ...parsed }));
    }
  }, []);

  // Executa automação da bomba no navegador quando ESP32 está offline e monitora corte de segurança quando online
  useEffect(() => {
    if (!activeDeviceUsername) return;
    const timer = setInterval(() => {
      const safetyBlocked =
        espOnline &&
        distanceCm !== null &&
        Number(distanceCm) > 0 &&
        waterLevelPct !== null &&
        Number(waterLevelPct) < Number(config.pumpSafetyCutoffPct);

      if (safetyBlocked && pumpRelayOn) {
        setPumpRelayOn(false);
        pumpPhaseStartRef.current = Date.now();
        if (isSupabaseConfigured && supabase) {
          supabase
            .from('aquarium_status')
            .update({ pump_relay_on: false })
            .ilike('device_username', escapeIlike(activeDeviceUsername))
            .then(() => {}, () => {});
        }
        if (realtimeChannelRef.current) {
          Promise.resolve(
            realtimeChannelRef.current.send({
              type: 'broadcast',
              event: 'pump_sync',
              payload: { pumpRelayOn: false },
            })
          ).catch(() => {});
        }
        return;
      }

      if (espOnline) return;

      if (pumpMode === 'cycle') {
        const targetMs =
          Math.max(1, Number(pumpRelayOn ? config.pumpCycleOnMin : config.pumpCycleOffMin) || 15) *
          60000;
        if (Date.now() - pumpPhaseStartRef.current >= targetMs) {
          const nextOn = !pumpRelayOn;
          pumpPhaseStartRef.current = Date.now();
          setPumpRelayOn(nextOn);
          if (isSupabaseConfigured && supabase) {
            supabase
              .from('aquarium_status')
              .update({ pump_relay_on: nextOn })
              .ilike('device_username', escapeIlike(activeDeviceUsername))
              .then(() => {}, () => {});
          }
          if (realtimeChannelRef.current) {
            Promise.resolve(
              realtimeChannelRef.current.send({
                type: 'broadcast',
                event: 'pump_sync',
                payload: { pumpRelayOn: nextOn },
              })
            ).catch(() => {});
          }
        }
      } else if (pumpMode === 'schedule') {
        const inWindow = isWithinPumpSchedule(
          rtcCurrentHHMM,
          config.pumpScheduleOn,
          config.pumpScheduleOff
        );
        if (lastPumpScheduleWindowRef.current !== inWindow) {
          lastPumpScheduleWindowRef.current = inWindow;
          if (pumpRelayOn !== inWindow) {
            pumpPhaseStartRef.current = Date.now();
            setPumpRelayOn(inWindow);
            if (isSupabaseConfigured && supabase) {
              supabase
                .from('aquarium_status')
                .update({ pump_relay_on: inWindow })
                .ilike('device_username', escapeIlike(activeDeviceUsername))
                .then(() => {}, () => {});
            }
            if (realtimeChannelRef.current) {
              Promise.resolve(
                realtimeChannelRef.current.send({
                  type: 'broadcast',
                  event: 'pump_sync',
                  payload: { pumpRelayOn: inWindow },
                })
              ).catch(() => {});
            }
          }
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [
    activeDeviceUsername,
    espOnline,
    distanceCm,
    waterLevelPct,
    pumpMode,
    pumpRelayOn,
    rtcCurrentHHMM,
    config.pumpCycleOnMin,
    config.pumpCycleOffMin,
    config.pumpScheduleOn,
    config.pumpScheduleOff,
    config.pumpSafetyCutoffPct,
  ]);

  useEffect(() => {
    return () => {
      if (feedDbCleanupTimerRef.current) {
        clearTimeout(feedDbCleanupTimerRef.current);
      }
      if (blockedNoticeTimerRef.current) {
        clearTimeout(blockedNoticeTimerRef.current);
      }
    };
  }, []);

  // Garante que o status "Alimentando..." e a animação de comer dos peixes durem apenas o ciclo breve (2.2s)
  useEffect(() => {
    if (!feedNowCommand) return;
    const timer = setTimeout(() => {
      finishFeedingCycle();
    }, 2200);
    return () => clearTimeout(timer);
  }, [feedNowCommand, finishFeedingCycle]);

  // Exibe animação breve no site quando o horário programado do módulo RTC atinge um agendamento (o ESP32 executa pelo próprio RTC)
  useEffect(() => {
    if (!activeDeviceUsername) return;
    if (rtcCurrentSeconds > 15) return; // Janela resiliente mesmo se o navegador atrasar timers
    const match = activeSchedules.find((s) => s.time === rtcCurrentHHMM);
    if (!match) return;

    const minuteKey = `${rtcDateFormatted}_${rtcCurrentHHMM}`;
    if (lastAutoFedMinuteKey === minuteKey) return;

    setLastAutoFedMinuteKey(minuteKey);

    if (feederCompartmentsLeft <= 0) {
      triggerBlockedFeedWarning(
        `Horário programado (${match.time}): acabou a comida (0g)! Não dá para alimentar — requer abastecimento.`
      );
      return;
    }

    const normalizedPortion = formatPortionGrams(match.portion);
    const dosesRequested = parsePortionGrams(normalizedPortion) / GRAMS_PER_DOSE;
    const dosesApplied = Math.min(dosesRequested, feederCompartmentsLeft);
    const nextComps = Math.max(0, feederCompartmentsLeft - dosesApplied);

    prevFeederCompsRef.current = nextComps;
    setFeederCompartmentsLeft(nextComps);
    setFeederOnBarrier(nextComps === 0);
    startFeedingAnimation(normalizedPortion);

    if (!espOnline && isSupabaseConfigured && supabase && activeDeviceUsername) {
      supabase
        .from('aquarium_status')
        .update({
          feeder_compartments_left: nextComps,
          feeder_on_barrier: nextComps === 0,
        })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});
    }
  }, [
    activeDeviceUsername,
    espOnline,
    feederCompartmentsLeft,
    rtcCurrentHHMM,
    rtcCurrentSeconds,
    rtcDateFormatted,
    activeSchedules,
    lastAutoFedMinuteKey,
    triggerBlockedFeedWarning,
    startFeedingAnimation,
  ]);

  // Formata linha de 16 caracteres para o Display LCD (padrão idêntico ao LCD físico do ESP32)
  const formatLcdLine = (mode, cfg) => {
    const previewPct = waterLevelPct !== null ? waterLevelPct : 0;
    const previewTemp = temperatureC !== null ? Number(temperatureC).toFixed(1) : '26.0';
    const previewVol =
      waterVolumeLiters !== null
        ? waterVolumeLiters
        : ((TANK_LENGTH_CM * TANK_WIDTH_CM * (MAX_COLUMN_CM * 0.85)) / 1000).toFixed(2);

    switch (mode) {
      case 'water_pct':
        return `Nivel Agua: ${String(previewPct).padStart(3, ' ')}%`.slice(0, 16).padEnd(16, ' ');
      case 'volume_liters':
        return `Volume: ${String(previewVol).padStart(5, ' ')} L`.slice(0, 16).padEnd(16, ' ');
      case 'custom_title':
        return sanitizeLcdCustomText(cfg.lcdCustomText || 'NETUNO AQUARIO').padEnd(16, ' ');
      case 'temp_c':
        return `Temp: ${String(previewTemp).padStart(5, ' ')} °C  `.slice(0, 16).padEnd(16, ' ');
      case 'pump_status':
        return `Bomba: ${pumpRelayOn ? 'Ligada  ' : 'Deslig. '}`.slice(0, 16).padEnd(16, ' ');
      case 'next_feed':
        return nextSchedule
          ? `Prox: ${nextSchedule.time} ${String(parsePortionGrams(nextSchedule.portion)).padStart(2, ' ')}g `.slice(0, 16).padEnd(16, ' ')
          : 'Prox: --:--     ';
      case 'rtc_datetime':
        return `${rtcDateFormatted.slice(0, 5)}  ${rtcTimeFormatted} `.slice(0, 16).padEnd(16, ' ');
      case 'rtc_time':
        return `Hora: ${rtcTimeFormatted}  `.slice(0, 16).padEnd(16, ' ');
      case 'feeder_stock':
        return `Racao:${String(feederGramsLeft).padStart(2, ' ')}g ${String(feederCompartmentsLeft).padStart(2, ' ')}/12 `.slice(0, 16).padEnd(16, ' ');
      case 'feeder_alert':
        if (feederCompartmentsLeft <= 0) return 'VAZIO! Reabast. ';
        if (feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS) return 'CRITICO! Pouca  ';
        if (feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS) return 'AVISO: Racao Bx ';
        return 'Estoque: OK     ';
      default:
        return 'NETUNO AQUARIO  ';
    }
  };

  const lcdLine0 =
    activeCfg.lcdCarousel && carouselTick === 1
      ? formatLcdLine('rtc_datetime', activeCfg)
      : activeCfg.lcdCarousel && carouselTick === 2
      ? formatLcdLine('feeder_stock', activeCfg)
      : formatLcdLine(activeCfg.lcdLine1Mode, activeCfg);

  const lcdLine1 =
    activeCfg.lcdCarousel && carouselTick === 1
      ? formatLcdLine('next_feed', activeCfg)
      : activeCfg.lcdCarousel && carouselTick === 2
      ? formatLcdLine('feeder_alert', activeCfg)
      : formatLcdLine(activeCfg.lcdLine2Mode, activeCfg);

  const formatLogTime = (isoStr) => {
    if (!isoStr) return '--:--';
    const d = new Date(isoStr);
    return d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatShortTime = (isoStr) => {
    if (!isoStr) return '--:--';
    const d = new Date(isoStr);
    return d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Busca dados do banco filtrando pelo usuário do ESP32 autenticado
  const fetchSupabaseData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !activeDeviceUsername) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: statusData, error: statusError } = await supabase
      .from('aquarium_status')
      .select(
        'id, device_id, device_username, water_level_pct, distance_cm, temperature_c, pump_relay_on, pump_mode, pump_cycle_minutes, feed_now_command, feed_now_portion, feeder_compartments_left, feeder_on_barrier, feeder_refill_command, feeder_confirm_refill_command, rtc_datetime, rtc_set_command, wifi_setup_command, wifi_rssi, esp_last_seen, updated_at'
      )
      .ilike('device_username', escapeIlike(activeDeviceUsername))
      .maybeSingle();

    if (statusError) {
      setLoading(false);
      return;
    }

    if (!statusData) {
      // Dispositivo não existe no banco de dados (sessão inválida antiga salva no localStorage)
      setAuthDevice(null);
      try {
        localStorage.removeItem('netuno_esp_auth');
      } catch (e) {
        // ignore
      }
      setLoginError(`O dispositivo "${activeDeviceUsername}" não foi encontrado no banco de dados. Faça login com um dispositivo cadastrado.`);
      setLoading(false);
      return;
    }

    if (statusData) {
      if (statusData.pump_relay_on !== undefined && statusData.pump_relay_on !== null) {
        setPumpRelayOn(Boolean(statusData.pump_relay_on));
      }
      if (statusData.pump_mode) {
        applyParsedPumpSettings(statusData.pump_mode, statusData.pump_cycle_minutes, true);
      }
      prevDbFeedNowRef.current = Boolean(statusData.feed_now_command);
      if (statusData.feed_now_command) {
        const updatedMs = statusData.updated_at ? new Date(statusData.updated_at).getTime() : 0;
        const isStaleFeedCommand = !updatedMs || Date.now() - updatedMs > 20000;
        setFeedNowCommand(false);
        if (isStaleFeedCommand) {
          // Limpa apenas flag antiga presa no banco, preservando comandos recentes ainda aguardando leitura do ESP32
          supabase
            .from('aquarium_status')
            .update({ feed_now_command: false })
            .ilike('device_username', escapeIlike(activeDeviceUsername))
            .then(() => {}, () => {});
        }
      } else {
        setFeedNowCommand(false);
      }
      if (statusData.feed_now_portion) {
        setFeedNowPortion(formatPortionGrams(statusData.feed_now_portion));
      }
      if (
        statusData.feeder_compartments_left !== undefined &&
        statusData.feeder_compartments_left !== null
      ) {
        const loadedComps = Math.max(
          0,
          Math.min(TOTAL_FEEDER_COMPARTMENTS, Number(statusData.feeder_compartments_left))
        );
        prevFeederCompsRef.current = loadedComps;
        setFeederCompartmentsLeft(loadedComps);
      }
      if (statusData.feeder_on_barrier !== undefined && statusData.feeder_on_barrier !== null) {
        setFeederOnBarrier(Boolean(statusData.feeder_on_barrier));
      }
      setFeederRefillPending(Boolean(statusData.feeder_refill_command));
      prevEspLastSeenRef.current = statusData.esp_last_seen || null;

      const espEverSent =
        Number(statusData.distance_cm) > 0 ||
        Number(statusData.water_level_pct) > 0 ||
        Boolean(statusData.esp_last_seen) ||
        Boolean(statusData.rtc_datetime);

      if (espEverSent) {
        if (statusData.water_level_pct !== undefined && statusData.water_level_pct !== null) {
          setWaterLevelPct(Number(statusData.water_level_pct));
        }
        if (statusData.distance_cm !== undefined && statusData.distance_cm !== null) {
          setDistanceCm(Number(statusData.distance_cm));
        }
        if (statusData.temperature_c !== undefined && statusData.temperature_c !== null) {
          setTemperatureC(Number(statusData.temperature_c));
        }
        setEspRtcIso(statusData.rtc_datetime || null);
        const seenAt = statusData.esp_last_seen || statusData.rtc_datetime || statusData.updated_at;
        if (seenAt) {
          setLastSeenIso(seenAt);
          const diffSec = Math.abs(Date.now() - new Date(seenAt).getTime()) / 1000;
          setEspOnline(diffSec < 30);
        }
      } else {
        setWaterLevelPct(null);
        setDistanceCm(null);
        setTemperatureC(null);
        setEspOnline(false);
      }
    }

    const { data: scheduleData } = await supabase
      .from('feed_schedules')
      .select('*')
      .ilike('device_username', escapeIlike(activeDeviceUsername))
      .order('time', { ascending: true });

    if (scheduleData && scheduleData.length > 0) {
      setSchedules(
        scheduleData.map((s) => ({
          ...s,
          portion: formatPortionGrams(s.portion),
        }))
      );
    } else if (scheduleData && scheduleData.length === 0) {
      const seedKey = `netuno_sched_seeded_${activeDeviceUsername}`;
      let alreadySeeded = false;
      try {
        alreadySeeded = localStorage.getItem(seedKey) === 'true';
      } catch (e) {
        // ignore
      }

      if (!alreadySeeded) {
        try {
          localStorage.setItem(seedKey, 'true');
        } catch (e) {
          // ignore
        }
        const defaultRows = [
          { device_username: activeDeviceUsername, time: '08:00', portion: '3g', label: 'Manhã', enabled: true },
          { device_username: activeDeviceUsername, time: '14:00', portion: '3g', label: 'Tarde', enabled: true },
          { device_username: activeDeviceUsername, time: '20:00', portion: '6g', label: 'Noite', enabled: true },
        ];
        const { data: insertedRows } = await supabase
          .from('feed_schedules')
          .insert(defaultRows)
          .select();
        if (insertedRows && insertedRows.length > 0) {
          setSchedules(
            insertedRows
              .map((s) => ({ ...s, portion: formatPortionGrams(s.portion) }))
              .sort((a, b) => a.time.localeCompare(b.time))
          );
        }
      } else {
        setSchedules([]);
      }
    }

    const { data: logData } = await supabase
      .from('telemetry_logs')
      .select('*')
      .ilike('device_username', escapeIlike(activeDeviceUsername))
      .order('recorded_at', { ascending: false })
      .limit(20);

    if (logData) {
      setLogs(
        logData.map((l) => ({
          id: l.id,
          time: formatLogTime(l.recorded_at),
          type: l.event_type,
          message: (l.message || '').replace(/ - BARREIRA ALINHADA/g, ''),
          source: l.source,
        }))
      );

      const recentPoints = logData
        .filter((l) => l.water_level_pct !== null && l.water_level_pct !== undefined)
        .slice(0, 7)
        .reverse()
        .map((l) => ({
          time: formatShortTime(l.recorded_at),
          level: Number(l.water_level_pct),
          temp: l.temperature_c !== null && l.temperature_c !== undefined ? Number(l.temperature_c) : null,
        }));

      setHistory(recentPoints);
    }

    setLoading(false);
  }, [activeDeviceUsername, applyParsedPumpSettings]);

  useEffect(() => {
    if (!lastSeenIso) return;
    const interval = setInterval(() => {
      const diffSec = Math.abs(Date.now() - new Date(lastSeenIso).getTime()) / 1000;
      setEspOnline(diffSec < 30);
    }, 1000);
    return () => clearInterval(interval);
  }, [lastSeenIso]);

  useEffect(() => {
    fetchSupabaseData();

    if (!isSupabaseConfigured || !supabase || !activeDeviceUsername) return;

    const channel = supabase
      .channel(`netuno-web-realtime-${activeDeviceUsername.trim().toLowerCase()}`)
      .on('broadcast', { event: 'feed_now' }, ({ payload }) => {
        if (!payload) return;
        if (payload.compartmentsLeft !== undefined && payload.compartmentsLeft !== null) {
          const nextComps = Math.max(
            0,
            Math.min(TOTAL_FEEDER_COMPARTMENTS, Number(payload.compartmentsLeft))
          );
          prevFeederCompsRef.current = nextComps;
          setFeederCompartmentsLeft(nextComps);
          setFeederOnBarrier(
            payload.onBarrier !== undefined ? Boolean(payload.onBarrier) : nextComps === 0
          );
        }
        startFeedingAnimation(payload.portion);
      })
      .on('broadcast', { event: 'feeder_refill' }, () => {
        prevFeederCompsRef.current = TOTAL_FEEDER_COMPARTMENTS;
        setFeederCompartmentsLeft(TOTAL_FEEDER_COMPARTMENTS);
        setFeederOnBarrier(true);
        setFeederRefillPending(false);
      })
      .on('broadcast', { event: 'pump_sync' }, ({ payload }) => {
        if (!payload) return;
        if (payload.pumpRelayOn !== undefined && payload.pumpRelayOn !== null) {
          pumpPhaseStartRef.current = Date.now();
          setPumpRelayOn(Boolean(payload.pumpRelayOn));
        }
        if (payload.pumpModeRaw) {
          applyParsedPumpSettings(payload.pumpModeRaw, payload.pumpCycleMinutes, false);
        }
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'aquarium_status' },
        (payload) => {
          const s = payload.new;
          if (!s) return;
          if (!s.device_username || s.device_username.toLowerCase() !== activeDeviceUsername.toLowerCase()) return;
          if (s.water_level_pct !== undefined && s.water_level_pct !== null) {
            setWaterLevelPct(Number(s.water_level_pct));
          }
          if (s.distance_cm !== undefined && s.distance_cm !== null) {
            setDistanceCm(Number(s.distance_cm));
          }
          if (s.temperature_c !== undefined && s.temperature_c !== null) {
            setTemperatureC(Number(s.temperature_c));
          }
          if (s.pump_relay_on !== undefined && s.pump_relay_on !== null) {
            const nextVal = Boolean(s.pump_relay_on);
            setPumpRelayOn((prev) => {
              if (prev !== nextVal) pumpPhaseStartRef.current = Date.now();
              return nextVal;
            });
          }
          if (s.pump_mode) {
            applyParsedPumpSettings(s.pump_mode, s.pump_cycle_minutes, false);
          }

          const nextComps =
            s.feeder_compartments_left !== undefined && s.feeder_compartments_left !== null
              ? Math.max(0, Math.min(TOTAL_FEEDER_COMPARTMENTS, Number(s.feeder_compartments_left)))
              : null;
          const stockDropped = nextComps !== null && nextComps < prevFeederCompsRef.current;
          const dbFeedTriggered = s.feed_now_command === true && !prevDbFeedNowRef.current;

          if (s.feed_now_command !== undefined && s.feed_now_command !== null) {
            prevDbFeedNowRef.current = Boolean(s.feed_now_command);
          }
          if (dbFeedTriggered || stockDropped) {
            startFeedingAnimation(s.feed_now_portion);
          }
          if (s.feed_now_portion) {
            setFeedNowPortion(formatPortionGrams(s.feed_now_portion));
          }
          if (nextComps !== null) {
            prevFeederCompsRef.current = nextComps;
            setFeederCompartmentsLeft(nextComps);
          }
          if (s.feeder_on_barrier !== undefined && s.feeder_on_barrier !== null) {
            setFeederOnBarrier(Boolean(s.feeder_on_barrier));
          }
          if (s.feeder_refill_command === false) {
            setFeederRefillPending(false);
          }
          if (s.rtc_datetime) {
            setEspRtcIso(s.rtc_datetime);
          }
          if (s.esp_last_seen && s.esp_last_seen !== prevEspLastSeenRef.current) {
            prevEspLastSeenRef.current = s.esp_last_seen;
            const diffSec = Math.abs(Date.now() - new Date(s.esp_last_seen).getTime()) / 1000;
            if (diffSec < 120) {
              setLastSeenIso(new Date().toISOString());
              setEspOnline(true);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feed_schedules' },
        () => {
          supabase
            .from('feed_schedules')
            .select('*')
            .ilike('device_username', escapeIlike(activeDeviceUsername))
            .order('time', { ascending: true })
            .then(({ data }) => {
              if (data) {
                setSchedules(
                  data.map((item) => ({
                    ...item,
                    portion: formatPortionGrams(item.portion),
                  }))
                );
              }
            });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'telemetry_logs' },
        (payload) => {
          const l = payload.new;
          if (!l) return;
          if (!l.device_username || l.device_username.toLowerCase() !== activeDeviceUsername.toLowerCase()) return;
          setLogs((prev) => [
            {
              id: l.id,
              time: formatLogTime(l.recorded_at),
              type: l.event_type,
              message: (l.message || '').replace(/ - BARREIRA ALINHADA/g, ''),
              source: l.source,
            },
            ...prev.slice(0, 19),
          ]);

          if (
            l.event_type === 'feeder' &&
            typeof l.message === 'string' &&
            l.message.includes('dispensados')
          ) {
            startFeedingAnimation();
          }

          if (l.water_level_pct !== null && l.water_level_pct !== undefined) {
            setHistory((prev) => [
              ...prev.slice(-6),
              {
                time: formatShortTime(l.recorded_at),
                level: Number(l.water_level_pct),
                temp:
                  l.temperature_c !== null && l.temperature_c !== undefined
                    ? Number(l.temperature_c)
                    : null,
              },
            ]);
          }
        }
      )
      .subscribe();

    realtimeChannelRef.current = channel;

    return () => {
      if (realtimeChannelRef.current === channel) {
        realtimeChannelRef.current = null;
      }
      supabase.removeChannel(channel);
    };
  }, [fetchSupabaseData, activeDeviceUsername, startFeedingAnimation, applyParsedPumpSettings]);

  // Autenticação por usuário e senha daquele ESP32 específico
  const handleDeviceLogin = async (e) => {
    e.preventDefault();
    const cleanUser = loginUsername.trim();
    const cleanPass = loginPassword.trim();
    if (!cleanUser || !cleanPass) {
      setLoginError('Informe o Usuário e a Senha configurados no seu ESP32.');
      return;
    }
    if (cleanUser.includes('%')) {
      setLoginError('Nome de usuário inválido.');
      return;
    }

    setLoginLoading(true);
    setLoginError('');

    try {
      if (isSupabaseConfigured && supabase) {
        const { data: existingDevice, error: fetchError } = await supabase
          .from('aquarium_status')
          .select('*')
          .ilike('device_username', escapeIlike(cleanUser))
          .maybeSingle();

        if (fetchError) {
          setLoginError('Erro ao consultar o banco no Supabase. Tente novamente em instantes.');
          setLoginLoading(false);
          return;
        }

        if (!existingDevice) {
          setLoginError(
            `Nenhum ESP32 encontrado com o usuário "${cleanUser}". Verifique se digitou o nome de usuário correto ou configure o ESP32 primeiro na rede Wi-Fi NETUNO-SETUP (10.0.0.1).`
          );
          setLoginLoading(false);
          return;
        }

        if (
          existingDevice.device_password &&
          existingDevice.device_password !== cleanPass
        ) {
          setLoginError('Senha incorreta para este ESP32. Verifique a senha cadastrada no dispositivo.');
          setLoginLoading(false);
          return;
        }

        // Caso o ESP32 antigo estivesse sem senha gravada, atualiza com a senha digitada
        if (!existingDevice.device_password) {
          await supabase
            .from('aquarium_status')
            .update({ device_password: cleanPass })
            .eq('id', existingDevice.id);
        }

        const canonicalUsername = existingDevice.device_username || cleanUser;
        const sessionData = {
          username: canonicalUsername,
          deviceId: existingDevice.device_id || 'ESP32',
        };
        setAuthDevice(sessionData);
        localStorage.setItem('netuno_esp_auth', JSON.stringify(sessionData));
        setConfig((prev) => ({
          ...prev,
          deviceUsername: canonicalUsername,
          devicePassword: '',
        }));
        setDraftConfig((prev) => ({
          ...prev,
          deviceUsername: canonicalUsername,
          devicePassword: '',
        }));
      } else {
        setLoginError('Serviço Supabase não está configurado.');
      }
    } catch (err) {
      setLoginError('Falha ao conectar com o servidor: ' + (err.message || 'Erro de conexão'));
    }

    setLoginLoading(false);
  };

  const handleDeviceLogout = () => {
    setAuthDevice(null);
    setLoginPassword('');
    setLoginError('');
    setWaterLevelPct(null);
    setDistanceCm(null);
    setTemperatureC(null);
    setEspOnline(false);
    setLastSeenIso(null);
    prevEspLastSeenRef.current = null;
    setLogs([]);
    setHistory([]);
    try {
      localStorage.removeItem('netuno_esp_auth');
    } catch (e) {
      // ignore
    }
  };

  // Funções de controle e salvamento do assistente
  const handleTogglePump = async () => {
    const next = !pumpRelayOn;
    pumpPhaseStartRef.current = Date.now();
    setPumpRelayOn(next);
    if (realtimeChannelRef.current) {
      Promise.resolve(
        realtimeChannelRef.current.send({
          type: 'broadcast',
          event: 'pump_sync',
          payload: { pumpRelayOn: next },
        })
      ).catch(() => {});
    }
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      await supabase
        .from('aquarium_status')
        .update({ pump_relay_on: next })
        .ilike('device_username', escapeIlike(activeDeviceUsername));
    }
  };

  const handleTriggerFeedNow = (portion = feedNowPortion) => {
    if (feederCompartmentsLeft <= 0) {
      triggerBlockedFeedWarning(
        'Acabou a comida (0g)! Não dá para alimentar os peixes — clique em Abastecer Comida.'
      );
      return;
    }
    const normalizedPortion = formatPortionGrams(portion);
    const dosesRequested = parsePortionGrams(normalizedPortion) / GRAMS_PER_DOSE;
    const dosesApplied = Math.min(dosesRequested, feederCompartmentsLeft);
    const nextComps = Math.max(0, feederCompartmentsLeft - dosesApplied);

    prevFeederCompsRef.current = nextComps;
    prevDbFeedNowRef.current = true;
    startFeedingAnimation(normalizedPortion);
    setFeederCompartmentsLeft(nextComps);
    setFeederOnBarrier(nextComps === 0);

    if (realtimeChannelRef.current) {
      Promise.resolve(
        realtimeChannelRef.current.send({
          type: 'broadcast',
          event: 'feed_now',
          payload: {
            portion: normalizedPortion,
            compartmentsLeft: nextComps,
            onBarrier: nextComps === 0,
          },
        })
      ).catch(() => {});
    }

    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      supabase
        .from('aquarium_status')
        .update({
          feed_now_command: true,
          feed_now_portion: normalizedPortion,
          feeder_compartments_left: nextComps,
          feeder_on_barrier: nextComps === 0,
        })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});

      if (!espOnline) {
        const gramsFed = dosesApplied * GRAMS_PER_DOSE;
        const gramsRemaining = nextComps * GRAMS_PER_DOSE;
        supabase
          .from('telemetry_logs')
          .insert([
            {
              device_username: activeDeviceUsername,
              event_type: 'feeder',
              message: `Alimentação pelo Painel: ${gramsFed}g dispensados • Restam ${nextComps}/12 (${gramsRemaining}g)${
                nextComps === 0 ? ' [ACABOU]' : ''
              }`,
              source: 'Painel Web',
            },
          ])
          .then(() => {}, () => {});
      }

      if (feedDbCleanupTimerRef.current) {
        clearTimeout(feedDbCleanupTimerRef.current);
      }
      // Fallback de segurança após 15s para evitar comando preso no banco caso o ESP32 esteja offline
      feedDbCleanupTimerRef.current = setTimeout(() => {
        supabase
          .from('aquarium_status')
          .update({ feed_now_command: false })
          .ilike('device_username', escapeIlike(activeDeviceUsername))
          .then(() => {}, () => {});
      }, 15000);
    }
  };

  // Posiciona a barreira tampando o furo para reabastecimento seguro
  const handleAlignFeederBarrier = async () => {
    if (feederOnBarrier || feederRefillPending) return;
    setFeederRefillPending(true);
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      await supabase
        .from('aquarium_status')
        .update({ feeder_refill_command: true })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});

      setTimeout(() => {
        setFeederRefillPending(false);
      }, 12000);
    } else {
      setFeederOnBarrier(true);
      setFeederRefillPending(false);
    }
  };

  // Confirma que os 12 compartimentos foram reabastecidos (36g) com a barreira tampando o furo
  const handleConfirmFeederRefill = async () => {
    prevFeederCompsRef.current = TOTAL_FEEDER_COMPARTMENTS;
    setFeederCompartmentsLeft(TOTAL_FEEDER_COMPARTMENTS);
    setFeederOnBarrier(true);
    setFeederRefillPending(false);
    setFeederConfirmNotice(true);
    setTimeout(() => setFeederConfirmNotice(false), 3500);

    if (realtimeChannelRef.current) {
      Promise.resolve(
        realtimeChannelRef.current.send({
          type: 'broadcast',
          event: 'feeder_refill',
          payload: {},
        })
      ).catch(() => {});
    }

    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      await supabase
        .from('aquarium_status')
        .update({
          feeder_confirm_refill_command: true,
          feeder_compartments_left: TOTAL_FEEDER_COMPARTMENTS,
          feeder_on_barrier: true,
        })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!newScheduleTime) return;
    const normalizedPortion = formatPortionGrams(newSchedulePortion);
    const existing = schedules.find((s) => s.time === newScheduleTime);

    if (existing) {
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === existing.id ? { ...s, portion: normalizedPortion, enabled: true } : s
        )
      );
      if (isSupabaseConfigured && supabase && activeDeviceUsername) {
        await supabase
          .from('feed_schedules')
          .update({ portion: normalizedPortion, enabled: true })
          .eq('id', existing.id)
          .ilike('device_username', escapeIlike(activeDeviceUsername));
      }
      return;
    }

    if (schedules.length >= 8) return;

    const tempId = Date.now();
    const newItem = {
      id: tempId,
      device_username: activeDeviceUsername || 'admin',
      time: newScheduleTime,
      portion: normalizedPortion,
      label: 'Programado',
      enabled: true,
    };
    setSchedules((prev) => [...prev, newItem].sort((a, b) => a.time.localeCompare(b.time)));
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      const { data: insertedRow } = await supabase
        .from('feed_schedules')
        .insert([
          {
            device_username: activeDeviceUsername,
            time: newScheduleTime,
            portion: normalizedPortion,
            label: 'Programado',
            enabled: true,
          },
        ])
        .select()
        .single();
      if (insertedRow) {
        setSchedules((prev) =>
          prev
            .map((s) =>
              s.id === tempId
                ? { ...insertedRow, portion: formatPortionGrams(insertedRow.portion) }
                : s
            )
            .sort((a, b) => a.time.localeCompare(b.time))
        );
      }
    }
  };

  const handleToggleSchedule = async (id) => {
    const target = schedules.find((s) => s.id === id);
    if (!target) return;
    const nextEnabled = !target.enabled;
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: nextEnabled } : s))
    );
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      await supabase
        .from('feed_schedules')
        .update({ enabled: nextEnabled })
        .eq('id', id)
        .ilike('device_username', escapeIlike(activeDeviceUsername));
    }
  };

  const handleDeleteSchedule = async (id) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      await supabase
        .from('feed_schedules')
        .delete()
        .eq('id', id)
        .ilike('device_username', escapeIlike(activeDeviceUsername));
    }
  };

  // Envia o horário atual da internet para sincronizar o módulo RTC DS3231 do ESP32
  const handleSyncRtcWithInternet = () => {
    const nowIso = new Date().toISOString();
    setRtcTimestamp(nowIso);
    setRtcSaveNotice(true);
    setTimeout(() => setRtcSaveNotice(false), 2500);

    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      supabase
        .from('aquarium_status')
        .update({
          rtc_datetime: nowIso,
          rtc_set_command: true,
        })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});
    }
  };

  const handleSaveWizardConfig = async () => {
    const cleanNewUser = (draftConfig.deviceUsername || activeDeviceUsername || '').trim();
    const cleanNewPass = (draftConfig.devicePassword || '').trim();

    const clampedLength = Math.max(10, Math.min(300, Number(draftConfig.lengthCm) || 25));
    const clampedWidth = Math.max(10, Math.min(200, Number(draftConfig.widthCm) || 13));
    const clampedHeight = Math.max(10, Math.min(150, Number(draftConfig.heightCm) || 18));
    const rawGravelInput = Number(draftConfig.gravelHeightCm ?? 2);
    const clampedGravel = Math.max(
      0,
      Math.min(Math.max(0, clampedHeight - 4), Number.isFinite(rawGravelInput) ? rawGravelInput : 2)
    );
    const effectiveDepth = Math.max(4, clampedHeight - clampedGravel);
    const clampedOffset = Math.max(2, Math.min(Math.min(15, effectiveDepth - 2), Number(draftConfig.sensorOffsetCm) || 2));

    const rawCrit = Math.max(15, Math.min(50, Number(draftConfig.criticalLevelPct) || 35));
    const rawWarn = Math.max(rawCrit + 5, Math.min(85, Number(draftConfig.warningLevelPct) || 65));
    const rawMaxAlert = Math.max(rawWarn + 5, Math.min(99, Number(draftConfig.maxAlertLevelPct) || 95));

    const rawTMin = Math.max(10, Math.min(32, Number(draftConfig.tempMinC) || 22));
    const rawTMax = Math.max(15, Math.min(35, Number(draftConfig.tempMaxC) || 29));
    const safeTempMin = Math.min(rawTMin, rawTMax - 1);
    const safeTempMax = Math.max(rawTMax, safeTempMin + 1);

    const clampedCycleOn = Math.max(1, Math.min(240, Number(draftConfig.pumpCycleOnMin) || 45));
    const clampedCycleOff = Math.max(1, Math.min(240, Number(draftConfig.pumpCycleOffMin) || 15));
    const clampedSafetyPct = Math.max(10, Math.min(50, Number(draftConfig.pumpSafetyCutoffPct) || 30));
    const safePumpMode =
      draftConfig.pumpMode === 'manual' || draftConfig.pumpMode === 'schedule'
        ? draftConfig.pumpMode
        : 'cycle';
    const safeScheduleOn = normalizePumpHHMM(draftConfig.pumpScheduleOn, '08:00');
    const safeScheduleOff = normalizePumpHHMM(draftConfig.pumpScheduleOff, '22:00');

    const normalizedPortion = formatPortionGrams(draftConfig.defaultPortion);
    const finalConfig = {
      ...draftConfig,
      lengthCm: clampedLength,
      widthCm: clampedWidth,
      heightCm: clampedHeight,
      gravelHeightCm: clampedGravel,
      sensorOffsetCm: clampedOffset,
      criticalLevelPct: rawCrit,
      warningLevelPct: rawWarn,
      maxAlertLevelPct: rawMaxAlert,
      tempMinC: safeTempMin,
      tempMaxC: safeTempMax,
      lcdLine1Mode: VALID_LCD_LINE1_MODES.includes(draftConfig.lcdLine1Mode)
        ? draftConfig.lcdLine1Mode
        : 'water_pct',
      lcdLine2Mode: VALID_LCD_LINE2_MODES.includes(draftConfig.lcdLine2Mode)
        ? draftConfig.lcdLine2Mode
        : 'temp_c',
      lcdCarousel: draftConfig.lcdCarousel !== false,
      lcdCustomText: sanitizeLcdCustomText(draftConfig.lcdCustomText || 'NETUNO AQUARIO'),
      pumpMode: safePumpMode,
      pumpCycleOnMin: clampedCycleOn,
      pumpCycleOffMin: clampedCycleOff,
      pumpScheduleOn: safeScheduleOn,
      pumpScheduleOff: safeScheduleOff,
      pumpSafetyCutoffPct: clampedSafetyPct,
      gramsPerDose: GRAMS_PER_DOSE,
      defaultPortion: normalizedPortion,
      deviceUsername: cleanNewUser,
      devicePassword: '',
      setupCompleted: true,
    };
    const serializedPumpMode = serializePumpModeString(finalConfig);
    setConfig(finalConfig);
    setDraftConfig(finalConfig);
    setPumpMode(finalConfig.pumpMode);
    setFeedNowPortion(normalizedPortion);

    let nextPumpRelayFromSave = null;
    if (finalConfig.pumpMode === 'schedule') {
      const targetOn = isWithinPumpSchedule(
        rtcCurrentHHMM,
        finalConfig.pumpScheduleOn,
        finalConfig.pumpScheduleOff
      );
      lastPumpScheduleWindowRef.current = targetOn;
      pumpPhaseStartRef.current = Date.now();
      setPumpRelayOn(targetOn);
      nextPumpRelayFromSave = targetOn;
    } else if (finalConfig.pumpMode === 'cycle') {
      lastPumpScheduleWindowRef.current = null;
      pumpPhaseStartRef.current = Date.now();
    } else {
      lastPumpScheduleWindowRef.current = null;
    }

    try {
      localStorage.setItem('netuno_router_config', JSON.stringify(finalConfig));
    } catch (e) {
      // ignore
    }
    if (realtimeChannelRef.current) {
      Promise.resolve(
        realtimeChannelRef.current.send({
          type: 'broadcast',
          event: 'pump_sync',
          payload: {
            pumpModeRaw: serializedPumpMode,
            pumpCycleMinutes: clampedCycleOn,
            ...(nextPumpRelayFromSave !== null ? { pumpRelayOn: nextPumpRelayFromSave } : {}),
          },
        })
      ).catch(() => {});
    }
    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      const updatePayload = {
        pump_mode: serializedPumpMode,
        pump_cycle_minutes: clampedCycleOn,
        feed_now_portion: finalConfig.defaultPortion,
      };
      if (nextPumpRelayFromSave !== null) {
        updatePayload.pump_relay_on = nextPumpRelayFromSave;
      }
      if (cleanNewPass) {
        updatePayload.device_password = cleanNewPass;
      }
      await supabase
        .from('aquarium_status')
        .update(updatePayload)
        .ilike('device_username', escapeIlike(activeDeviceUsername));
    }
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setActiveTab('dashboard');
    }, 1200);
  };

  // Envia apenas o sinal para o ESP32 abrir o painel de configuração inicial (NETUNO-SETUP 10.0.0.1) sem mudar de aba
  const handleSendEspPortalCommand = () => {
    setWifiPortalCommandSent(true);

    if (isSupabaseConfigured && supabase && activeDeviceUsername) {
      supabase
        .from('aquarium_status')
        .update({ wifi_setup_command: true })
        .ilike('device_username', escapeIlike(activeDeviceUsername))
        .then(() => {}, () => {});
    }

    setTimeout(() => setWifiPortalCommandSent(false), 5000);
  };

  const handleResetFactoryDefaults = () => {
    const firstBootConfig = {
      ...DEFAULT_CONFIG,
      deviceUsername: activeDeviceUsername,
      setupCompleted: true,
    };
    setDraftConfig(firstBootConfig);
    setConfig(firstBootConfig);
    setWizardStep(1);
    setActiveTab('setup');
    try {
      localStorage.setItem('netuno_router_config', JSON.stringify(firstBootConfig));
    } catch (e) {
      // ignore
    }
  };

  const wizardSteps = [
    {
      step: 1,
      title: 'Credenciais & ESP32',
      icon: ShieldCheck,
    },
    {
      step: 2,
      title: 'Medidas do Aquário',
      icon: Droplets,
    },
    {
      step: 3,
      title: 'Nível de Água',
      icon: Waves,
    },
    {
      step: 4,
      title: 'Faixa de Temperatura',
      icon: Thermometer,
    },
    {
      step: 5,
      title: 'Display LCD',
      icon: Monitor,
    },
    {
      step: 6,
      title: 'Data e Hora RTC',
      icon: Clock,
    },
    {
      step: 7,
      title: 'Bomba de Oxigênio',
      icon: Wind,
    },
    {
      step: 8,
      title: 'Alimentador',
      icon: Utensils,
    },
  ];

  // TELA DE LOGIN CLEAN COM ANIMAÇÃO SUAVE PARA ACESSAR O ESP32 ESPECÍFICO
  if (!authDevice) {
    return (
      <div
        className={`min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden flex flex-col justify-between relative overflow-x-hidden transition-colors duration-500 ${
          isLightMode
            ? 'bg-[#11C3E3] text-[#000000] selection:bg-[#000000] selection:text-white'
            : christmasMode
            ? 'bg-[#05110d] text-slate-100 selection:bg-rose-600 selection:text-white'
            : 'bg-[#050C10] text-slate-100 selection:bg-[#11C3E3] selection:text-[#000000]'
        }`}
      >
        {aquariumBackdrop}

        {/* Botão simples de alternar Modo Claro / Escuro no Login */}
        <button
          type="button"
          onClick={toggleThemeMode}
          aria-label={themeMode === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
          title={themeMode === 'light' ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro'}
          className={`fixed top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold backdrop-blur-xl transition-all duration-200 active:scale-95 shadow-lg ${
            isLightMode
              ? 'bg-white/65 hover:bg-white/85 border-white/85 text-[#000000]'
              : 'bg-[#091C26]/55 hover:bg-[#11C3E3]/25 border-sky-300/25 text-white'
          }`}
        >
          {themeMode === 'light' ? (
            <>
              <Moon className="w-3.5 h-3.5 shrink-0" />
              <span>Escuro</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Claro</span>
            </>
          )}
        </button>

        {/* Flocos de neve quando o Modo Natalino estiver ativo */}
        {christmasMode && (
          <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {SNOWFLAKES.map((flake, i) => (
              <span
                key={i}
                style={{
                  left: flake.left,
                  '--snow-duration': flake.duration,
                  '--snow-delay': flake.delay,
                  '--snow-drift': flake.drift,
                }}
                className={`snowflake-particle absolute -top-6 select-none ${
                  isLightMode
                    ? 'text-white drop-shadow-[0_1px_4px_rgba(0,65,85,0.55)]'
                    : 'text-white/75 drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]'
                }`}
              >
                <Snowflake style={{ width: flake.size, height: flake.size }} />
              </span>
            ))}
          </div>
        )}

        {/* Luzes de fundo sutis e animadas */}
        <div
          className={`pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full blur-3xl animate-pulse ${
            christmasMode ? 'bg-rose-600/20' : 'bg-[#0B96B2]/20'
          }`}
        />
        <div
          className={`pointer-events-none absolute -bottom-28 -right-28 w-96 h-96 rounded-full blur-3xl animate-pulse ${
            christmasMode ? 'bg-emerald-500/20' : 'bg-sky-500/15'
          }`}
        />

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 relative z-10">
          <div className="w-full max-w-md clean-card rounded-3xl overflow-hidden animate-scale-in">
            <div
              className={`border-b p-5 sm:p-6 text-center ${
                isLightMode
                  ? christmasMode
                    ? 'border-[#E6EEF2] bg-gradient-to-b from-rose-50 via-emerald-50/60 to-transparent'
                    : 'border-[#E6EEF2] bg-gradient-to-b from-[#E0F7FC] to-transparent'
                  : christmasMode
                  ? 'border-white/[0.08] bg-gradient-to-b from-rose-950/60 via-emerald-950/30 to-transparent'
                  : 'border-white/[0.08] bg-gradient-to-b from-[#082D3D]/80 to-transparent'
              }`}
            >
              <div className="relative mx-auto w-16 h-16 mb-3.5 animate-float">
                {christmasMode && (
                  <svg
                    viewBox="0 0 36 28"
                    className="absolute -top-3.5 -right-2.5 w-8 h-7 z-20 rotate-[18deg] drop-shadow-md pointer-events-none"
                  >
                    <path d="M5 20C9 7 20 2 29 9C24 14 23 18 24 21Z" fill="#DC2626" />
                    <rect x="3" y="18.5" width="22" height="5" rx="2.5" fill="#F8FAFC" />
                    <circle cx="30" cy="10" r="3" fill="#F8FAFC" />
                  </svg>
                )}
                <div
                  className={`w-16 h-16 rounded-2xl overflow-hidden border shadow-xl flex items-center justify-center ${
                    christmasMode ? 'border-amber-300/60 bg-rose-700' : 'border-[#47DDF5]/60 bg-[#10C3E3] shadow-[#10C3E3]/30'
                  }`}
                >
                  <img
                    src="/logo-netuno.jpg"
                    alt="Logo Netuno"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <h1 className="font-serif text-2xl font-bold tracking-[0.2em] text-white">
                NETUNO
              </h1>
              <p className="text-xs text-sky-200/70 mt-1">
                Monitoramento Inteligente do Aquário
              </p>
            </div>

            <form onSubmit={handleDeviceLogin} className="p-6 sm:p-7 space-y-4">
              <div className="bg-[#04151D]/70 border border-sky-400/20 rounded-2xl p-3.5 text-xs text-sky-200/80 space-y-1">
                <div className="font-semibold text-sky-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Vínculo com seu ESP32</span>
                </div>
                <p className="leading-relaxed text-[11px] text-sky-200/65">
                  No primeiro uso, conecte-se ao Wi-Fi{' '}
                  <strong className="text-white font-mono-code">NETUNO-SETUP</strong> (<strong className="text-emerald-300 font-mono-code">10.0.0.1</strong>) para criar seu usuário e senha.
                </p>
              </div>

              {loginError && (
                <div className="bg-rose-500/15 border border-rose-400/35 rounded-xl p-3 text-xs text-rose-200 flex items-center gap-2 animate-scale-in">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-sky-200/90 mb-1.5">
                  Usuário do ESP32
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-sky-400/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Ex: aquario_joao"
                    className="w-full bg-[#04151D]/90 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sky-200/90 mb-1.5">
                  Senha do ESP32
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sky-400/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    maxLength={32}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full bg-[#04151D]/90 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm font-mono-code text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-300/60 hover:text-white transition-colors"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0B96B2] to-sky-500 hover:from-[#10C3E3] hover:to-sky-400 active:scale-[0.99] text-white text-sm font-bold border border-sky-300/30 shadow-lg shadow-[#0B96B2]/35 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {loginLoading ? 'Conectando...' : 'Entrar no Painel'}
              </button>
            </form>
          </div>
        </div>

        <footer
          className={`glass-footer relative z-10 py-3 px-4 text-center text-xs transition-all ${
            isLightMode ? 'text-[#000000]/80 font-medium' : 'text-sky-200/70'
          }`}
        >
          NETUNO • Monitoramento Inteligente
        </footer>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[100dvh] flex flex-col relative transition-colors duration-500 ${
        isLightMode
          ? 'text-[#000000] selection:bg-[#000000] selection:text-white'
          : christmasMode
          ? 'text-slate-100 selection:bg-rose-600 selection:text-white'
          : 'text-slate-100 selection:bg-[#11C3E3] selection:text-[#000000]'
      }`}
    >
      {aquariumBackdrop}

      {/* Flocos de neve sutis no Modo Natalino */}
      {christmasMode && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {SNOWFLAKES.map((flake, i) => (
            <span
              key={i}
              style={{
                left: flake.left,
                '--snow-duration': flake.duration,
                '--snow-delay': flake.delay,
                '--snow-drift': flake.drift,
              }}
              className={`snowflake-particle absolute -top-6 select-none ${
                isLightMode
                  ? 'text-white drop-shadow-[0_1px_4px_rgba(0,65,85,0.55)]'
                  : 'text-white/70 drop-shadow-[0_0_6px_rgba(255,255,255,0.55)]'
              }`}
            >
              <Snowflake style={{ width: flake.size, height: flake.size }} />
            </span>
          ))}
        </div>
      )}

      {/* ALERTA DE NÍVEL CRÍTICO */}
      {waterLevelPct !== null && waterLevelPct < Number(config.criticalLevelPct) && (
        <div className="dark-island relative z-30 bg-rose-600/90 backdrop-blur-md border-b border-rose-400/40 px-4 py-1.5 text-center text-xs font-medium text-white flex items-center justify-center gap-2 animate-pulse shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>
            <strong>Alerta de Nível:</strong> O nível da água está crítico ({waterLevelPct}%).
          </span>
        </div>
      )}

      {/* HEADER PRINCIPAL CLEAN & GLASSMORPHIC */}
      <header className="glass-header sticky top-0 z-30 transition-all shrink-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-[54px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Identidade Visual */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="relative group cursor-pointer shrink-0" onClick={() => setActiveTab('dashboard')}>
              <div
                className={`absolute -inset-1 rounded-2xl blur transition duration-300 ${
                  christmasMode
                    ? 'bg-gradient-to-tr from-rose-600 via-amber-400 to-emerald-500 opacity-65 group-hover:opacity-90'
                    : 'bg-gradient-to-tr from-[#0B96B2] via-[#10C3E3] to-[#47DDF5] opacity-55 group-hover:opacity-85'
                }`}
              ></div>
              {christmasMode && (
                <svg
                  viewBox="0 0 36 28"
                  className="absolute -top-3 -right-2 w-6 h-5 sm:w-6 sm:h-5 z-20 rotate-[18deg] drop-shadow-md pointer-events-none"
                >
                  <path d="M5 20C9 7 20 2 29 9C24 14 23 18 24 21Z" fill="#DC2626" />
                  <rect x="3" y="18.5" width="22" height="5" rx="2.5" fill="#F8FAFC" />
                  <circle cx="30" cy="10" r="3" fill="#F8FAFC" />
                </svg>
              )}
              <div
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                  christmasMode ? 'border-amber-300/60 bg-rose-700' : 'border-[#47DDF5]/50 bg-[#10C3E3]'
                }`}
              >
                <img
                  src="/logo-netuno.jpg"
                  alt="Logo Netuno"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-base sm:text-xl font-bold tracking-[0.14em] sm:tracking-[0.18em] text-white truncate">
                NETUNO
              </h1>
              <p className={`text-[11px] hidden sm:block truncate ${christmasMode ? 'text-amber-200/80' : 'text-sky-300/70'}`}>
                {christmasMode ? `${config.aquariumName} • Boas Festas 🎄` : `${config.aquariumName} • ${maxVolumeLiters} L`}
              </p>
              <p className="text-[10px] text-emerald-300/80 sm:hidden font-mono-code truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                {activeDeviceUsername}
              </p>
            </div>
          </div>

          {/* Navegação Central Minimalista */}
          <nav
            className={`hidden md:flex items-center p-1 rounded-2xl border shadow-inner ${
              isLightMode
                ? 'bg-[#F4F8FA] border-[#E6EEF2]'
                : christmasMode
                ? 'bg-[#091E16]/85 border-amber-400/20'
                : 'bg-[#061D27]/80 border-white/[0.08]'
            }`}
          >
            {[
              { id: 'dashboard', label: 'Painel', icon: Gauge },
              { id: 'history', label: 'Histórico', icon: TrendingUp },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    active
                      ? christmasMode
                        ? 'keep-white bg-gradient-to-r from-rose-600 to-emerald-600 text-white shadow-md shadow-rose-500/30 border border-amber-300/40 scale-[1.02]'
                        : 'bg-gradient-to-r from-[#0B96B2] to-[#10C3E3] text-white shadow-md shadow-[#0B96B2]/40 border border-sky-300/25 scale-[1.02]'
                      : 'text-sky-200/65 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 transition-transform duration-300 ${active ? 'scale-110' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Ações + Relógio RTC no Canto Superior Direito */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono-code font-medium text-sky-100">{activeDeviceUsername}</span>
            </div>

            {/* Botão simples para alternar Modo Claro / Escuro */}
            <div className="relative group">
              <button
                type="button"
                onClick={toggleThemeMode}
                className="inline-flex items-center justify-center p-2 rounded-xl bg-white/[0.04] hover:bg-[#0B96B2]/50 border border-white/[0.09] hover:border-sky-400/40 text-sky-200 hover:text-white transition-all duration-200 active:scale-95"
                title={themeMode === 'light' ? 'Modo Escuro' : 'Modo Claro'}
                aria-label={themeMode === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
              >
                {themeMode === 'light' ? (
                  <Moon className="w-4 h-4 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 shrink-0 text-amber-300" />
                )}
              </button>
              <span className="dark-island pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap bg-[#000000] border border-white/15 text-[10px] font-semibold text-white px-2 py-0.5 rounded-md shadow-lg z-50">
                {themeMode === 'light' ? 'Modo Escuro' : 'Modo Claro'}
              </span>
            </div>

            {/* Engrenagem de Configurações à esquerda do Logout */}
            <div className="relative group">
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'setup') {
                    setActiveTab('dashboard');
                  } else {
                    setDraftConfig(config);
                    setActiveTab('setup');
                  }
                }}
                className={`inline-flex items-center justify-center p-2 rounded-xl border transition-all duration-200 active:scale-95 ${
                  activeTab === 'setup'
                    ? christmasMode
                      ? 'bg-gradient-to-r from-rose-600 to-emerald-600 border-amber-300/50 text-white shadow-md shadow-rose-500/25'
                      : 'bg-[#0B96B2] border-sky-300/40 text-white shadow-md shadow-[#0B96B2]/40'
                    : 'bg-white/[0.04] hover:bg-[#0B96B2]/50 border-white/[0.09] hover:border-sky-400/40 text-sky-200 hover:text-white'
                }`}
                title="Configurações"
                aria-label="Configurações"
              >
                <Settings className="w-4 h-4 shrink-0" />
              </button>
              <span className="dark-island pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap bg-[#000000] border border-white/15 text-[10px] font-semibold text-white px-2 py-0.5 rounded-md shadow-lg z-50">
                Configurações
              </span>
            </div>

            <div className="relative group">
              <button
                type="button"
                onClick={handleDeviceLogout}
                className="inline-flex items-center justify-center p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/[0.09] hover:border-rose-400/40 text-sky-200/85 hover:text-rose-200 transition-all duration-200 active:scale-95"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4 shrink-0" />
              </button>
              <span className="dark-island pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap bg-[#000000] border border-white/15 text-[10px] font-semibold text-rose-200 px-2 py-0.5 rounded-md shadow-lg z-50">
                Logout
              </span>
            </div>

            <div className="hidden sm:block h-6 w-px bg-white/10 mx-1" />

            {/* Relógio RTC posicionado no canto extremo direito */}
            <div className="flex items-center gap-1.5 sm:gap-2 text-right pl-0.5">
              <Clock className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 animate-pulse ${christmasMode ? 'text-amber-300' : 'text-sky-400'}`} />
              <div>
                <div className="font-mono-code text-xs sm:text-lg font-extrabold text-white tracking-wider leading-none">
                  {rtcTimeFormatted}
                </div>
                <div className="text-[10px] text-sky-300/70 hidden sm:block mt-0.5 font-mono-code">
                  {rtcDateFormatted}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cordão de luzinhas de Natal na borda do cabeçalho */}
        {christmasMode && (
          <div
            className={`pointer-events-none flex items-center justify-around px-2 py-0.5 border-t ${
              isLightMode
                ? 'border-[#E6EEF2] bg-[#F4F8FA]/95'
                : 'border-white/[0.05] bg-[#040E0B]/80'
            }`}
          >
            {CHRISTMAS_LIGHTS.map((color, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`,
                  '--twinkle-duration': `${1.4 + (idx % 4) * 0.35}s`,
                  '--twinkle-delay': `${(idx % 5) * 0.25}s`,
                }}
                className="christmas-bulb w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              />
            ))}
          </div>
        )}

        {/* Navegação Mobile Clean */}
        <div className="glass-subnav grid grid-cols-2 gap-1.5 md:hidden px-3 py-2 transition-colors">
          {[
            { id: 'dashboard', label: 'Painel', icon: Gauge },
            { id: 'history', label: 'Histórico', icon: TrendingUp },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap active:scale-95 ${
                  active
                    ? christmasMode
                      ? 'keep-white bg-gradient-to-r from-rose-600 to-emerald-600 text-white shadow-md shadow-rose-500/25 border border-amber-300/35'
                      : 'bg-gradient-to-r from-[#0B96B2] to-[#10C3E3] text-white shadow-md shadow-[#0B96B2]/30 border border-sky-300/20'
                    : 'text-sky-200/70 hover:text-white bg-white/[0.02]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Notificação flutuante de sinal enviado para o ESP32 */}
      {wifiPortalCommandSent && (
        <div className="fixed top-28 sm:top-20 left-3 right-3 sm:left-auto sm:right-8 z-50 sm:max-w-md bg-[#061E29]/95 border border-emerald-400/40 rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md text-xs text-emerald-200 flex items-start gap-3 animate-fade-up">
          <Radio className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5 animate-pulse" />
          <div className="space-y-1">
            <div className="font-bold text-white flex items-center gap-2 flex-wrap">
              <span>Sinal Enviado ao ESP32!</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono-code font-bold">10.0.0.1</span>
            </div>
            <p className="text-sky-200/80 leading-relaxed text-[11px]">
              O comando foi registrado no Supabase. O ESP32 abrirá o ponto de acesso Wi-Fi <strong className="text-white font-mono-code">NETUNO-SETUP</strong> para configuração inicial pelo IP <strong className="text-emerald-300 font-mono-code">10.0.0.1</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Notificação flutuante de reabastecimento confirmado */}
      {feederConfirmNotice && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFeederConfirmNotice(false)}
          className="cursor-pointer fixed top-28 sm:top-20 left-3 right-3 sm:left-auto sm:right-8 z-50 sm:max-w-md bg-[#061E29]/95 border border-emerald-400/40 rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md text-xs text-emerald-200 flex items-center gap-3 animate-fade-up"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          <div>
            <div className="font-bold text-white">Comida Abastecida (36g • 12/12)!</div>
            <p className="text-sky-200/80 text-[11px]">
              Alimentador cheio e pronto para começar um novo ciclo.
            </p>
          </div>
        </div>
      )}

      {/* Notificação flutuante quando tentativa de alimentação é bloqueada por falta de comida */}
      {feederBlockedNotice && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFeederBlockedNotice('')}
          className="cursor-pointer fixed top-28 sm:top-20 left-3 right-3 sm:left-auto sm:right-8 z-50 sm:max-w-md bg-[#240912]/95 border border-rose-400/55 rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md text-xs text-rose-100 flex items-start gap-3 animate-fade-up"
        >
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
          <div className="space-y-1">
            <div className="font-bold text-white">Alimentação Bloqueada — Sem Comida!</div>
            <p className="text-rose-200/85 text-[11px] leading-relaxed">{feederBlockedNotice}</p>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="relative z-10 flex-1 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 space-y-2.5">
        {/* ALERTA DE ESTOQUE DE RAÇÃO (quando estiver baixo, crítico ou vazio) */}
        {activeTab === 'dashboard' && feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS && (
          <div
            className={`shrink-0 rounded-2xl px-3 py-1.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 animate-fade-up ${
              isLightMode
                ? feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                  ? 'bg-white border-rose-500/55 shadow-md'
                  : 'bg-white border-amber-400/55 shadow-md'
                : feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                ? 'bg-rose-500/15 border-rose-500/45 text-rose-100 shadow-lg shadow-rose-950/30'
                : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <AlertTriangle
                className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5 sm:mt-0 ${
                  feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                    ? 'text-rose-400 animate-pulse'
                    : 'text-amber-300'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white truncate">
                  {feederCompartmentsLeft <= 0
                    ? 'Acabou a Comida (0g) — Não dá para alimentar! Requer abastecimento'
                    : feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                    ? `Atenção Crítica: A comida está quase acabando! Restam ${feederGramsLeft}g (${feederCompartmentsLeft}/12)`
                    : `Aviso: A comida está acabando! Restam ${feederGramsLeft}g (${feederCompartmentsLeft}/12 compartimentos)`}
                </div>
                <p className="text-[11px] text-white/75 mt-0.5 lg:hidden 2xl:block">
                  {feederCompartmentsLeft <= 0
                    ? 'A alimentação manual e programada foi parada.'
                    : 'Programe o reabastecimento: quando completar os 12 compartimentos (36g), clique em Abastecer Comida.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmFeederRefill}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition-all active:scale-95"
              >
                Abastecer Comida (36g)
              </button>
            </div>
          </div>
        )}

        {/* RESUMO RÁPIDO DOS 4 INDICADORES COM MICRO-INTERAÇÕES E ANIMAÇÃO */}
        {activeTab === 'dashboard' && (
          <section className="shrink-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 animate-fade-up">
            {/* Card 1: Nível da Água */}
            <div className="clean-kpi rounded-2xl p-2.5 lg:px-3.5 lg:py-2.5 flex flex-col justify-between gap-1.5 group">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-sky-200/65 block">
                    Nível d'Água
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block tracking-tight">
                    {waterLevelPct !== null ? `${waterLevelPct}%` : '--'}
                  </span>
                  <span className={`text-[10px] sm:text-[11px] font-medium mt-0.5 block truncate ${waterStatus.color}`}>
                    {waterStatus.label}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0 transition-transform duration-300 group-hover:scale-110">
                  <Waves className="w-4 h-4" />
                </div>
              </div>

              <div className="pt-1.5 flex items-center justify-between text-[10px] sm:text-[11px] text-sky-200/60 border-t border-white/[0.04]">
                <span>Volume Útil:</span>
                <span className="font-mono-code font-bold text-sky-200">
                  {waterVolumeLiters !== null ? `${waterVolumeLiters} L` : '--'}
                </span>
              </div>
            </div>

            {/* Card 2: Temperatura */}
            <div className="clean-kpi rounded-2xl p-2.5 lg:px-3.5 lg:py-2.5 flex flex-col justify-between gap-1.5 group">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-sky-200/65 block">
                    Temperatura
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-emerald-300 mt-0.5 block tracking-tight">
                    {temperatureC !== null ? `${Number(temperatureC).toFixed(1)} °C` : '--'}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-sky-200/75 mt-0.5 block truncate">
                    {tempStatus.label}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300 shrink-0 transition-transform duration-300 group-hover:scale-110">
                  <Thermometer className="w-4 h-4" />
                </div>
              </div>

              <div className="pt-1.5 flex items-center justify-between text-[10px] sm:text-[11px] text-sky-200/60 border-t border-white/[0.04]">
                <span>Faixa Ideal:</span>
                <span className="font-mono-code font-bold text-emerald-300">
                  {config.tempMinC}°C–{config.tempMaxC}°C
                </span>
              </div>
            </div>

            {/* Card 3: Bomba de Oxigênio */}
            <div className="col-span-2 sm:col-span-1 clean-kpi rounded-2xl p-2.5 lg:px-3.5 lg:py-2.5 flex flex-col justify-between gap-1.5 group">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-nowrap">
                    <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-sky-200/65 truncate">
                      Bomba de Oxigênio
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftConfig(config);
                        setWizardStep(7);
                        setActiveTab('setup');
                      }}
                      className="text-[10px] font-semibold text-sky-300 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 ml-auto sm:ml-0"
                    >
                      Configurar ›
                    </button>
                  </div>
                  <span
                    className={`text-lg sm:text-xl font-extrabold mt-0.5 block tracking-tight transition-colors ${
                      pumpRelayOn ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {pumpRelayOn ? 'Ligada' : 'Desligada'}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-sky-200/75 mt-0.5 block truncate">
                    {pumpMode === 'cycle'
                      ? `Ciclo: ${config.pumpCycleOnMin}min ON • ${config.pumpCycleOffMin}min OFF`
                      : pumpMode === 'schedule'
                      ? `Horário: ${config.pumpScheduleOn} às ${config.pumpScheduleOff}`
                      : 'Modo Manual'}
                  </span>
                </div>
                <div
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 ${
                    pumpRelayOn
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                  }`}
                >
                  <Wind className={`w-4 h-4 ${pumpRelayOn ? 'animate-pulse' : ''}`} />
                </div>
              </div>

              <button
                type="button"
                onClick={handleTogglePump}
                className={`w-full py-1.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] ${
                  pumpRelayOn
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 shadow-sm shadow-emerald-500/15'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-sky-200 border border-white/10'
                }`}
                title="Ligar ou desligar a bomba de oxigênio"
              >
                <Power className="w-3.5 h-3.5" />
                <span>{pumpRelayOn ? 'Desligar Bomba' : 'Ligar Bomba'}</span>
              </button>
            </div>

            {/* Card 4: Alimentador com Opção de Alimentar Manualmente (3g em 3g) + Estoque */}
            <div className="col-span-2 sm:col-span-1 clean-kpi rounded-2xl p-2.5 lg:px-3.5 lg:py-2.5 flex flex-col justify-between gap-1.5 group">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 flex-nowrap min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-sky-200/65 truncate">
                      Alimentador
                    </span>
                    <span
                      className={`text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap shrink-0 ${feederStatus.bg} ${feederStatus.color}`}
                    >
                      {feederGramsLeft}g • {feederCompartmentsLeft}/12
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftConfig(config);
                        setWizardStep(8);
                        setActiveTab('setup');
                      }}
                      className="text-[10px] font-semibold text-sky-300 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 ml-auto sm:ml-0"
                    >
                      Horários ›
                    </button>
                  </div>
                  <span className="text-lg sm:text-xl font-extrabold text-sky-300 mt-0.5 block tracking-tight">
                    {feedNowCommand
                      ? 'Alimentando...'
                      : feederCompartmentsLeft <= 0
                      ? 'Acabou a Comida'
                      : nextSchedule
                      ? `Próx: ${nextSchedule.time}`
                      : 'Programado'}
                  </span>
                  <span className={`text-[10px] sm:text-[11px] mt-0.5 block truncate ${feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS ? feederStatus.color : 'text-emerald-300/90'}`}>
                    {feederCompartmentsLeft <= 0
                      ? 'Requer abastecimento'
                      : feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                      ? feederStatus.label
                      : nextSchedule
                      ? `Próx. porção: ${formatPortionDetail(nextSchedule.portion)}`
                      : `Padrão: ${formatPortionDetail(feedNowPortion)}`}
                  </span>
                </div>
                <div
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 ${
                    feedNowCommand
                      ? 'bg-amber-400/20 border-amber-300/50 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                      : feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                      ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                      : 'bg-sky-500/15 border-sky-400/25 text-sky-300'
                  }`}
                >
                  <Utensils className={`w-4 h-4 ${feedNowCommand ? 'animate-bounce text-amber-300' : ''}`} />
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 bg-[#031117]/60 border border-white/[0.08] rounded-xl p-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={feedNowCommand || parsePortionGrams(feedNowPortion) <= MIN_PORTION_GRAMS}
                    onClick={() => setFeedNowPortion((prev) => stepPortionGrams(prev, -1))}
                    className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-sky-200 transition-colors active:scale-95"
                    title="Diminuir 3g"
                    aria-label="Diminuir 3g"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-1 text-[11px] font-extrabold font-mono-code text-white whitespace-nowrap">
                    {formatPortionGrams(feedNowPortion)}
                  </span>
                  <button
                    type="button"
                    disabled={feedNowCommand || parsePortionGrams(feedNowPortion) >= MAX_PORTION_GRAMS}
                    onClick={() => setFeedNowPortion((prev) => stepPortionGrams(prev, 1))}
                    className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-sky-200 transition-colors active:scale-95"
                    title="Aumentar 3g"
                    aria-label="Aumentar 3g"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleTriggerFeedNow(feedNowPortion)}
                  disabled={feedNowCommand}
                  className={`flex-1 min-w-0 py-1.5 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98] ${
                    feederCompartmentsLeft <= 0
                      ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/45'
                      : feedNowCommand
                      ? 'bg-amber-400/25 text-amber-200 border border-amber-300/40 cursor-not-allowed animate-pulse'
                      : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md shadow-amber-500/20 hover:shadow-amber-500/35'
                  }`}
                  title={
                    feederCompartmentsLeft <= 0
                      ? 'Sem comida — requer abastecimento'
                      : 'Acionar alimentação manual imediata dos peixes'
                  }
                >
                  <Utensils className={`w-3.5 h-3.5 shrink-0 ${feedNowCommand ? 'animate-bounce' : ''}`} />
                  <span className="truncate">
                    {feederCompartmentsLeft <= 0
                      ? 'Sem Comida'
                      : feedNowCommand
                      ? 'Alimentando...'
                      : 'Alimentar'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            ABA 1: PAINEL PRINCIPAL CLEAN & ANIMADO
           =================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="flex-1 flex flex-col">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
              {/* COLUNA ESQUERDA (6 cols): NÍVEL DA ÁGUA INTERATIVO */}
              <div className="lg:col-span-6 clean-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 animate-fade-up">
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                        <Waves className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                          Nível da Água
                        </h3>
                        <p className="text-[11px] text-sky-200/65">
                          Capacidade útil: {maxVolumeLiters} L ({TANK_LENGTH_CM} × {TANK_WIDTH_CM} × {TANK_HEIGHT_CM} cm)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-all ${waterStatus.bg} ${waterStatus.color}`}
                      >
                        {waterStatus.label}
                      </span>
                    </div>
                  </div>

                  {/* Visualização Gráfica do Aquário + Tubo Vertical de Comida ao Lado Direito */}
                  <div className="flex items-stretch gap-3 mb-3.5 sm:mb-4">
                    <div
                      className={`relative flex-1 min-w-0 h-40 sm:h-44 lg:h-[clamp(132px,23vh,220px)] rounded-2xl border overflow-hidden transition-colors duration-300 ${
                        isLightMode
                          ? 'bg-gradient-to-b from-[#E8FAFE] via-[#CCF3FC] to-[#A6E9F8] border-[#11C3E3]/60 shadow-[inset_0_2px_14px_rgba(10,147,178,0.14)]'
                          : 'dark-island bg-gradient-to-b from-[#03121A] to-[#062433] border-sky-400/25 shadow-inner'
                      }`}
                    >
                    {/* Reflexo de vidro sutil */}
                    <div className="pointer-events-none absolute top-0 left-6 w-24 h-full bg-gradient-to-r from-white/[0.06] to-transparent -skew-x-12 z-20" />

                    {/* Régua lateral minimalista */}
                    <div
                      className={`absolute right-2 inset-y-2.5 z-20 flex flex-col justify-between text-[10px] font-mono-code pointer-events-none ${
                        isLightMode ? 'text-[#064E63]/75 font-semibold' : 'text-sky-200/45'
                      }`}
                    >
                      <span>100%</span>
                      <span>75%</span>
                      <span>50%</span>
                      <span>25%</span>
                      <span>0%</span>
                    </div>

                    {/* Dispenser + Partículas de ração caindo quando alimentando */}
                    {feedNowCommand && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-32 z-30 pointer-events-none flex flex-col items-center">
                        {/* Bico liberando ração no topo */}
                        <div className="w-8 h-2 rounded-b-lg bg-amber-400/80 border border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
                        <div className="relative w-full h-full">
                          <span
                            style={{ '--pellet-duration': '1.2s', '--pellet-delay': '0s', '--drift': '-8px', left: '38%' }}
                            className="food-pellet absolute top-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-100"
                          />
                          <span
                            style={{ '--pellet-duration': '1.35s', '--pellet-delay': '0.12s', '--drift': '10px', left: '52%' }}
                            className="food-pellet absolute top-1 w-2 h-2 rounded-full bg-orange-400 border border-amber-100"
                          />
                          <span
                            style={{ '--pellet-duration': '1.15s', '--pellet-delay': '0.25s', '--drift': '-4px', left: '46%' }}
                            className="food-pellet absolute top-1 w-2.5 h-2.5 rounded-full bg-amber-300 border border-white"
                          />
                          <span
                            style={{ '--pellet-duration': '1.3s', '--pellet-delay': '0.38s', '--drift': '6px', left: '58%' }}
                            className="food-pellet absolute top-1 w-2 h-2 rounded-full bg-amber-500 border border-amber-100"
                          />
                          <span
                            style={{ '--pellet-duration': '1.25s', '--pellet-delay': '0.5s', '--drift': '-10px', left: '42%' }}
                            className="food-pellet absolute top-1 w-2.5 h-2.5 rounded-full bg-orange-300 border border-white"
                          />
                        </div>
                      </div>
                    )}

                    {/* Mangueirinha de tomada de ar subindo da bombinha até o topo externo do aquário */}
                    <div className="pointer-events-none absolute top-0 bottom-7 left-[26px] z-20 flex flex-col items-center">
                      {/* Ponteira de captação de ar na borda superior do aquário */}
                      <div
                        className={`w-3.5 h-2 rounded-b-md border transition-all duration-300 ${
                          pumpRelayOn
                            ? 'bg-gradient-to-b from-sky-300 to-slate-700 border-white/50 shadow-[0_0_8px_rgba(56,189,248,0.6)]'
                            : 'bg-gradient-to-b from-slate-600 to-slate-800 border-white/20 opacity-75'
                        }`}
                      />
                      {/* Mangueira translúcida (com fluxo animado apenas quando ligada) */}
                      <div
                        className={`w-[4px] flex-1 rounded-full border-x transition-all duration-300 ${
                          pumpRelayOn
                            ? 'border-sky-200/45 air-hose-active shadow-[0_0_8px_rgba(56,189,248,0.35)]'
                            : 'border-sky-200/20 bg-sky-200/10'
                        }`}
                      />
                    </div>

                    {/* Água animada */}
                    <div
                      className="absolute bottom-0 inset-x-0 z-[5] transition-all duration-1000 ease-out"
                      style={{ height: `${waterLevelPct !== null ? waterLevelPct : 0}%` }}
                    >
                      {waterLevelPct > 0 && (
                        <>
                          <div className="absolute -top-3 left-0 w-[200%] h-6 bg-[#10C3E3]/75 rounded-[40%] animate-wave-slow"></div>
                          <div className="absolute -top-2 left-0 w-[200%] h-5 bg-[#47DDF5]/35 rounded-[45%] animate-wave-fast"></div>
                        </>
                      )}
                      <div
                        className={`w-full h-full bg-gradient-to-b relative overflow-hidden ${
                          isLightMode
                            ? 'from-[#11C3E3]/80 via-[#0DB4DA]/88 to-[#0A93B2]/95'
                            : 'from-[#10C3E3]/80 via-[#0B7C99]/85 to-[#063B52]'
                        }`}
                      >
                        {/* Raios de luz subaquáticos sutis */}
                        <div className="pointer-events-none absolute inset-0 z-[2] opacity-40">
                          <div className="absolute -top-4 left-[18%] w-16 h-44 bg-gradient-to-b from-sky-300/20 to-transparent -rotate-12 blur-md" />
                          <div className="absolute -top-4 left-[48%] w-24 h-48 bg-gradient-to-b from-cyan-200/15 to-transparent rotate-6 blur-lg" />
                          <div className="absolute -top-4 right-[20%] w-14 h-40 bg-gradient-to-b from-sky-300/15 to-transparent rotate-12 blur-md" />
                        </div>
                      </div>
                    </div>

                    {/* Coluna intensa e brilhante de bolhas saindo do bico da bomba (acima das pedras e cortada na superfície) */}
                    {pumpRelayOn && waterLevelPct > 5 && (
                      <div
                        className="pointer-events-none absolute bottom-0 inset-x-0 z-[11] overflow-hidden transition-all duration-1000 ease-out"
                        style={{ height: `${waterLevelPct !== null ? waterLevelPct : 0}%` }}
                      >
                        <div className="absolute bottom-4 left-[58px] w-24 h-52">
                          <span
                            style={{ '--duration': '1.8s', '--delay': '0s', '--sway': '8px', left: '0px' }}
                            className="bubble absolute bottom-0 w-3 h-3 rounded-full"
                          />
                          <span
                            style={{ '--duration': '2.2s', '--delay': '0.2s', '--sway': '16px', left: '4px' }}
                            className="bubble absolute bottom-0 w-2 h-2 rounded-full"
                          />
                          <span
                            style={{ '--duration': '1.6s', '--delay': '0.45s', '--sway': '-5px', left: '1px' }}
                            className="bubble absolute bottom-0 w-3.5 h-3.5 rounded-full"
                          />
                          <span
                            style={{ '--duration': '2.4s', '--delay': '0.7s', '--sway': '20px', left: '6px' }}
                            className="bubble absolute bottom-0 w-2.5 h-2.5 rounded-full"
                          />
                          <span
                            style={{ '--duration': '1.9s', '--delay': '0.95s', '--sway': '12px', left: '2px' }}
                            className="bubble absolute bottom-0 w-3 h-3 rounded-full"
                          />
                          <span
                            style={{ '--duration': '2.1s', '--delay': '1.2s', '--sway': '3px', left: '0px' }}
                            className="bubble absolute bottom-0 w-2 h-2 rounded-full"
                          />
                          <span
                            style={{ '--duration': '1.75s', '--delay': '1.45s', '--sway': '14px', left: '4px' }}
                            className="bubble absolute bottom-0 w-3.5 h-3.5 rounded-full"
                          />
                          <span
                            style={{ '--duration': '2.3s', '--delay': '1.7s', '--sway': '22px', left: '7px' }}
                            className="bubble absolute bottom-0 w-2.5 h-2.5 rounded-full"
                          />
                          <span
                            style={{ '--duration': '1.95s', '--delay': '1.95s', '--sway': '9px', left: '3px' }}
                            className="bubble absolute bottom-0 w-3 h-3 rounded-full"
                          />
                        </div>
                      </div>
                    )}

                    {/* Dois peixinhos nadando sempre à frente das pedrinhas e dentro da água em todas as porcentagens */}
                    {waterLevelPct > 20 && (
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-[14] overflow-hidden transition-all duration-1000 ease-out"
                        style={{ height: `${waterLevelPct}%` }}
                      >
                        {/* Peixinho 1 (Laranja/Dourado) */}
                        <div
                          onAnimationEnd={(e) => {
                            if (e.animationName === 'fishEatOne') {
                              finishFeedingCycle();
                            }
                          }}
                          style={
                            feedNowCommand
                              ? undefined
                              : { bottom: 'min(calc(100% - 26px), max(13px, 52%))' }
                          }
                          className={`absolute ${
                            feedNowCommand ? 'animate-fish-eat-1' : 'animate-fish-1'
                          }`}
                        >
                          <svg
                            width="34"
                            height="20"
                            viewBox="0 0 34 20"
                            fill="none"
                            className="drop-shadow-[0_2px_6px_rgba(251,146,60,0.45)]"
                          >
                            {/* Cauda animada */}
                            <path
                              d="M7 10L1 4V16L7 10Z"
                              fill="#FB923C"
                              className={feedNowCommand ? 'animate-fish-tail-fast' : 'animate-fish-tail'}
                            />
                            {/* Barbatana dorsal */}
                            <path d="M15 4C17 1 21 1 22 4.5" fill="#F97316" />
                            {/* Corpo */}
                            <ellipse cx="19" cy="10" rx="11" ry="6" fill="url(#fishGrad1)" />
                            {/* Listras sutis */}
                            <path
                              d="M16 4.5C17.5 8 17.5 12 16 15.5"
                              stroke="#FFF7ED"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeOpacity="0.65"
                            />
                            <path
                              d="M21 4.5C22.2 8 22.2 12 21 15.5"
                              stroke="#FFF7ED"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                              strokeOpacity="0.5"
                            />
                            {/* Olho */}
                            <circle cx="25.5" cy="8.5" r="1.6" fill="#0F172A" />
                            <circle cx="26" cy="8" r="0.6" fill="#FFFFFF" />
                            {/* Boquinha abrindo quando está comendo */}
                            {feedNowCommand && (
                              <circle cx="29.2" cy="10.2" r="1.3" fill="#7C2D12" />
                            )}
                            {/* Gorro natalino no peixinho laranja */}
                            {christmasMode && (
                              <g transform="translate(13, -1)">
                                <path d="M2 5C4 0.5 9 -0.5 12 2.5C10 4 9.5 5 9.5 5.5Z" fill="#DC2626" />
                                <rect x="1.5" y="4.5" width="9" height="2" rx="1" fill="#F8FAFC" />
                                <circle cx="12.2" cy="2.6" r="1.3" fill="#F8FAFC" />
                              </g>
                            )}
                            <defs>
                              <linearGradient id="fishGrad1" x1="8" y1="4" x2="30" y2="16" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#FDBA74" />
                                <stop offset="0.5" stopColor="#FB923C" />
                                <stop offset="1" stopColor="#EA580C" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>

                        {/* Peixinho 2 (Azul Neon / Ciano) */}
                        <div
                          onAnimationEnd={(e) => {
                            if (e.animationName === 'fishEatTwo') {
                              finishFeedingCycle();
                            }
                          }}
                          style={
                            feedNowCommand
                              ? undefined
                              : { bottom: 'min(calc(100% - 24px), max(12px, 24%))' }
                          }
                          className={`absolute ${
                            feedNowCommand ? 'animate-fish-eat-2' : 'animate-fish-2'
                          }`}
                        >
                          <svg
                            width="30"
                            height="18"
                            viewBox="0 0 34 20"
                            fill="none"
                            className="drop-shadow-[0_2px_6px_rgba(56,189,248,0.55)]"
                          >
                            {/* Cauda animada */}
                            <path
                              d="M7 10L1 4.5V15.5L7 10Z"
                              fill="#38BDF8"
                              className={feedNowCommand ? 'animate-fish-tail-fast' : 'animate-fish-tail'}
                            />
                            {/* Barbatana dorsal */}
                            <path d="M15 4.5C17 1.5 20.5 1.5 22 4.8" fill="#0284C7" />
                            {/* Corpo com contorno sutil para destacar sobre qualquer fundo */}
                            <ellipse
                              cx="19"
                              cy="10"
                              rx="10.5"
                              ry="5.5"
                              fill="url(#fishGrad2)"
                              stroke="#0369A1"
                              strokeOpacity="0.45"
                              strokeWidth="0.9"
                            />
                            {/* Faixa luminosa neon */}
                            <path
                              d="M11 9.5H25"
                              stroke="#E0F2FE"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeOpacity="0.85"
                            />
                            {/* Olho */}
                            <circle cx="25.5" cy="8.5" r="1.5" fill="#0F172A" />
                            <circle cx="26" cy="8" r="0.55" fill="#FFFFFF" />
                            {/* Boquinha abrindo quando está comendo */}
                            {feedNowCommand && (
                              <circle cx="28.8" cy="10.2" r="1.2" fill="#082F49" />
                            )}
                            {/* Gorro natalino no peixinho azul */}
                            {christmasMode && (
                              <g transform="translate(13, -0.5)">
                                <path d="M2 5C4 0.5 9 -0.5 12 2.5C10 4 9.5 5 9.5 5.5Z" fill="#DC2626" />
                                <rect x="1.5" y="4.5" width="9" height="2" rx="1" fill="#F8FAFC" />
                                <circle cx="12.2" cy="2.6" r="1.3" fill="#F8FAFC" />
                              </g>
                            )}
                            <defs>
                              <linearGradient id="fishGrad2" x1="8" y1="4" x2="30" y2="16" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#67E8F9" />
                                <stop offset="0.55" stopColor="#38BDF8" />
                                <stop offset="1" stopColor="#0284C7" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      </div>
                    )}

                    {/* Decorações fixas do fundo do aquário (permanecem visíveis mesmo com 0% de água) */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[8]">
                      {/* Algas marinhas à esquerda-centro (longe da bombinha) */}
                      <div
                        className={`absolute bottom-2 left-[19%] sm:left-[21%] opacity-85 ${
                          waterLevelPct > 15 ? 'animate-seaweed' : ''
                        }`}
                      >
                        <svg width="34" height="66" viewBox="0 0 34 66" fill="none">
                          <path
                            d="M12 65C9 52 16 42 11 28C7 17 13 8 15 2C18 11 14 19 17 29C21 41 14 52 16 65H12Z"
                            fill="url(#seaweedGradLeft1)"
                          />
                          <path
                            d="M21 65C24 54 18 44 23 32C26 24 23 15 25 10C29 18 26 26 27 35C28 45 23 54 25 65H21Z"
                            fill="url(#seaweedGradLeft2)"
                          />
                          <defs>
                            <linearGradient id="seaweedGradLeft1" x1="13" y1="2" x2="13" y2="65" gradientUnits="userSpaceOnUse">
                              <stop stopColor="#34D399" stopOpacity="0.9" />
                              <stop offset="1" stopColor="#065F46" stopOpacity="0.95" />
                            </linearGradient>
                            <linearGradient id="seaweedGradLeft2" x1="24" y1="10" x2="24" y2="65" gradientUnits="userSpaceOnUse">
                              <stop stopColor="#2DD4BF" stopOpacity="0.85" />
                              <stop offset="1" stopColor="#0F766E" stopOpacity="0.95" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>

                      {/* Algas maiores + coral rosado deslocados para liberar o canto direito à Árvore de Natal */}
                      <div className="absolute bottom-2 right-[76px] sm:right-[96px] flex items-end gap-1.5 opacity-90 scale-75 sm:scale-100 origin-bottom-right">
                        {/* Coral ramificado */}
                        <svg width="42" height="44" viewBox="0 0 42 44" fill="none" className="drop-shadow-[0_2px_6px_rgba(244,114,182,0.25)]">
                          <path
                            d="M21 42V25M21 25C16 22 12 17 11 10M21 25C25 21 29 17 31 11M16 20C16 15 18 11 17 6M26 19C26 14 24 10 25 5M13 15C9 15 7 13 5 11M29 16C33 15 35 13 37 10"
                            stroke="url(#coralGrad)"
                            strokeWidth="4.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <defs>
                            <linearGradient id="coralGrad" x1="21" y1="5" x2="21" y2="42" gradientUnits="userSpaceOnUse">
                              <stop stopColor="#FB7185" />
                              <stop offset="0.6" stopColor="#F43F5E" />
                              <stop offset="1" stopColor="#9F1239" />
                            </linearGradient>
                          </defs>
                        </svg>

                        {/* Tufo de algas altas à direita */}
                        <div className={waterLevelPct > 15 ? 'animate-seaweed-alt' : ''}>
                          <svg width="42" height="82" viewBox="0 0 42 82" fill="none">
                            <path
                              d="M12 81C8 65 17 51 11 35C7 22 14 11 16 2C20 13 14 23 18 36C23 50 14 65 17 81H12Z"
                              fill="url(#seaweedGradRight1)"
                            />
                            <path
                              d="M23 81C28 66 19 52 25 36C29 25 23 15 26 7C31 17 28 28 30 39C32 52 25 66 28 81H23Z"
                              fill="url(#seaweedGradRight2)"
                            />
                            <path
                              d="M32 81C35 70 31 59 35 48C37 41 35 34 37 29C40 36 37 43 38 51C39 61 34 71 36 81H32Z"
                              fill="#10B981"
                              fillOpacity="0.65"
                            />
                            <defs>
                              <linearGradient id="seaweedGradRight1" x1="14" y1="2" x2="14" y2="81" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#6EE7B7" stopOpacity="0.9" />
                                <stop offset="1" stopColor="#047857" stopOpacity="0.95" />
                              </linearGradient>
                              <linearGradient id="seaweedGradRight2" x1="27" y1="7" x2="27" y2="81" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#34D399" stopOpacity="0.85" />
                                <stop offset="1" stopColor="#065F46" stopOpacity="0.95" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      </div>

                      {/* Pedrinhas azuis por todo o fundo do aquário, concha e estrela-do-mar */}
                      <svg
                        viewBox="0 0 600 42"
                        preserveAspectRatio="none"
                        className="w-full h-7 sm:h-8 block"
                      >
                        {/* Leito de areia ondulado no fundo do aquário */}
                        <path
                          d="M0 24C80 15 160 28 250 20C340 12 430 27 520 19C555 16 582 18 600 22V42H0V24Z"
                          fill="url(#sandGrad)"
                        />
                        <path
                          d="M0 30C95 23 190 34 295 27C395 20 490 33 600 26V42H0V30Z"
                          fill="url(#sandGradFront)"
                        />

                        {/* Camada de trás das pedrinhas azuis cobrindo todo o fundo */}
                        {[
                          { cx: 14, cy: 33, rx: 10, ry: 4.5, fill: '#1E40AF' },
                          { cx: 34, cy: 31, rx: 11, ry: 5, fill: '#0284C7' },
                          { cx: 56, cy: 33, rx: 10, ry: 4.5, fill: '#1D4ED8' },
                          { cx: 78, cy: 31, rx: 12, ry: 5, fill: '#0EA5E9' },
                          { cx: 101, cy: 32, rx: 11, ry: 4.8, fill: '#1E3A8A' },
                          { cx: 123, cy: 28, rx: 15, ry: 6.2, fill: '#2563EB' },
                          { cx: 145, cy: 30, rx: 12, ry: 5.2, fill: '#0284C7' },
                          { cx: 168, cy: 32, rx: 11, ry: 4.8, fill: '#1D4ED8' },
                          { cx: 190, cy: 31, rx: 12, ry: 5, fill: '#0EA5E9' },
                          { cx: 213, cy: 33, rx: 10, ry: 4.5, fill: '#1E40AF' },
                          { cx: 236, cy: 31, rx: 12, ry: 5, fill: '#2563EB' },
                          { cx: 259, cy: 32, rx: 11, ry: 4.8, fill: '#0284C7' },
                          { cx: 282, cy: 31, rx: 12, ry: 5, fill: '#1D4ED8' },
                          { cx: 306, cy: 30, rx: 14, ry: 5.5, fill: '#0EA5E9' },
                          { cx: 328, cy: 32, rx: 11, ry: 4.8, fill: '#1E40AF' },
                          { cx: 351, cy: 31, rx: 12, ry: 5, fill: '#2563EB' },
                          { cx: 374, cy: 33, rx: 10, ry: 4.5, fill: '#0284C7' },
                          { cx: 397, cy: 31, rx: 12, ry: 5, fill: '#1D4ED8' },
                          { cx: 420, cy: 32, rx: 11, ry: 4.8, fill: '#1E3A8A' },
                          { cx: 444, cy: 30, rx: 13, ry: 5.4, fill: '#2563EB' },
                          { cx: 467, cy: 30, rx: 14, ry: 5.8, fill: '#0284C7' },
                          { cx: 490, cy: 32, rx: 11, ry: 4.8, fill: '#1D4ED8' },
                          { cx: 513, cy: 31, rx: 12, ry: 5, fill: '#0EA5E9' },
                          { cx: 536, cy: 32, rx: 11, ry: 4.8, fill: '#1E40AF' },
                          { cx: 559, cy: 31, rx: 12, ry: 5, fill: '#2563EB' },
                          { cx: 583, cy: 32, rx: 12, ry: 5, fill: '#0284C7' },
                        ].map((p, idx) => (
                          <ellipse key={`pb-${idx}`} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={p.fill} opacity="0.9" />
                        ))}

                        {/* Camada da frente das pedrinhas azuis com brilhos sutis */}
                        {[
                          { cx: 24, cy: 36, rx: 11, ry: 4.8, fill: '#38BDF8', hi: '#BAE6FD' },
                          { cx: 46, cy: 37, rx: 10, ry: 4.4, fill: '#2563EB', hi: '#93C5FD' },
                          { cx: 69, cy: 36, rx: 11, ry: 4.6, fill: '#0284C7', hi: '#7DD3FC' },
                          { cx: 92, cy: 37, rx: 10, ry: 4.3, fill: '#38BDF8', hi: '#E0F2FE' },
                          { cx: 114, cy: 36, rx: 11, ry: 4.7, fill: '#1D4ED8', hi: '#93C5FD' },
                          { cx: 137, cy: 36, rx: 12, ry: 4.8, fill: '#0EA5E9', hi: '#BAE6FD' },
                          { cx: 160, cy: 37, rx: 10, ry: 4.4, fill: '#2563EB', hi: '#7DD3FC' },
                          { cx: 183, cy: 36, rx: 11, ry: 4.6, fill: '#38BDF8', hi: '#E0F2FE' },
                          { cx: 205, cy: 37, rx: 10, ry: 4.4, fill: '#0284C7', hi: '#7DD3FC' },
                          { cx: 228, cy: 36, rx: 11, ry: 4.7, fill: '#1D4ED8', hi: '#93C5FD' },
                          { cx: 251, cy: 37, rx: 10, ry: 4.4, fill: '#0EA5E9', hi: '#BAE6FD' },
                          { cx: 274, cy: 36, rx: 11, ry: 4.6, fill: '#2563EB', hi: '#93C5FD' },
                          { cx: 297, cy: 37, rx: 10, ry: 4.3, fill: '#38BDF8', hi: '#E0F2FE' },
                          { cx: 320, cy: 36, rx: 11, ry: 4.7, fill: '#0284C7', hi: '#7DD3FC' },
                          { cx: 343, cy: 37, rx: 10, ry: 4.4, fill: '#1D4ED8', hi: '#93C5FD' },
                          { cx: 366, cy: 36, rx: 11, ry: 4.6, fill: '#0EA5E9', hi: '#BAE6FD' },
                          { cx: 389, cy: 37, rx: 10, ry: 4.4, fill: '#2563EB', hi: '#93C5FD' },
                          { cx: 411, cy: 36, rx: 11, ry: 4.7, fill: '#38BDF8', hi: '#E0F2FE' },
                          { cx: 435, cy: 37, rx: 10, ry: 4.4, fill: '#0284C7', hi: '#7DD3FC' },
                          { cx: 458, cy: 36, rx: 11, ry: 4.7, fill: '#1D4ED8', hi: '#93C5FD' },
                          { cx: 481, cy: 37, rx: 10, ry: 4.4, fill: '#0EA5E9', hi: '#BAE6FD' },
                          { cx: 504, cy: 36, rx: 11, ry: 4.6, fill: '#2563EB', hi: '#93C5FD' },
                          { cx: 527, cy: 37, rx: 10, ry: 4.4, fill: '#38BDF8', hi: '#E0F2FE' },
                          { cx: 550, cy: 36, rx: 11, ry: 4.7, fill: '#0284C7', hi: '#7DD3FC' },
                          { cx: 574, cy: 37, rx: 11, ry: 4.5, fill: '#1D4ED8', hi: '#93C5FD' },
                        ].map((p, idx) => (
                          <g key={`pf-${idx}`}>
                            <ellipse cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={p.fill} />
                            <ellipse cx={p.cx - 2} cy={p.cy - 1.4} rx={p.rx * 0.55} ry={p.ry * 0.4} fill={p.hi} opacity="0.45" />
                          </g>
                        ))}

                        {/* Concha com pérola à direita */}
                        <path
                          d="M424 31C424 24 434 20 439 27C441 30 438 33 431 33C426 33 424 32 424 31Z"
                          fill="#FDE68A"
                          fillOpacity="0.9"
                        />
                        <circle cx="432" cy="28" r="2.2" fill="#FFFBEB" />

                        {/* Pequena estrela-do-mar sobre as pedrinhas azuis */}
                        <path
                          d="M375 25L377.2 28.8L381.5 29.4L378.3 32.3L379.1 36.5L375 34.4L370.9 36.5L371.7 32.3L368.5 29.4L372.8 28.8Z"
                          fill="#FB923C"
                          fillOpacity="0.95"
                        />

                        <defs>
                          <linearGradient id="sandGrad" x1="300" y1="14" x2="300" y2="42" gradientUnits="userSpaceOnUse">
                            <stop stopColor={isLightMode ? '#38B2CE' : '#0D3E4F'} stopOpacity="0.95" />
                            <stop offset="1" stopColor={isLightMode ? '#0E7490' : '#051E29'} />
                          </linearGradient>
                          <linearGradient id="sandGradFront" x1="300" y1="20" x2="300" y2="42" gradientUnits="userSpaceOnUse">
                            <stop stopColor={isLightMode ? '#67D4EC' : '#135166'} stopOpacity="0.88" />
                            <stop offset="1" stopColor={isLightMode ? '#0A627A' : '#04161F'} />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>

                    {/* Peixinhos pulando / se debatendo na areia quando o aquário fica sem água (<= 20%) */}
                    {waterLevelPct !== null && waterLevelPct <= 20 && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[15]">
                        {/* Peixinho 1 (Laranja/Dourado) pulando sem água */}
                        <div className="absolute bottom-0 left-[29%] sm:left-[32%]">
                          <span
                            style={{ '--dx': '-8px' }}
                            className="animate-flop-splash absolute -top-1 left-2 w-1.5 h-1.5 rounded-full bg-[#47DDF5]/90"
                          />
                          <span
                            style={{ '--dx': '10px' }}
                            className="animate-flop-splash absolute -top-2 left-5 w-1 h-1 rounded-full bg-sky-200/90"
                          />
                          <div className="animate-fish-flop-1">
                            <svg
                              width="34"
                              height="20"
                              viewBox="0 0 34 20"
                              fill="none"
                              className="drop-shadow-[0_3px_6px_rgba(251,146,60,0.45)]"
                            >
                              <path
                                d="M7 10L1 4V16L7 10Z"
                                fill="#FB923C"
                                className="animate-fish-tail-fast"
                              />
                              <path d="M15 4C17 1 21 1 22 4.5" fill="#F97316" />
                              <ellipse cx="19" cy="10" rx="11" ry="6" fill="url(#fishDryGrad1)" />
                              <path
                                d="M16 4.5C17.5 8 17.5 12 16 15.5"
                                stroke="#FFF7ED"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeOpacity="0.65"
                              />
                              <path
                                d="M21 4.5C22.2 8 22.2 12 21 15.5"
                                stroke="#FFF7ED"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeOpacity="0.5"
                              />
                              {/* Olho arregalado + boquinha aberta sem água */}
                              <circle cx="25.5" cy="8.2" r="2" fill="#FFFFFF" />
                              <circle cx="25.8" cy="8.2" r="1.1" fill="#0F172A" />
                              <circle cx="29.1" cy="10.8" r="1.4" fill="#7C2D12" />
                              {christmasMode && (
                                <g transform="translate(13, -1)">
                                  <path d="M2 5C4 0.5 9 -0.5 12 2.5C10 4 9.5 5 9.5 5.5Z" fill="#DC2626" />
                                  <rect x="1.5" y="4.5" width="9" height="2" rx="1" fill="#F8FAFC" />
                                  <circle cx="12.2" cy="2.6" r="1.3" fill="#F8FAFC" />
                                </g>
                              )}
                              <defs>
                                <linearGradient id="fishDryGrad1" x1="8" y1="4" x2="30" y2="16" gradientUnits="userSpaceOnUse">
                                  <stop stopColor="#FDBA74" />
                                  <stop offset="0.5" stopColor="#FB923C" />
                                  <stop offset="1" stopColor="#EA580C" />
                                </linearGradient>
                              </defs>
                            </svg>
                          </div>
                        </div>

                        {/* Peixinho 2 (Azul Neon / Ciano) pulando sem água */}
                        <div className="absolute bottom-0 left-[54%] sm:left-[56%]">
                          <span
                            style={{ '--dx': '9px' }}
                            className="animate-flop-splash-alt absolute -top-1 left-3 w-1.5 h-1.5 rounded-full bg-[#47DDF5]/90"
                          />
                          <span
                            style={{ '--dx': '-7px' }}
                            className="animate-flop-splash-alt absolute -top-2 left-1 w-1 h-1 rounded-full bg-sky-200/90"
                          />
                          <div className="animate-fish-flop-2">
                            <svg
                              width="30"
                              height="18"
                              viewBox="0 0 34 20"
                              fill="none"
                              className="drop-shadow-[0_3px_6px_rgba(56,189,248,0.5)]"
                            >
                              <path
                                d="M7 10L1 4.5V15.5L7 10Z"
                                fill="#38BDF8"
                                className="animate-fish-tail-fast"
                              />
                              <path d="M15 4.5C17 1.5 20.5 1.5 22 4.8" fill="#0284C7" />
                              <ellipse cx="19" cy="10" rx="10.5" ry="5.5" fill="url(#fishDryGrad2)" />
                              <path
                                d="M11 9.5H25"
                                stroke="#E0F2FE"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeOpacity="0.8"
                              />
                              {/* Olho arregalado + boquinha aberta sem água */}
                              <circle cx="25.5" cy="8.2" r="1.9" fill="#FFFFFF" />
                              <circle cx="25.8" cy="8.2" r="1" fill="#0F172A" />
                              <circle cx="28.8" cy="10.8" r="1.3" fill="#082F49" />
                              {christmasMode && (
                                <g transform="translate(13, -0.5)">
                                  <path d="M2 5C4 0.5 9 -0.5 12 2.5C10 4 9.5 5 9.5 5.5Z" fill="#DC2626" />
                                  <rect x="1.5" y="4.5" width="9" height="2" rx="1" fill="#F8FAFC" />
                                  <circle cx="12.2" cy="2.6" r="1.3" fill="#F8FAFC" />
                                </g>
                              )}
                              <defs>
                                <linearGradient id="fishDryGrad2" x1="8" y1="4" x2="30" y2="16" gradientUnits="userSpaceOnUse">
                                  <stop stopColor="#67E8F9" />
                                  <stop offset="0.55" stopColor="#38BDF8" />
                                  <stop offset="1" stopColor="#0284C7" />
                                </linearGradient>
                              </defs>
                            </svg>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Árvore de Natal permanente e clicável no canto inferior direito do aquário (sempre visível mesmo a 0%) */}
                    <button
                      type="button"
                      onClick={() => setChristmasMode((prev) => !prev)}
                      title={christmasMode ? 'Desativar Clima Natalino' : 'Ativar Clima Natalino'}
                      aria-label={christmasMode ? 'Desativar Modo Natalino' : 'Ativar Modo Natalino'}
                      className={`group absolute bottom-2 sm:bottom-2.5 right-9 sm:right-11 z-30 pointer-events-auto cursor-pointer scale-90 sm:scale-100 origin-bottom-right transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none ${
                        christmasMode
                          ? 'opacity-100'
                          : isLightMode
                          ? 'opacity-95 hover:opacity-100'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      <span
                        className={`pointer-events-none absolute -top-6 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-md ${
                          isLightMode
                            ? 'bg-white border border-[#11C3E3] text-[#000000]'
                            : 'bg-[#000000]/90 border border-white/15 text-white'
                        }`}
                      >
                        {christmasMode ? 'Natal ON 🎄' : 'Clima Natal'}
                      </span>
                      <svg
                        width="34"
                        height="50"
                        viewBox="0 0 36 54"
                        fill="none"
                        className={
                          christmasMode
                            ? 'drop-shadow-[0_2px_10px_rgba(251,191,36,0.55)]'
                            : isLightMode
                            ? 'drop-shadow-[0_2px_6px_rgba(255,255,255,0.85)]'
                            : 'drop-shadow-[0_2px_6px_rgba(6,78,59,0.5)]'
                        }
                      >
                        <rect x="15.5" y="45" width="5" height="7" rx="1" fill="#78350F" />
                        <path d="M18 10L6 27H30L18 10Z" fill={christmasMode || isLightMode ? '#10B981' : '#065F46'} />
                        <path d="M18 19L4 36H32L18 19Z" fill={christmasMode || isLightMode ? '#059669' : '#064E3B'} />
                        <path d="M18 28L2 46H34L18 28Z" fill={christmasMode || isLightMode ? '#047857' : '#022C22'} />
                        {/* Estrela no topo */}
                        <path
                          d="M18 2L19.6 6.2L24 6.5L20.6 9.3L21.7 13.5L18 11.2L14.3 13.5L15.4 9.3L12 6.5L16.4 6.2Z"
                          fill={christmasMode ? '#FBBF24' : isLightMode ? '#F59E0B' : '#94A3B8'}
                          fillOpacity={christmasMode || isLightMode ? 1 : 0.75}
                        />
                        {/* Bolinhas decorativas */}
                        <circle cx="14" cy="24" r="1.8" fill={christmasMode ? '#EF4444' : '#34D399'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.65} />
                        <circle cx="22" cy="25" r="1.8" fill={christmasMode ? '#FBBF24' : '#FFFFFF'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.6} />
                        <circle cx="11" cy="34" r="1.9" fill={christmasMode ? '#38BDF8' : '#FB7185'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.65} />
                        <circle cx="19" cy="33" r="1.9" fill={christmasMode ? '#EF4444' : '#FBBF24'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.65} />
                        <circle cx="25" cy="35" r="1.8" fill={christmasMode ? '#FBBF24' : '#34D399'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.6} />
                        <circle cx="13" cy="43" r="2" fill={christmasMode ? '#FBBF24' : '#FFFFFF'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.65} />
                        <circle cx="23" cy="42" r="2" fill={christmasMode ? '#FB7185' : '#FBBF24'} fillOpacity={christmasMode || isLightMode ? 0.95 : 0.65} />
                      </svg>
                    </button>

                    {/* Bombinha submersa clicável no canto inferior esquerdo (sempre visível mesmo a 0%) */}
                    <div className="absolute bottom-2.5 left-3.5 z-30 pointer-events-none flex items-end">
                      {/* Ventosas de fixação no vidro esquerdo */}
                      <div className="flex flex-col gap-1.5 mr-0.5 mb-1">
                        <span className="w-1 h-2 rounded-l-full bg-slate-300/70" />
                        <span className="w-1 h-2 rounded-l-full bg-slate-300/70" />
                      </div>

                      {/* Corpo da bombinha submersa como botão */}
                      <button
                        type="button"
                        onClick={handleTogglePump}
                        aria-label={pumpRelayOn ? 'Desligar Bomba' : 'Ligar Bomba'}
                        className={`pointer-events-auto cursor-pointer relative flex items-center transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none ${pumpRelayOn ? 'animate-pump-hum' : ''}`}
                      >
                        {/* Conector superior onde encaixa a mangueirinha de ar */}
                        <div
                          className={`absolute -top-2 left-2.5 w-2 h-2.5 rounded-t-sm border transition-all duration-300 ${
                            pumpRelayOn
                              ? 'bg-sky-300 border-white/60 shadow-[0_0_6px_rgba(125,211,252,0.8)]'
                              : 'bg-slate-600 border-white/25'
                          }`}
                        />

                        <div
                          className={`w-9 h-7 rounded-lg bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950 border flex flex-col items-center justify-between p-1 transition-all duration-300 ${
                            pumpRelayOn
                              ? 'border-sky-300/50 shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                              : 'border-slate-500/40 opacity-85'
                          }`}
                        >
                          {/* Grades de sucção */}
                          <div className="w-full flex justify-between items-center px-0.5">
                            <div className="space-y-0.5">
                              <span className={`block w-3 h-[1.5px] rounded-full ${pumpRelayOn ? 'bg-sky-300/60' : 'bg-slate-400/40'}`} />
                              <span className={`block w-3 h-[1.5px] rounded-full ${pumpRelayOn ? 'bg-sky-300/60' : 'bg-slate-400/40'}`} />
                              <span className={`block w-3 h-[1.5px] rounded-full ${pumpRelayOn ? 'bg-sky-300/60' : 'bg-slate-400/40'}`} />
                            </div>
                            {/* LED indicador de status da bomba */}
                            <span
                              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                                pumpRelayOn
                                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse'
                                  : 'bg-slate-500/70'
                              }`}
                            />
                          </div>
                          <span className="keep-white text-[6px] font-mono-code tracking-tighter text-sky-200/80 uppercase leading-none">
                            O₂
                          </span>
                        </div>

                        {/* Bico difusor lateral de onde saem as bolhas */}
                        <div
                          className={`relative -top-1.5 -ml-0.5 w-3.5 h-2.5 rounded-r-md border transition-all duration-300 ${
                            pumpRelayOn
                              ? 'bg-gradient-to-r from-sky-400 to-cyan-200 border-white/70 shadow-[0_0_14px_rgba(125,211,252,0.9)]'
                              : 'bg-gradient-to-r from-slate-600 to-slate-500 border-white/25'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Indicador Central */}
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none drop-shadow-md">
                      <span
                        className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                          isLightMode
                            ? 'text-[#000000] drop-shadow-[0_1px_10px_rgba(255,255,255,0.95)]'
                            : 'text-white'
                        }`}
                      >
                        {waterLevelPct !== null ? `${waterLevelPct}%` : '--'}
                      </span>
                      {waterVolumeLiters !== null && (
                        <span
                          className={`text-[11px] sm:text-xs font-semibold backdrop-blur-md px-3 py-0.5 rounded-full mt-1 border ${
                            isLightMode
                              ? 'bg-white/85 text-[#000000] border-[#11C3E3]/50 shadow-sm'
                              : 'text-sky-100 bg-[#031117]/65 border-white/15'
                          }`}
                        >
                          Volume: {waterVolumeLiters} L
                        </span>
                      )}
                    </div>
                  </div>

                    {/* Tubo Vertical Indicando a Quantidade Disponível de Comida */}
                    <div
                      className={`w-[78px] sm:w-[94px] shrink-0 h-40 sm:h-44 lg:h-[clamp(132px,23vh,220px)] rounded-2xl border p-2 flex flex-col items-center justify-between transition-colors duration-300 ${
                        isLightMode
                          ? 'bg-gradient-to-b from-[#F4F8FA] to-[#E0F7FC] border-[#11C3E3]/50 shadow-inner'
                          : 'dark-island bg-gradient-to-b from-[#03121A] to-[#062433] border-sky-400/25 shadow-inner'
                      }`}
                      title={`Comida disponível: ${feederGramsLeft}g (${feederCompartmentsLeft}/${TOTAL_FEEDER_COMPARTMENTS} compartimentos)`}
                    >
                      <div className="text-center leading-tight">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-sky-200/70 block">
                          Comida
                        </span>
                        <span
                          className={`font-mono-code text-xs sm:text-sm font-extrabold block ${
                            feederCompartmentsLeft <= 0
                              ? 'text-rose-400'
                              : feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                              ? 'text-rose-300'
                              : feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                              ? 'text-amber-300'
                              : isLightMode
                              ? 'text-amber-700'
                              : 'text-amber-200'
                          }`}
                        >
                          {feederGramsLeft}g
                        </span>
                      </div>

                      {/* Corpo cilíndrico translúcido do tubo */}
                      <div className="flex-1 w-full flex flex-col items-center justify-center my-1 min-h-0">
                        {/* Tampa superior */}
                        <div
                          className={`w-10 sm:w-11 h-1.5 rounded-t-md border shrink-0 ${
                            isLightMode
                              ? 'bg-[#0A93B2]/30 border-[#0A93B2]/45'
                              : 'bg-slate-400/35 border-white/20'
                          }`}
                        />

                        {/* Vidro do tubo com 12 marcações de dose */}
                        <div
                          className={`relative flex-1 w-9 sm:w-10 rounded-b-xl border overflow-hidden ${
                            isLightMode
                              ? 'bg-white/90 border-[#0A93B2]/40 shadow-[inset_0_2px_8px_rgba(10,147,178,0.14)]'
                              : 'bg-[#020C12]/90 border-sky-300/25 shadow-[inset_0_0_12px_rgba(0,0,0,0.85)]'
                          }`}
                        >
                          {/* Reflexo vertical de vidro */}
                          <div
                            className={`pointer-events-none absolute inset-y-1 left-1 w-1 rounded-full z-20 ${
                              isLightMode ? 'bg-[#11C3E3]/25' : 'bg-white/15'
                            }`}
                          />

                          {/* 11 linhas internas dividindo os 12 compartimentos (3g cada) */}
                          <div className="pointer-events-none absolute inset-0 flex flex-col justify-evenly z-10">
                            {Array.from({ length: TOTAL_FEEDER_COMPARTMENTS - 1 }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`w-full border-t ${
                                  isLightMode ? 'border-[#0A93B2]/20' : 'border-white/[0.08]'
                                }`}
                              />
                            ))}
                          </div>

                          {/* Nível vertical da comida */}
                          <div
                            className={`absolute bottom-0 inset-x-0 transition-all duration-700 ease-out ${
                              feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                                ? 'bg-gradient-to-t from-rose-700 via-rose-500 to-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                                : feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                                ? 'bg-gradient-to-t from-amber-700 via-amber-500 to-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                                : 'bg-gradient-to-t from-amber-600 via-amber-500 to-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.4)]'
                            }`}
                            style={{ height: `${feederPct}%` }}
                          >
                            {feederPct > 0 && (
                              <>
                                <div
                                  className="absolute inset-0 opacity-35"
                                  style={{
                                    backgroundImage:
                                      'radial-gradient(rgba(120,53,15,0.65) 1px, transparent 1px)',
                                    backgroundSize: '5px 5px',
                                  }}
                                />
                                <div className="h-1 w-full bg-amber-100/75" />
                              </>
                            )}
                          </div>

                          {/* Indicação de vazio quando 0% */}
                          {feederCompartmentsLeft <= 0 && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
                              <span className="text-[8px] font-mono-code font-bold text-rose-300/90 leading-none">
                                0%
                              </span>
                              <span className="text-[7px] font-bold uppercase text-rose-400/90 mt-0.5">
                                Vazio
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Bocal / Indicador de Barreira na base do tubo */}
                        <div
                          className={`w-10 sm:w-11 h-1.5 rounded-b-md mt-0.5 shrink-0 transition-all duration-300 ${
                            feedNowCommand
                              ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)] animate-pulse'
                              : feederOnBarrier
                              ? 'bg-emerald-400/85 shadow-[0_0_6px_rgba(52,211,153,0.6)]'
                              : 'bg-sky-400/35'
                          }`}
                          title={
                            feederOnBarrier
                              ? 'Alimentador pronto'
                              : 'Em operação'
                          }
                        />
                      </div>

                      {/* Rodapé do tubo */}
                      {feederCompartmentsLeft <= 0 ? (
                        <div className="w-full text-center">
                          <span className="block text-[8px] font-extrabold text-rose-400 leading-none uppercase">
                            Acabou!
                          </span>
                        </div>
                      ) : (
                        <div className="text-center leading-tight">
                          <span className="text-[10px] font-mono-code font-bold text-sky-200/90 block">
                            {feederCompartmentsLeft}/{TOTAL_FEEDER_COMPARTMENTS}
                          </span>
                          <span
                            className={`text-[8px] block font-semibold ${
                              feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                                ? 'text-rose-300'
                                : feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                                ? 'text-amber-300'
                                : 'text-sky-300/65'
                            }`}
                          >
                            {feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                              ? 'Acabando!'
                              : `${feederPct}%`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Métricas do Aquário + Avisos de Comida + Botão de Abastecer */}
                <div className="space-y-3 shrink-0">
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
                    <div className="metric-glass-pill rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 text-center">
                      <span className="text-[10px] sm:text-[11px] font-medium text-sky-200/70 block">Nível Atual</span>
                      <span className="text-xs sm:text-sm font-extrabold text-sky-300 font-mono-code mt-0.5 block">
                        {waterLevelPct !== null ? `${waterLevelPct}%` : '--'}
                      </span>
                    </div>
                    <div className="metric-glass-pill rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 text-center">
                      <span className="text-[10px] sm:text-[11px] font-medium text-sky-200/70 block">Volume Atual</span>
                      <span className="text-xs sm:text-sm font-extrabold text-white font-mono-code mt-0.5 block">
                        {waterVolumeLiters !== null ? `${waterVolumeLiters} / ${maxVolumeLiters} L` : `-- / ${maxVolumeLiters} L`}
                      </span>
                    </div>
                    <div className="metric-glass-pill rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 text-center">
                      <span className="text-[10px] sm:text-[11px] font-medium text-sky-200/70 block">Comida Disp.</span>
                      <span
                        className={`text-xs sm:text-sm font-extrabold font-mono-code mt-0.5 block ${
                          feederCompartmentsLeft <= 0
                            ? 'text-rose-400'
                            : feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS
                            ? 'text-amber-300'
                            : 'text-amber-200'
                        }`}
                      >
                        {feederCompartmentsLeft <= 0
                          ? '0g'
                          : `${feederGramsLeft}g / ${MAX_FEEDER_GRAMS}g`}
                      </span>
                    </div>
                  </div>

                  {/* Aviso claro dentro do card quando a comida está acabando ou acabou (oculto em desktop pois o banner superior já exibe) */}
                  {feederCompartmentsLeft <= FEEDER_LOW_ALERT_COMPS && (
                    <div
                      className={`lg:hidden rounded-2xl px-3.5 py-2 border text-xs flex items-start gap-2.5 ${
                        feederCompartmentsLeft <= 0
                          ? 'bg-rose-500/15 border-rose-500/45 text-rose-100'
                          : feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                          ? 'bg-rose-500/10 border-rose-400/35 text-rose-100'
                          : 'bg-amber-500/15 border-amber-400/35 text-amber-100'
                      }`}
                    >
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          feederCompartmentsLeft <= FEEDER_CRITICAL_ALERT_COMPS
                            ? 'text-rose-400 animate-pulse'
                            : 'text-amber-300'
                        }`}
                      />
                      <span className="leading-snug">
                        {feederCompartmentsLeft <= 0 ? (
                          <>
                            <strong className="text-white">Acabou a comida!</strong> Não dá para alimentar — requer abastecimento.
                          </>
                        ) : (
                          <>
                            <strong className="text-white">Aviso: A comida está acabando!</strong> Restam apenas{' '}
                            <strong className="font-mono-code">{feederGramsLeft}g</strong> ({feederCompartmentsLeft}/12 compartimentos). Abasteça o reservatório em breve.
                          </>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Botão para confirmar o abastecimento de comida (enche o tubo e prepara o motor na barreira) */}
                  <button
                    type="button"
                    onClick={handleConfirmFeederRefill}
                    disabled={feedNowCommand}
                    className={`w-full py-2.5 lg:py-2 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-50 ${
                      feederCompartmentsLeft < TOTAL_FEEDER_COMPARTMENTS
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 font-bold'
                    }`}
                    title="Clique após abastecer os 12 compartimentos (36g) para encher o alimentador e preparar o motor de passo"
                  >
                    {feederCompartmentsLeft < TOTAL_FEEDER_COMPARTMENTS ? (
                      <>
                        <RotateCcw className="w-4 h-4 shrink-0" />
                        <span>Abastecer Alimentador (36g)</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Alimentador Cheio (36g) • Reconfirmar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* COLUNA DIREITA (6 cols): DISPLAY LCD + TEMPERATURA */}
              <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-2.5 sm:gap-3">
                {/* CARD: DISPLAY LCD */}
                <div className="clean-card rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 shrink-0 animate-fade-up delay-75">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                        <Monitor className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">Display LCD</h3>
                        <p className="text-[11px] text-sky-200/65 truncate">
                          {activeCfg.lcdCarousel ? `Tela ${carouselTick + 1}/3 • Carrossel (3s)` : 'Tela fixa personalizada'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setDraftConfig(config);
                        setWizardStep(5);
                        setActiveTab('setup');
                      }}
                      className="text-xs text-sky-300 hover:text-white flex items-center gap-1 shrink-0 transition-transform hover:translate-x-0.5"
                    >
                      Personalizar <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Moldura do Display LCD */}
                  <div
                    className={`rounded-2xl border p-1.5 sm:p-2 shadow-inner transition-colors duration-300 ${
                      isLightMode
                        ? 'bg-[#EAECEF] border-[#D8E4E9]'
                        : 'dark-island bg-[#031016] border-white/10'
                    }`}
                  >
                    <div
                      className={`rounded-xl border px-3 sm:px-4 py-1.5 sm:py-2 overflow-x-auto transition-colors duration-300 ${
                        isLightMode
                          ? 'bg-gradient-to-b from-[#DDF7FD] to-[#B8ECF9] border-[#0A93B2]/55 shadow-[inset_0_2px_14px_rgba(10,147,178,0.18)]'
                          : 'bg-gradient-to-b from-[#0C352A] to-[#07241C] border-emerald-400/35 shadow-[inset_0_0_28px_rgba(16,185,129,0.2)]'
                      }`}
                    >
                      <div
                        className={`font-mono-code text-[13px] min-[390px]:text-sm sm:text-base xl:text-lg font-bold tracking-[0.07em] sm:tracking-[0.14em] whitespace-pre transition-all duration-300 ${
                          isLightMode
                            ? 'text-[#042F3D] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]'
                            : 'text-emerald-200 drop-shadow-[0_0_8px_rgba(110,231,183,0.5)]'
                        }`}
                      >
                        {lcdLine0}
                      </div>
                      <div
                        className={`font-mono-code text-[13px] min-[390px]:text-sm sm:text-base xl:text-lg font-bold tracking-[0.07em] sm:tracking-[0.14em] whitespace-pre mt-0.5 transition-all duration-300 ${
                          isLightMode
                            ? 'text-[#042F3D] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]'
                            : 'text-emerald-200 drop-shadow-[0_0_8px_rgba(110,231,183,0.5)]'
                        }`}
                      >
                        {lcdLine1}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CARD: TEMPERATURA */}
                <div className="clean-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 animate-fade-up delay-150">
                  <div className="flex flex-wrap items-start justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                        <Thermometer className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                          Temperatura da Água
                        </h3>
                        <p className="text-[11px] text-sky-200/65">
                          Monitoramento térmico em tempo real
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 transition-all ${tempStatus.bg} ${tempStatus.color}`}
                    >
                      {tempStatus.label}
                    </span>
                  </div>

                  {/* Mostrador Principal de Temperatura + Barra Térmica Animada */}
                  <div className="bg-[#031117]/55 border border-white/[0.08] rounded-2xl p-3 sm:p-3.5 flex-1 flex flex-col justify-center gap-2.5">
                    <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs text-sky-200/65 block">
                          Temperatura Atual
                        </span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5 block font-mono-code">
                          {temperatureC !== null ? `${Number(temperatureC).toFixed(1)} °C` : '--'}
                        </span>
                      </div>
                      <div className="min-[380px]:text-right text-xs text-sky-200/70 space-y-1">
                        <div>
                          Faixa Ideal:{' '}
                          <strong className="text-emerald-300 font-mono-code">
                            {config.tempMinC}°C – {config.tempMaxC}°C
                          </strong>
                        </div>
                        <div>
                          Fahrenheit:{' '}
                          <strong className="text-white font-mono-code">
                            {temperatureC !== null
                              ? `${((Number(temperatureC) * 9) / 5 + 32).toFixed(1)} °F`
                              : '--'}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Barra visual da faixa térmica */}
                    <div className="space-y-1">
                      <div className="h-2 w-full rounded-full bg-[#07222F] overflow-hidden p-0.5 border border-white/10 shadow-inner">
                        <div
                          className="thermal-bar-shimmer h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-rose-400 shadow-[0_0_10px_rgba(16,185,129,0.45)] transition-all duration-700"
                          style={{
                            width: `${
                              temperatureC !== null
                                ? Math.max(8, Math.min(100, ((Number(temperatureC) - 15) / 20) * 100))
                                : 55
                            }%`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono-code text-sky-200/55">
                        <span>15°C</span>
                        <span>Ideal: {config.tempMinC}°C–{config.tempMaxC}°C</span>
                        <span>35°C</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            ABA DE CONFIGURAÇÕES (LIMPA E ORGANIZADA)
           =================================================================== */}
        {activeTab === 'setup' && (
          <div className="clean-card rounded-2xl sm:rounded-3xl overflow-hidden animate-fade-up">
            {/* Cabeçalho Limpo + Abas Horizontais */}
            <div className="bg-[#051923]/75 border-b border-white/[0.06] px-4 py-4 sm:px-6 sm:py-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <div className="keep-white w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B96B2] to-sky-500 border border-sky-300/30 flex items-center justify-center text-white shadow-md shadow-sky-500/20 shrink-0">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      Configurações do Aquário
                    </h2>
                    <p className="text-[11px] sm:text-xs text-sky-200/70">
                      Capacidade útil calculada: <strong className="text-emerald-300 font-mono-code">{maxVolumeLiters} L</strong> ({TANK_LENGTH_CM}×{TANK_WIDTH_CM}×{TANK_HEIGHT_CM} cm)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-[#0B96B2]/35 text-xs font-semibold text-sky-200 hover:text-white border border-white/[0.08] hover:border-sky-400/40 transition-all duration-300 active:scale-[0.98]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>Voltar ao Painel</span>
                  </button>
                  <button
                    onClick={handleResetFactoryDefaults}
                    className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/[0.03] hover:bg-rose-500/15 text-xs font-medium text-sky-200/80 hover:text-rose-200 border border-white/[0.08] hover:border-rose-400/40 transition-all duration-300 active:scale-[0.98]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Restaurar Padrão</span>
                  </button>
                  <button
                    onClick={handleSaveWizardConfig}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>Salvar Configurações</span>
                  </button>
                </div>
              </div>

              {/* Sub-abas limpas de Configuração (8 seções separadas) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#031016]/80 border border-white/[0.06]">
                {wizardSteps.map((item) => {
                  const Icon = item.icon;
                  const active = wizardStep === item.step;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setWizardStep(item.step)}
                      className={`p-2 sm:p-2.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all duration-300 ${
                        active
                          ? 'bg-gradient-to-r from-[#0B96B2] to-sky-600 text-white shadow-md shadow-sky-500/20 scale-[1.01]'
                          : 'text-sky-200/70 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {wifiPortalCommandSent && (
              <div className="mx-4 sm:mx-8 mt-4 sm:mt-5 p-3.5 sm:p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-start gap-3 text-emerald-200 animate-fade-up">
                <Radio className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-emerald-300 flex items-center gap-2 flex-wrap">
                    <span>Comando de Configuração do ESP32 Ativado!</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono-code font-bold">10.0.0.1</span>
                  </div>
                  <p className="text-emerald-200/80 leading-relaxed">
                    O ESP32 abriu o ponto de acesso Wi-Fi <strong className="text-white font-mono-code">NETUNO-SETUP</strong>. Se deseja alterar o Wi-Fi em que o ESP32 se conecta, conecte seu aparelho à rede <strong className="text-white font-mono-code">NETUNO-SETUP</strong> e acesse <strong className="text-white font-mono-code">http://10.0.0.1</strong>. As medidas e parâmetros também podem ser ajustados nas abas abaixo.
                  </p>
                </div>
              </div>
            )}

            {saveSuccess && (
              <div className="bg-emerald-500/15 border-b border-emerald-400/30 px-4 sm:px-6 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-200 animate-scale-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Configurações salvas com sucesso!</span>
              </div>
            )}

            <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              {/* ABA 1: CREDENCIAIS DE ACESSO E ABRIR PAINEL DE CONFIGURAÇÃO NO ESP32 */}
              {wizardStep === 1 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      Credenciais de Acesso e Abrir Painel de Configuração no ESP32
                    </h3>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Usuário do ESP32
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={activeDeviceUsername}
                          className="w-full bg-[#07212D]/80 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm font-mono-code text-emerald-300 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Senha de Acesso no Site
                        </label>
                        <div className="relative">
                          <input
                            type={showWifiPassword ? 'text' : 'password'}
                            maxLength={32}
                            value={draftConfig.devicePassword || ''}
                            onChange={(e) =>
                              setDraftConfig({ ...draftConfig, devicePassword: e.target.value })
                            }
                            placeholder="Nova senha (deixe em branco para manter a atual)"
                            className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl pl-3.5 pr-10 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowWifiPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-300/70 hover:text-white transition-colors"
                          >
                            {showWifiPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="pt-3 space-y-2 border-t border-white/[0.06]">
                        <button
                          type="button"
                          onClick={handleSendEspPortalCommand}
                          className={`w-full py-2.5 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] ${
                            wifiPortalCommandSent
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-md shadow-emerald-500/20'
                              : 'bg-white/[0.05] hover:bg-[#0B96B2]/50 border-white/[0.1] hover:border-sky-400/50 text-sky-100 hover:text-white'
                          }`}
                        >
                          <Wifi className={`w-4 h-4 shrink-0 ${wifiPortalCommandSent ? 'text-emerald-300 animate-pulse' : 'text-sky-400'}`} />
                          <span>
                            {wifiPortalCommandSent
                              ? 'Sinal Enviado ao ESP32!'
                              : 'Abrir Painel de Configuração no ESP32'}
                          </span>
                        </button>
                        <p className="text-[11px] text-sky-200/70">
                          Ao acionar, o ESP32 abrirá a rede Wi-Fi <span className="font-mono-code text-sky-300">NETUNO-SETUP</span> (<span className="font-mono-code text-emerald-300">10.0.0.1</span>) para reconfigurar o acesso e Wi-Fi.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 2: MEDIDAS DO AQUÁRIO */}
              {wizardStep === 2 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-sky-400 shrink-0" />
                        Medidas do Aquário
                      </h3>
                      <span className="text-xs font-mono-code font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 rounded-lg">
                        Volume Útil: {maxVolumeLiters} L
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Nome do Aquário
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={draftConfig.aquariumName}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, aquariumName: e.target.value })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Comprimento (cm)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={300}
                          value={draftConfig.lengthCm}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, lengthCm: Number(e.target.value) })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Largura (cm)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={200}
                          value={draftConfig.widthCm}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, widthCm: Number(e.target.value) })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Altura Total (cm)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={150}
                          value={draftConfig.heightCm}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, heightCm: Number(e.target.value) })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Margem Sensor (cm)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={15}
                          value={draftConfig.sensorOffsetCm}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              sensorOffsetCm: Math.max(2, Number(e.target.value)),
                            })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Pedrinhas no Fundo (cm)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={15}
                          value={draftConfig.gravelHeightCm ?? 2}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              gravelHeightCm: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 3: NÍVEL DE ÁGUA */}
              {wizardStep === 3 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <Waves className="w-4 h-4 text-sky-400 shrink-0" />
                      Nível de Água
                    </h3>

                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-semibold text-rose-300">Nível Crítico (Repor Água)</span>
                          <span className="font-mono-code font-bold text-rose-400">
                            {draftConfig.criticalLevelPct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={15}
                          max={50}
                          value={draftConfig.criticalLevelPct}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              criticalLevelPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-rose-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-semibold text-amber-300">Nível de Atenção (Baixo)</span>
                          <span className="font-mono-code font-bold text-amber-300">
                            {draftConfig.warningLevelPct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={50}
                          max={85}
                          value={draftConfig.warningLevelPct}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              warningLevelPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-semibold text-sky-300">Alerta Muito Cheio</span>
                          <span className="font-mono-code font-bold text-sky-300">
                            {draftConfig.maxAlertLevelPct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={85}
                          max={99}
                          value={draftConfig.maxAlertLevelPct}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              maxAlertLevelPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-sky-400 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 4: FAIXA DE TEMPERATURA */}
              {wizardStep === 4 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-emerald-400 shrink-0" />
                      Faixa de Temperatura
                    </h3>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Tropical', sub: '24–28°C', min: 24, max: 28 },
                        { label: 'Comunitário', sub: '22–29°C', min: 22, max: 29 },
                        { label: 'Água Fria', sub: '18–23°C', min: 18, max: 23 },
                      ].map((preset) => {
                        const selected =
                          Number(draftConfig.tempMinC) === preset.min &&
                          Number(draftConfig.tempMaxC) === preset.max;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setDraftConfig({
                                ...draftConfig,
                                tempMinC: preset.min,
                                tempMaxC: preset.max,
                              })
                            }
                            className={`p-2.5 rounded-xl border text-center transition-all duration-300 ${
                              selected
                                ? 'bg-gradient-to-br from-[#0B96B2] to-sky-600 border-sky-300/60 text-white shadow-md shadow-sky-500/20'
                                : 'bg-[#07212D] border-white/[0.08] text-sky-200 hover:bg-white/[0.05]'
                            }`}
                          >
                            <div className="text-xs font-bold">{preset.label}</div>
                            <div className="text-[11px] text-emerald-300 font-mono-code">
                              {preset.sub}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-semibold text-sky-300 mb-1">
                          Mínima (°C)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={10}
                          max={32}
                          value={draftConfig.tempMinC}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, tempMinC: Number(e.target.value) })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-bold font-mono-code text-white focus:outline-none focus:border-sky-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-rose-300 mb-1">
                          Máxima (°C)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={15}
                          max={35}
                          value={draftConfig.tempMaxC}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, tempMaxC: Number(e.target.value) })
                          }
                          className="w-full bg-[#07212D] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-bold font-mono-code text-white focus:outline-none focus:border-sky-400"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 5: DISPLAY LCD */}
              {wizardStep === 5 && (
                <div className="max-w-2xl mx-auto space-y-5 animate-fade-up">
                  <div
                    className={`rounded-2xl border p-3 sm:p-4 shadow-inner transition-colors duration-300 ${
                      isLightMode
                        ? 'bg-[#EAECEF] border-[#D8E4E9]'
                        : 'dark-island bg-[#031016] border-white/[0.08]'
                    }`}
                  >
                    <div className="text-[11px] text-sky-300/80 mb-2 flex justify-between gap-2">
                      <span>Prévia do Display LCD (16x2 • Site e ESP32)</span>
                      {draftConfig.lcdCarousel ? (
                        <span className="text-emerald-300 font-semibold">
                          Tela {carouselTick + 1}/3 • Carrossel (3s)
                        </span>
                      ) : (
                        <span className="text-sky-300 font-semibold">Tela Fixa Personalizada</span>
                      )}
                    </div>
                    <div
                      className={`rounded-xl border-2 px-3 sm:px-5 py-3 sm:py-3.5 overflow-x-auto transition-colors duration-300 ${
                        isLightMode
                          ? 'bg-gradient-to-b from-[#DDF7FD] to-[#B8ECF9] border-[#0A93B2]/55 shadow-[inset_0_2px_14px_rgba(10,147,178,0.18)]'
                          : 'bg-gradient-to-b from-[#0E3B2E] to-[#092920] border-emerald-400/40 shadow-[0_0_25px_rgba(16,185,129,0.15)]'
                      }`}
                    >
                      <div
                        className={`font-mono-code text-[13px] min-[390px]:text-base sm:text-xl xl:text-2xl font-bold tracking-[0.07em] sm:tracking-[0.15em] whitespace-pre ${
                          isLightMode
                            ? 'text-[#042F3D] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]'
                            : 'text-emerald-200'
                        }`}
                      >
                        {lcdLine0}
                      </div>
                      <div
                        className={`font-mono-code text-[13px] min-[390px]:text-base sm:text-xl xl:text-2xl font-bold tracking-[0.07em] sm:tracking-[0.15em] whitespace-pre mt-1 ${
                          isLightMode
                            ? 'text-[#042F3D] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]'
                            : 'text-emerald-200'
                        }`}
                      >
                        {lcdLine1}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                        Linha 1 (Tela Principal)
                      </label>
                      <select
                        value={draftConfig.lcdLine1Mode}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, lcdLine1Mode: e.target.value })
                        }
                        className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                      >
                        <option value="water_pct">Nível da Água (%)</option>
                        <option value="volume_liters">Volume Atual (Litros)</option>
                        <option value="rtc_datetime">Data e Hora (RTC)</option>
                        <option value="rtc_time">Horário Atual (RTC)</option>
                        <option value="feeder_stock">Estoque de Ração (g / 12)</option>
                        <option value="pump_status">Status da Bomba</option>
                        <option value="custom_title">Texto Personalizado</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                        Linha 2 (Tela Principal)
                      </label>
                      <select
                        value={draftConfig.lcdLine2Mode}
                        onChange={(e) =>
                          setDraftConfig({ ...draftConfig, lcdLine2Mode: e.target.value })
                        }
                        className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                      >
                        <option value="temp_c">Temperatura (°C)</option>
                        <option value="next_feed">Próximo Horário de Comida</option>
                        <option value="feeder_alert">Status do Estoque de Ração</option>
                        <option value="rtc_time">Horário Atual (RTC)</option>
                        <option value="pump_status">Status da Bomba (Ligada / Desligada)</option>
                        <option value="volume_liters">Volume Atual (Litros)</option>
                      </select>
                    </div>

                    {draftConfig.lcdLine1Mode === 'custom_title' && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-sky-200/80 mb-1">
                          Texto Personalizado (Máx. 16 caracteres)
                        </label>
                        <input
                          type="text"
                          maxLength={16}
                          value={draftConfig.lcdCustomText}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, lcdCustomText: e.target.value })
                          }
                          className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3.5 py-2 text-sm font-mono-code uppercase text-white focus:outline-none focus:border-sky-400"
                          placeholder="NETUNO AQUARIO"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2 bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-white block">
                          Alternar 3 Telas Automaticamente (Carrossel 3s)
                        </span>
                        <span className="text-xs text-sky-200/70">
                          Alterna entre sua Tela Principal, Data/Hora + Próx. Ração e Estoque. Desative para travar só na Tela Principal no site e no ESP32.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftConfig({
                            ...draftConfig,
                            lcdCarousel: !draftConfig.lcdCarousel,
                          })
                        }
                        className={`w-12 h-6 rounded-full p-1 shrink-0 transition-colors duration-300 ${
                          draftConfig.lcdCarousel ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                            draftConfig.lcdCarousel ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 6: DATA E HORA RTC */}
              {wizardStep === 6 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                        Data e Hora RTC
                      </h3>
                      <span className="font-mono-code text-sm font-bold text-emerald-300 shrink-0">
                        {rtcTimeFormatted}
                      </span>
                    </div>

                    <div className="bg-[#07212D]/80 border border-white/[0.08] rounded-xl p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sky-200/75">Horário atual (Internet):</span>
                        <span className="font-mono-code font-bold text-white">
                          {rtcDateFormatted} • {rtcTimeFormatted}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sky-200/75">Último registro do RTC (DS3231):</span>
                        <span className="font-mono-code text-emerald-300">
                          {espRtcIso ? formatLogTime(espRtcIso) : 'Aguardando ESP32'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSyncRtcWithInternet}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold transition-all duration-300 active:scale-[0.98]"
                    >
                      Sincronizar RTC com a Internet
                    </button>

                    {rtcSaveNotice && (
                      <div className="text-xs text-emerald-300 flex items-center gap-1.5 font-semibold animate-scale-in">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Sinal de sincronização enviado ao RTC!
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ABA 7: BOMBA DE OXIGÊNIO (CICLO DE TEMPO + HORÁRIO PROGRAMADO + MANUAL) */}
              {wizardStep === 7 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                          <Wind className="w-4 h-4 text-sky-400 shrink-0" />
                          Bomba de Oxigênio ({pumpRelayOn ? 'Ligada' : 'Desligada'})
                        </h3>
                        <p className="text-[11px] text-sky-200/65 mt-0.5">
                          Escolha entre alternar por ciclo de tempo, programar horário fixo ou controlar manualmente.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleTogglePump}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 active:scale-[0.98] ${
                          pumpRelayOn
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20'
                            : 'bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/[0.1]'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        {pumpRelayOn ? 'Desligar Bomba' : 'Ligar Bomba'}
                      </button>
                    </div>

                    {/* Seletor de Modo de Funcionamento */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-sky-200/80">
                        Modo de Funcionamento
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          {
                            id: 'cycle',
                            title: 'Ciclo de Tempo',
                            desc: 'Minutos ligada / desligada',
                          },
                          {
                            id: 'schedule',
                            title: 'Horário Programado',
                            desc: 'Hora de ligar e desligar',
                          },
                          {
                            id: 'manual',
                            title: 'Manual',
                            desc: 'Somente pelo botão',
                          },
                        ].map((modeOpt) => {
                          const selected = draftConfig.pumpMode === modeOpt.id;
                          return (
                            <button
                              key={modeOpt.id}
                              type="button"
                              onClick={() =>
                                setDraftConfig({ ...draftConfig, pumpMode: modeOpt.id })
                              }
                              className={`p-3 rounded-xl border text-left transition-all duration-200 ${
                                selected
                                  ? 'bg-gradient-to-r from-[#0B96B2]/45 to-sky-500/30 border-sky-400/60 text-white shadow-md shadow-sky-500/15'
                                  : 'bg-[#07212D]/70 border-white/[0.08] text-sky-200/75 hover:bg-white/[0.04]'
                              }`}
                            >
                              <div className="text-xs font-bold text-white">{modeOpt.title}</div>
                              <div className="text-[11px] text-sky-200/70 mt-0.5">{modeOpt.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Opção 1: Ciclo de Tempo */}
                    {draftConfig.pumpMode === 'cycle' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#07212D]/60 border border-white/[0.07] rounded-xl p-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-emerald-300 mb-1">
                            Tempo Ativa / Ligada (min)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={240}
                            value={draftConfig.pumpCycleOnMin}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                pumpCycleOnMin: Number(e.target.value),
                              })
                            }
                            className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-amber-300 mb-1">
                            Tempo Desativada / Desligada (min)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={240}
                            value={draftConfig.pumpCycleOffMin}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                pumpCycleOffMin: Number(e.target.value),
                              })
                            }
                            className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      </div>
                    )}

                    {/* Opção 2: Horário Programado */}
                    {draftConfig.pumpMode === 'schedule' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#07212D]/60 border border-white/[0.07] rounded-xl p-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-emerald-300 mb-1">
                            Horário para Ativar (Ligar)
                          </label>
                          <input
                            type="time"
                            value={draftConfig.pumpScheduleOn}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                pumpScheduleOn: e.target.value,
                              })
                            }
                            className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-rose-300 mb-1">
                            Horário para Desativar (Desligar)
                          </label>
                          <input
                            type="time"
                            value={draftConfig.pumpScheduleOff}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                pumpScheduleOff: e.target.value,
                              })
                            }
                            className="w-full bg-[#051923] border border-white/[0.1] rounded-xl px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      </div>
                    )}

                    {draftConfig.pumpMode === 'manual' && (
                      <div className="bg-[#07212D]/60 border border-white/[0.07] rounded-xl p-3.5 text-xs text-sky-200/80">
                        No modo <strong className="text-white">Manual</strong>, a bomba não alterna por tempo nem por horário programado — ela liga e desliga somente quando você clicar no botão.
                      </div>
                    )}

                    {/* Corte de Segurança */}
                    <div className="bg-[#07212D]/60 border border-white/[0.07] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-sky-200/90">
                          Corte de Segurança por Nível Baixo (&lt; %)
                        </label>
                        <p className="text-[11px] text-sky-200/60">
                          Desliga a bomba automaticamente se a água ficar abaixo deste nível.
                        </p>
                      </div>
                      <input
                        type="number"
                        min={10}
                        max={50}
                        value={draftConfig.pumpSafetyCutoffPct}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            pumpSafetyCutoffPct: Number(e.target.value),
                          })
                        }
                        className="w-full sm:w-28 bg-[#051923] border border-white/[0.1] rounded-xl px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 8: ALIMENTADOR */}
              {wizardStep === 8 && (
                <div className="max-w-2xl mx-auto animate-fade-up">
                  <div className="bg-[#051923]/75 border border-white/[0.07] rounded-2xl p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-sky-400 shrink-0" />
                        Alimentador ({schedules.length}/8 horários)
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleTriggerFeedNow(draftConfig.defaultPortion)}
                        disabled={feedNowCommand || feederCompartmentsLeft <= 0}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 active:scale-[0.98] ${
                          feederCompartmentsLeft <= 0
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35 cursor-not-allowed'
                            : feedNowCommand
                            ? 'bg-amber-400 text-slate-950 animate-pulse'
                            : 'bg-gradient-to-r from-[#0B96B2] to-sky-500 text-white shadow-md shadow-sky-500/20'
                        }`}
                      >
                        <Utensils className="w-3.5 h-3.5" />
                        {feederCompartmentsLeft <= 0
                          ? 'Vazio (0g)'
                          : feedNowCommand
                          ? 'Alimentando...'
                          : 'Alimentar Agora'}
                      </button>
                    </div>

                    {/* Resumo do Estoque e Reabastecimento */}
                    <div className="bg-[#07212D]/85 border border-white/[0.08] rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-sky-200/80 font-medium">
                          Estoque: <strong className="text-white font-mono-code">{feederGramsLeft}g / {MAX_FEEDER_GRAMS}g</strong> ({feederCompartmentsLeft}/12)
                        </span>
                        <span className={`font-semibold ${feederStatus.color}`}>
                          {feederCompartmentsLeft <= 0 ? 'Requer abastecimento' : feederStatus.shortLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleConfirmFeederRefill}
                        className="w-full py-2 px-3 rounded-xl text-xs font-extrabold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/35 transition-colors"
                      >
                        Abastecer Comida (36g • 12/12)
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 bg-[#07212D] border border-white/[0.08] rounded-xl p-2">
                        <button
                          type="button"
                          disabled={parsePortionGrams(draftConfig.defaultPortion) <= MIN_PORTION_GRAMS}
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              defaultPortion: stepPortionGrams(draftConfig.defaultPortion, -1),
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-bold text-white flex items-center gap-1 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" /> 3g
                        </button>
                        <div className="text-center">
                          <span className="text-sm font-extrabold font-mono-code text-white">
                            {formatPortionGrams(draftConfig.defaultPortion)}
                          </span>
                          <span className="text-[11px] text-sky-300 block">
                            {parsePortionGrams(draftConfig.defaultPortion) / GRAMS_PER_DOSE} acionamento(s) de 3g
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={parsePortionGrams(draftConfig.defaultPortion) >= MAX_PORTION_GRAMS}
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              defaultPortion: stepPortionGrams(draftConfig.defaultPortion, 1),
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-bold text-white flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" /> 3g
                        </button>
                      </div>

                      <div className="grid grid-cols-5 gap-1.5">
                        {[3, 6, 9, 12, 15].map((grams) => {
                          const portion = `${grams}g`;
                          const active = formatPortionGrams(draftConfig.defaultPortion) === portion;
                          return (
                            <button
                              key={portion}
                              type="button"
                              onClick={() =>
                                setDraftConfig({ ...draftConfig, defaultPortion: portion })
                              }
                              className={`py-1.5 px-1 rounded-xl text-[11px] sm:text-xs font-semibold border transition-all duration-300 ${
                                active
                                  ? 'bg-gradient-to-r from-[#0B96B2] to-sky-600 border-sky-400/50 text-white shadow-sm'
                                  : 'bg-[#07212D] border-white/[0.08] text-sky-200/70 hover:bg-white/[0.05]'
                              }`}
                            >
                              {portion}
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-[11px] text-sky-200/65">
                        Cada acionamento do motor de passo deposita 3g.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {schedules.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#07212D]/80 border border-white/[0.08] rounded-xl p-2.5 flex items-center justify-between transition-colors hover:border-white/[0.15]"
                        >
                          <div>
                            <span className="text-sm font-extrabold font-mono-code text-white">
                              {item.time}
                            </span>
                            <span className="text-[11px] text-sky-300 block">
                              {formatPortionDetail(item.portion)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleSchedule(item.id)}
                              className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-300 ${
                                item.enabled ? 'bg-emerald-500' : 'bg-slate-700'
                              }`}
                            >
                              <div
                                className={`w-3 h-3 rounded-full bg-white transition-transform duration-300 ${
                                  item.enabled ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSchedule(item.id)}
                              className="p-1 text-rose-400 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {schedules.length < 8 && (
                      <form onSubmit={handleAddSchedule} className="grid grid-cols-2 sm:flex gap-2 pt-1">
                        <input
                          type="time"
                          value={newScheduleTime}
                          onChange={(e) => setNewScheduleTime(e.target.value)}
                          className="w-full min-w-0 sm:w-auto bg-[#07212D] border border-white/[0.1] rounded-xl px-2.5 py-2 text-xs font-mono-code text-white focus:outline-none focus:border-sky-400"
                        />
                        <select
                          value={newSchedulePortion}
                          onChange={(e) => setNewSchedulePortion(e.target.value)}
                          className="w-full min-w-0 bg-[#07212D] border border-white/[0.1] rounded-xl px-2.5 py-2 text-xs text-white sm:flex-1 focus:outline-none focus:border-sky-400"
                        >
                          {PORTION_OPTIONS_GRAMS.map((grams) => (
                            <option key={grams} value={`${grams}g`}>
                              {grams}g ({grams / GRAMS_PER_DOSE}× 3g)
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="col-span-2 sm:col-span-1 justify-center bg-gradient-to-r from-[#0B96B2] to-sky-500 hover:from-[#10C3E3] hover:to-sky-400 text-white text-xs font-bold px-3.5 py-2.5 sm:py-2 rounded-xl flex items-center gap-1 transition-all duration-300 active:scale-[0.98]"
                        >
                          <Plus className="w-3.5 h-3.5" /> Adicionar
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* Barra inferior de ações para facilitar uso no celular e tablet */}
              <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <div className="grid grid-cols-2 sm:flex items-center gap-2">
                  <button
                    type="button"
                    disabled={wizardStep <= 1}
                    onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-35 text-xs font-semibold text-sky-200 border border-white/[0.08] transition-all active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0" />
                    <span>Etapa Anterior</span>
                  </button>
                  <button
                    type="button"
                    disabled={wizardStep >= 8}
                    onClick={() => setWizardStep((s) => Math.min(8, s + 1))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-35 text-xs font-semibold text-sky-200 border border-white/[0.08] transition-all active:scale-95"
                  >
                    <span>Próxima Etapa</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('dashboard')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#0B96B2]/35 text-xs font-semibold text-sky-200 hover:text-white border border-white/[0.08] transition-all active:scale-95"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>Voltar ao Painel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveWizardConfig}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>Salvar Tudo</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            ABA 3: HISTÓRICO
           =================================================================== */}
        {activeTab === 'history' && (
          <div className="space-y-5 sm:space-y-6 animate-fade-up">
            {/* Gráfico de Nível e Temperatura */}
            <div className="clean-card rounded-2xl sm:rounded-3xl p-4 sm:p-8">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5 tracking-tight">
                    <TrendingUp className="w-5 h-5 text-sky-400 shrink-0" />
                    Histórico de Leituras
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-200/70 mt-1">
                    Evolução recente do nível e temperatura da água
                  </p>
                </div>
              </div>

              {history.length === 0 ? (
                <div className="h-48 flex items-center justify-center rounded-2xl bg-[#031117]/50 border border-white/[0.06] text-xs text-sky-200/55 text-center px-4">
                  Nenhum registro de histórico disponível ainda.
                </div>
              ) : (
                <>
                  <div className="h-44 sm:h-48 flex items-end justify-between gap-1.5 sm:gap-3 pt-6 px-1 sm:px-2 border-b border-white/[0.08]">
                    {history.map((point, idx) => {
                      const isLast = idx === history.length - 1;
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 sm:gap-2 group min-w-0">
                          <span className="text-[10px] sm:text-[11px] font-mono-code text-sky-200/80 group-hover:text-white transition-colors">
                            {point.level}%
                          </span>
                          <div className="w-full max-w-[56px] h-28 sm:h-32 bg-[#031117]/70 rounded-t-xl p-0.5 sm:p-1 flex items-end border border-white/[0.07] group-hover:border-sky-400/35 transition-colors">
                            <div
                              style={{ height: `${point.level}%` }}
                              className={`w-full rounded-t-lg transition-all duration-700 ease-out ${
                                isLast
                                  ? 'bg-gradient-to-t from-[#0B96B2] to-sky-400 shadow-lg shadow-sky-400/25'
                                  : 'bg-gradient-to-t from-[#07576E]/80 to-[#0B96B2] group-hover:to-sky-400/80'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between gap-1 sm:gap-2 px-1 sm:px-2 pt-2.5 text-[9px] sm:text-[11px] font-mono-code text-sky-200/65">
                    {history.map((point, idx) => (
                      <div key={idx} className="flex-1 text-center min-w-0 truncate">
                        <div>{point.time}</div>
                        {point.temp !== null && (
                          <div className="text-[9px] sm:text-[10px] text-emerald-300/80">{point.temp}°C</div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Histórico de Eventos / Últimas Leituras */}
            <div className="clean-card rounded-2xl sm:rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-white/[0.06] pb-4 sm:pb-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5 tracking-tight">
                    <Activity className="w-5 h-5 text-sky-400 shrink-0" />
                    Últimas Leituras &amp; Histórico de Eventos
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-200/70 mt-1">
                    Registro completo das leituras e eventos recentes do aquário.
                  </p>
                </div>
                <button
                  onClick={fetchSupabaseData}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/[0.1] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] w-full sm:w-auto"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Atualizar Agora
                </button>
              </div>

              {logs.length === 0 ? (
                <div className="py-12 text-center text-sm text-sky-200/60 bg-[#051923]/60 rounded-2xl border border-white/[0.06]">
                  Nenhum registro encontrado no histórico.
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log, idx) => (
                    <div
                      key={log.id}
                      style={{ animationDelay: `${Math.min(idx * 40, 300)}ms` }}
                      className="bg-[#051923]/75 border border-white/[0.07] hover:border-sky-400/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-300 hover:-translate-y-0.5 animate-fade-up"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-sky-500/15 text-sky-300 border border-sky-400/25">
                          <Waves className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{log.message}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono-code text-sky-300 bg-white/[0.04] px-3 py-1.5 rounded-lg border border-white/[0.08] self-start sm:self-center">
                        {log.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* RODAPÉ */}
      <footer className="glass-footer relative z-10 py-2 px-4 sm:px-6 lg:px-8 mt-auto shrink-0 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-xs text-sky-200/60">
          <img
            src="/logo-netuno.jpg"
            alt="Netuno"
            className="w-5 h-5 rounded-md object-cover border border-white/15"
          />
          <span className="font-serif font-bold tracking-widest text-white/90">
            {christmasMode ? 'NETUNO • FELIZ NATAL 🎄' : 'NETUNO'}
          </span>
        </div>
      </footer>
    </div>
  );
}
