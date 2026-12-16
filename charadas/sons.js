// Sons feitos na hora com o próprio navegador (não precisa de arquivos de áudio).

const Sons = (() => {
  let ctx = null;
  let ligado = true;

  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function nota(freq, inicio, duracao, tipo = "sine", volume = 0.18) {
    if (!ligado) return;
    const a = audio();
    const t = a.currentTime + inicio;
    const osc = a.createOscillator();
    const ganho = a.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t);
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
    osc.connect(ganho).connect(a.destination);
    osc.start(t);
    osc.stop(t + duracao + 0.05);
  }

  return {
    get ligado() { return ligado; },
    set ligado(v) { ligado = v; },
    clique() { nota(660, 0, 0.08, "triangle", 0.1); },
    acerto() {
      nota(784, 0, 0.15, "triangle");
      nota(1047, 0.1, 0.3, "triangle");
    },
    erro() {
      nota(330, 0, 0.18, "sine", 0.15);
      nota(262, 0.15, 0.3, "sine", 0.15);
    },
    tique() { nota(1200, 0, 0.05, "square", 0.04); },
    tempoAcabou() { nota(220, 0, 0.45, "sawtooth", 0.08); },
    vitoria() {
      [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.12, 0.3, "triangle"));
      nota(1319, 0.5, 0.6, "triangle");
    },
  };
})();
