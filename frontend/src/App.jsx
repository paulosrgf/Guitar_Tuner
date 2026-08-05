import React, { useState, useEffect } from "react";
import { useTuner } from "./hooks/useTuner.js";

export default function App() {
  const { pitch, note, cents, isRecording, startTuner, stopTuner } = useTuner();
  const [tunings, setTunings] = useState([]);
  const [activeTuning, setActiveTuning] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/tunings`)
      .then((res) => res.json())
      .then((data) => {
        setTunings(data);
        const standard = data.find((t) => t.name === "Standard");
        if (standard) setActiveTuning(standard);
      })
      .catch((err) => console.error(err));
  }, []);

  const isTuned = Math.abs(cents) < 3;
  const isFlat = cents <= -3;
  const isSharp = cents >= 3;

  return (
    // Fundo com gradiente radial sutil simulando iluminação de estúdio
    <div className="flex flex-col items-center justify-center min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-black text-white font-mono selection:bg-neutral-700">
      {/* Container principal com efeito Glassmorphism sutil */}
      <div className="w-full max-w-md p-8 bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/80 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] relative overflow-hidden">
        {/* Detalhe estético de luz no topo do card */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neutral-600 to-transparent opacity-30"></div>

        {/* CABEÇALHO / CONTROLES */}
        <div className="flex justify-between items-center mb-10 border-b border-neutral-800/80 pb-5">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${isRecording ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse" : "bg-neutral-700"}`}
            ></div>
            <h1 className="text-xl font-bold text-neutral-300 tracking-[0.2em] uppercase">
              Stage Tuner
            </h1>
          </div>
          <button
            onClick={isRecording ? stopTuner : startTuner}
            className={`px-5 py-2 rounded font-bold text-xs tracking-widest uppercase transition-all duration-300 border ${
              isRecording
                ? "bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20"
                : "bg-neutral-900 text-neutral-400 border-neutral-700 hover:bg-neutral-800 hover:text-white hover:border-neutral-500"
            }`}
          >
            {isRecording ? "Bypass" : "Power On"}
          </button>
        </div>

        {/* DISPLAY PRINCIPAL */}
        <div className="flex flex-col items-center justify-center h-48 mb-10">
          {note ? (
            <div
              className={`text-[9rem] leading-none font-black transition-all duration-300 ${
                isTuned
                  ? "text-green-400 drop-shadow-[0_0_35px_rgba(74,222,128,0.4)] scale-110"
                  : "text-neutral-100"
              }`}
            >
              {note}
            </div>
          ) : (
            <div className="text-neutral-800 text-5xl font-black uppercase tracking-widest">
              Mute
            </div>
          )}
          <div className="text-neutral-500 mt-4 font-sans tracking-widest h-6 text-sm">
            {pitch && isRecording ? `${pitch.toFixed(2)} HZ` : ""}
          </div>
        </div>

        {/* LED METER REFINADO */}
        <div className="relative w-full h-10 bg-neutral-900/80 rounded-lg border inset-0 shadow-inner border-neutral-950 flex items-center justify-center overflow-hidden mb-4">
          <div className="absolute w-full flex justify-between px-6 text-[10px] font-black text-neutral-600 tracking-widest">
            <span>FLAT</span>
            <div className="w-0.5 h-3 bg-neutral-700"></div>
            <span>SHARP</span>
          </div>

          <div
            className={`absolute w-1.5 h-full transition-colors duration-300 z-10 ${
              isTuned && isRecording
                ? "bg-green-400 shadow-[0_0_20px_rgba(74,222,128,0.9)]"
                : "bg-neutral-800"
            }`}
          ></div>

          {isRecording && !isTuned && (
            <div
              className={`absolute w-1.5 h-8 rounded-sm transition-all duration-75 ease-linear ${
                isFlat
                  ? "bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)]"
                  : "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]"
              }`}
              style={{
                left: `calc(50% + ${(cents / 50) * 44}%)`,
                transform: "translateX(-50%)",
              }}
            ></div>
          )}
        </div>

        <div className="text-center text-[10px] font-bold tracking-[0.2em] text-neutral-500 mb-10">
          {isRecording ? `${cents > 0 ? "+" : ""}${cents} CENTS` : "STANDBY"}
        </div>

        {/* PRESETS */}
        <div className="pt-6 border-t border-neutral-800/80">
          <h2 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.2em] mb-4">
            Database Presets
          </h2>
          <div className="flex flex-wrap gap-2 mb-5">
            {tunings.length > 0 ? (
              tunings.map((t) => {
                const isActive = activeTuning?._id === t._id;
                return (
                  <button
                    key={t._id}
                    onClick={() => setActiveTuning(t)}
                    className={`text-[10px] px-4 py-2 rounded uppercase font-bold tracking-widest transition-all duration-300 border ${
                      isActive
                        ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                        : "bg-neutral-900/50 text-neutral-500 border-neutral-800 hover:border-neutral-600 hover:text-neutral-300"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })
            ) : (
              <span className="text-xs text-neutral-700 animate-pulse">
                Buscando na API...
              </span>
            )}
          </div>

          {activeTuning && (
            <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-800/80 text-center">
              <span className="text-[9px] text-neutral-600 uppercase tracking-[0.3em] block mb-2">
                Target Strings
              </span>
              <div className="flex justify-center gap-4">
                {activeTuning.notes.map((nota, index) => (
                  <span
                    key={index}
                    className={`font-black text-lg transition-colors duration-300 ${note === nota.replace(/[0-9]/g, "") && isTuned ? "text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]" : "text-neutral-400"}`}
                  >
                    {nota}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER - ASSINATURA PROFISSIONAL */}
      <div className="mt-12 flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity duration-300">
        <a
          href="https://github.com/paulosrgf"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 group"
        >
          {/* Logo do GitHub em SVG raw para não precisar de dependências */}
          <svg
            height="28"
            aria-hidden="true"
            viewBox="0 0 16 16"
            version="1.1"
            width="28"
            className="fill-neutral-500 group-hover:fill-white transition-colors duration-300"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"></path>
          </svg>
          <div className="flex flex-col text-left border-l border-neutral-700 pl-3">
            <span className="text-[11px] font-bold tracking-[0.2em] text-neutral-300 group-hover:text-white uppercase">
              Paulo Sergio
            </span>
            <span className="text-[9px] font-medium tracking-[0.1em] text-neutral-600 group-hover:text-neutral-400">
              FullStack | DevOps & Cloud
            </span>
          </div>
        </a>
      </div>
    </div>
  );
}
