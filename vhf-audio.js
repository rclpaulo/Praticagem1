// === SISTEMA DE ÁUDIO VHF AUTOMÁTICO (vhf-audio.js) ===
const VHFVoiceSystem = {
  ativo: true,
  ultimaMensagem: "",
  audioCtx: null,

  // Desbloqueia o áudio no primeiro toque na tela (exigência de celulares/navegadores)
  desbloquearAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  },

  // Gera o bip de portadora do rádio VHF (PTT)
  tocarEfeitoRadio(tipo = "inicio") {
    try {
      this.desbloquearAudio();
      const ctx = this.audioCtx;
      const duracao = tipo === "inicio" ? 0.12 : 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(tipo === "inicio" ? 950 : 1250, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duracao);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duracao);
    } catch (e) {}
  },

  // Sintetiza a voz para qualquer texto novo no VHF
  falar(texto) {
    if (!this.ativo || !texto || texto === this.ultimaMensagem) return;
    if (!("speechSynthesis" in window)) return;

    this.ultimaMensagem = texto;
    window.speechSynthesis.cancel();

    const fala = new SpeechSynthesisUtterance(texto);
    
    // Detecta automaticamente se a frase está em Inglês marítimo ou Português
    const emIngles = /\b(tug|port|starboard|ahead|astern|bow|stern|line|pilot|standby|roger|push|pull)\b/i.test(texto);
    fala.lang = emIngles ? "en-US" : "pt-BR";
    
    fala.rate = 1.12; 
    fala.pitch = emIngles ? 0.9 : 1.0;
    fala.volume = 1.0;

    fala.onstart = () => this.tocarEfeitoRadio("inicio");
    fala.onend = () => this.tocarEfeitoRadio("fim");

    window.speechSynthesis.speak(fala);
  }
};

// Libera o sistema de som assim que o usuário clicar ou tocar na tela pela primeira vez
["click", "touchstart"].forEach(evento => {
  document.addEventListener(evento, () => VHFVoiceSystem.desbloquearAudio(), { once: true });
});

// Inicia o monitoramento do painel VHF assim que a página carregar
window.addEventListener("load", () => {
  const painelVHF = document.querySelector('.vhf-panel, .radio-panel, #vhf, #vhf-container, [class*="vhf"], [id*="vhf"]');
  
  if (painelVHF) {
    const observador = new MutationObserver(() => {
      const textoAtual = painelVHF.innerText.trim();
      const linhas = textoAtual.split("\n").filter(l => l.trim().length > 2);
      const novaFala = linhas[linhas.length - 1];
      
      if (novaFala) {
        VHFVoiceSystem.falar(novaFala);
      }
    });

    observador.observe(painelVHF, { childList: true, subtree: true, characterData: true });
  }
});


