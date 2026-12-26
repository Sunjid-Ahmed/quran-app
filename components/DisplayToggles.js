import { useEffect, useState } from "react";

// Shared display preferences: Bangla pronunciation / meaning on-off.
// Persisted in localStorage, synced across reader + Qaida in same tab.
const KEYS = {
  pronunciation: "qaida-show-pronunciation",
  meaning: "qaida-show-meaning",
  reciter: "quran-reciter-id",
  fontScale: "quran-font-scale",
};
const EVENT = "qaida-display-prefs";

function read(key) {
  try {
    return window.localStorage.getItem(key) !== "0";
  } catch {
    return true;
  }
}

export function useDisplayPrefs() {
  const [showPronunciation, setShowPronunciationState] = useState(true);
  const [showMeaning, setShowMeaningState] = useState(true);
  const [reciterId, setReciterIdState] = useState(7);
  const [fontScale, setFontScaleState] = useState(1);

  useEffect(() => {
    const sync = () => {
      setShowPronunciationState(read(KEYS.pronunciation));
      setShowMeaningState(read(KEYS.meaning));
      try {
        setReciterIdState(Number(window.localStorage.getItem(KEYS.reciter)) || 7);
        setFontScaleState(Number(window.localStorage.getItem(KEYS.fontScale)) || 1);
      } catch {}
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function set(key, value, setter) {
    setter(value);
    try {
      window.localStorage.setItem(key, value ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }

  function setValue(key, value, setter) {
    setter(value);
    try { window.localStorage.setItem(key, String(value)); } catch {}
    window.dispatchEvent(new Event(EVENT));
  }

  return {
    showPronunciation,
    showMeaning,
    reciterId,
    setReciterId: (v) => setValue(KEYS.reciter, v, setReciterIdState),
    fontScale,
    setFontScale: (v) => setValue(KEYS.fontScale, v, setFontScaleState),
    setShowPronunciation: (v) => set(KEYS.pronunciation, v, setShowPronunciationState),
    setShowMeaning: (v) => set(KEYS.meaning, v, setShowMeaningState),
  };
}

function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`toggle-switch ${checked ? "is-on" : ""}`}
    >
      <span>{label}: {checked ? "সহ" : "ছাড়া"}</span>
      <span className="toggle-track" aria-hidden="true"><span className="toggle-thumb" /></span>
    </button>
  );
}

// Sticky top toolbar — stays visible while scrolling the reader/Qaida.
export default function DisplayToggles({ prefs, children, showPronunciationToggle = true, showMeaningToggle = true }) {
  return (
    <div className="islamic-toolbar sticky top-2 z-20 -mx-1 px-3 py-2.5 mb-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {showPronunciationToggle && (
          <Toggle
            label="উচ্চারণ"
            checked={prefs.showPronunciation}
            onChange={prefs.setShowPronunciation}
          />
        )}
        {showMeaningToggle && (
          <Toggle label="অর্থ" checked={prefs.showMeaning} onChange={prefs.setShowMeaning} />
        )}
        {children}
      </div>
    </div>
  );
}
