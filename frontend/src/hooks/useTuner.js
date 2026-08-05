import { useState, useEffect, useRef } from "react";

const NOTE_STRINGS = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

const getNoteFromPitch = (frequency) => {
  const noteNum = 12 * (Math.log(frequency / 440) / Math.log(2));
  return Math.round(noteNum) + 69;
};

const getFrequencyFromNote = (note) => {
  return 440 * Math.pow(2, (note - 69) / 12);
};

const getCents = (frequency, note) => {
  return Math.floor(
    (1200 * Math.log(frequency / getFrequencyFromNote(note))) / Math.log(2),
  );
};

const autoCorrelate = (buf, sampleRate) => {
  let size = buf.length;
  let rms = 0;

  for (let i = 0; i < size; i++) {
    let val = buf[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.05) return -1;

  let r1 = 0,
    r2 = size - 1,
    thres = 0.2;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buf[size - i]) < thres) {
      r2 = size - i;
      break;
    }
  }

  buf = buf.slice(r1, r2);
  size = buf.length;

  let c = new Array(size).fill(0);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size - i; j++) {
      c[i] = c[i] + buf[j] * buf[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;
  let maxval = -1,
    maxpos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  let T0 = maxpos;
  let x1 = c[T0 - 1],
    x2 = c[T0],
    x3 = c[T0 + 1];
  let a = (x1 + x3 - 2 * x2) / 2;
  let b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  return sampleRate / T0;
};

export const useTuner = () => {
  const [pitch, setPitch] = useState(null);
  const [note, setNote] = useState(null);
  const [cents, setCents] = useState(0);
  const [isRecording, setIsRecording] = useState(false);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const requestRef = useRef(null);
  const smoothedPitchRef = useRef(null);

  const startTuner = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (
        window.AudioContext || window.webkitAudioContext
      )();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;

      sourceRef.current =
        audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);

      setIsRecording(true);
      updatePitch();
    } catch (err) {
      console.error("Permissão de microfone negada", err);
    }
  };

  const stopTuner = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
    setIsRecording(false);
    setPitch(null);
    setNote(null);
    setCents(0);
    smoothedPitchRef.current = null;
  };

  const updatePitch = () => {
    const buffer = new Float32Array(analyserRef.current.fftSize);
    analyserRef.current.getFloatTimeDomainData(buffer);

    const ac = autoCorrelate(buffer, audioContextRef.current.sampleRate);

    if (ac !== -1) {
      let currentPitch = ac;

      if (smoothedPitchRef.current) {
        // Calcula a diferença entre a nota antiga e a nova
        const pitchDifference = Math.abs(ac - smoothedPitchRef.current);

        // Se a diferença for menor que 5Hz (mesma corda soando), aplica 95% de suavização.
        // Se for maior (trocou de corda), o afinador pula direto pra nota nova sem arrastar a agulha.
        if (pitchDifference < 5) {
          currentPitch = smoothedPitchRef.current * 0.95 + ac * 0.05;
        }
      }

      smoothedPitchRef.current = currentPitch;

      const currentNote = getNoteFromPitch(currentPitch);
      setPitch(currentPitch);
      setNote(NOTE_STRINGS[currentNote % 12]);
      setCents(getCents(currentPitch, currentNote));
    } else {
      setCents((prev) => (Math.abs(prev) > 1 ? prev * 0.9 : 0));
    }

    requestRef.current = requestAnimationFrame(updatePitch);
  };

  useEffect(() => {
    return () => stopTuner();
  }, []);

  return { pitch, note, cents, isRecording, startTuner, stopTuner };
};
