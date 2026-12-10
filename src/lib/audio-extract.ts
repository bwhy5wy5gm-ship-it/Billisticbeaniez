// Client-side audio extraction: decode a video file's audio track, downmix to
// mono, resample, and encode as a trimmed 16-bit WAV for storage/playing.

const TARGET_SAMPLE_RATE = 22050;
// The match timer is 2:30 — trim anything longer to keep uploads small.
const MAX_SECONDS = 180;

function encodeWav(buffer: AudioBuffer, maxFrames: number): Blob {
  const numCh = buffer.numberOfChannels;
  const rate = buffer.sampleRate;
  const len = Math.min(buffer.length, maxFrames);
  const bytes = 44 + len * numCh * 2;
  const ab = new ArrayBuffer(bytes);
  const view = new DataView(ab);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, bytes - 8, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numCh, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * numCh * 2, true); // byte rate
  view.setUint16(32, numCh * 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, len * numCh * 2, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numCh; c++) channels.push(buffer.getChannelData(c));

  let offset = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: "audio/wav" });
}

/**
 * Extract the audio track from a video (or any audio) file and return it as a
 * trimmed mono WAV File, ready to upload. Throws if the browser cannot decode
 * the file's audio (e.g. unsupported codec).
 */
export async function extractAudioFromVideo(file: File): Promise<File> {
  const data = await file.arrayBuffer();
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) throw new Error("Web Audio is not supported in this browser");

  const ctx = new AC();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(data);
  } catch {
    throw new Error("Could not read the audio from that file");
  } finally {
    void ctx.close();
  }

  // Downmix to mono and resample to keep the WAV small.
  const frameCount = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
  const off = new OfflineAudioContext(1, frameCount, TARGET_SAMPLE_RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const rendered = await off.startRendering();

  const wav = encodeWav(rendered, MAX_SECONDS * TARGET_SAMPLE_RATE);
  const base = file.name.replace(/\.[^.]+$/, "") || "timer-sound";
  return new File([wav], `${base}.wav`, { type: "audio/wav" });
}
