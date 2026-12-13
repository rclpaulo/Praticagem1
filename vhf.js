// Módulo Independente: Comunicação Rádio VHF (Canal 12 - Operações Portuárias)
(function() {
    let vhfTimer = null;

    function criarVisorVHF() {
        const mainArea = document.getElementById('main-area');
        if (!mainArea || document.getElementById('vhf-radio-box')) return;

        const box = document.createElement('div');
        box.id = 'vhf-radio-box';
        box.style.cssText = [
            'position:absolute',
            'bottom:28px',
            'right:12px',
            'width:310px',
            'max-width:85%',
            'background:rgba(11,19,43,0.92)',
            'border:1px solid #38bdf8',
            'border-left:4px solid #38bdf8',
            'border-radius:6px',
            'padding:8px 12px',
            'color:#f8fafc',
            'font-family:"Segoe UI",sans-serif',
            'font-size:11.5px',
            'box-shadow:0 6px 20px rgba(0,0,0,0.7)',
            'z-index:15',
            'pointer-events:none',
            'transition:opacity 0.3s ease'
        ].join(';');

        box.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:10px;color:#38bdf8;font-weight:bold;letter-spacing:0.5px;">
                <span>📻 VHF CH-12 • PRÁTICO / REBOCADORES</span>
                <span id="vhf-tx-led" style="color:#4ade80;">● RX</span>
            </div>
            <div id="vhf-msg-text" style="color:#e2e8f0;line-height:1.35;">Escuta permanente no Canal 12. Aguardando ordens de manobra...</div>
        `;
        mainArea.appendChild(box);
    }

    function transmitirVHF(remetente, mensagem) {
        criarVisorVHF();
        const msgEl = document.getElementById('vhf-msg-text');
        const ledEl = document.getElementById('vhf-tx-led');
        const box = document.getElementById('vhf-radio-box');
        if (!msgEl || !box) return;

        box.style.opacity = '1';
        if (ledEl) {
            ledEl.innerText = '● TX';
            ledEl.style.color = '#f87171';
        }
        msgEl.innerHTML = `<strong style="color:#facc15;">${remetente}:</strong> "${mensagem}"`;

        tocarBipVHF();

        clearTimeout(vhfTimer);
        vhfTimer = setTimeout(() => {
            if (ledEl) {
                ledEl.innerText = '● RX';
                ledEl.style.color = '#4ade80';
            }
        }, 1800);
    }

    function tocarBipVHF() {
        try {
            if (typeof audioEnabled !== 'undefined' && !audioEnabled) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = (typeof audioCtx !== 'undefined' && audioCtx) ? audioCtx : new AudioCtx();
            if (ctx.state === 'suspended') ctx.resume();

            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1750, now);
            osc.frequency.setValueAtTime(1350, now + 0.045);

            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.095);
        } catch (e) {}
    }

    // Intercepta comandos de Máquina
    const origSetEngine = window.setEngine;
    window.setEngine = function(v) {
        if (typeof origSetEngine === 'function') origSetEngine(v);
        if (typeof simStarted !== 'undefined' && !simStarted) return;
        const val = parseInt(v);
        let ordem = 'Máquinas em PARE, timoneiro.';
        if (val > 0) ordem = `Máquinas adiante ${val}%, atenção ao seguimento.`;
        else if (val < 0) ordem = `Máquinas atrás ${Math.abs(val)}%, segurando o navio.`;
        transmitirVHF('PASSADIÇO', ordem);
    };

    // Intercepta comandos de Leme
    const origSetRudder = window.setRudder;
    window.setRudder = function(v) {
        if (typeof origSetRudder === 'function') origSetRudder(v);
        if (typeof simStarted !== 'undefined' && !simStarted) return;
        const val = parseInt(v);
        let ordem = 'Leme a meio!';
        if (val < 0) ordem = `Leme a bombordo ${Math.abs(val)} graus!`;
        else if (val > 0) ordem = `Leme a boreste ${val} graus!`;
        transmitirVHF('PRÁTICO', ordem);
    };

    // Intercepta comandos dos Rebocadores
    const origSetTugMode = window.setTugMode;
    window.setTugMode = function(i, m) {
        if (typeof origSetTugMode === 'function') origSetTugMode(i, m);
        const tug = (typeof tugs !== 'undefined') ? tugs[i] : null;
        if (!tug || !tug.active) return;

        const nomeReb = tug.short || `Rebocador ${i + 1}`;
        const pwr = tug.power || 50;
        let frase = `${nomeReb}, parar máquinas e aguardar.`;
        if (m === 'push') frase = `${nomeReb}, empurrar com ${pwr}% de força!`;
        else if (m === 'pull') frase = `${nomeReb}, puxar para fora com ${pwr}%!`;
        else if (m === 'ahead') frase = `${nomeReb}, puxar avante com ${pwr}%!`;
        else if (m === 'astern') frase = `${nomeReb}, puxar a ré com ${pwr}%!`;

        transmitirVHF('PRÁTICO', frase);
    };

    // Intercepta passagem/folga de Espias
    const origToggleLine = window.toggleLine;
    window.toggleLine = function(id) {
        const antes = (typeof lines !== 'undefined' && lines[id]) ? lines[id].secured : false;
        if (typeof origToggleLine === 'function') origToggleLine(id);
        const depois = (typeof lines !== 'undefined' && lines[id]) ? lines[id].secured : false;

        if (antes !== depois && lines[id]) {
            const nomeEspia = lines[id].name;
            const msg = depois
                ? `${nomeEspia} passada e tesada no cabeço!`
                : `${nomeEspia} largada do cabeço, cabo livre!`;
            transmitirVHF('AMARRAÇÃO CAIS', msg);
        }
    };

    // Intercepta início/reinício da simulação
    const origReset = window.resetSimulation;
    window.resetSimulation = function() {
        if (typeof origReset === 'function') origReset();
        criarVisorVHF();
        const mode = document.getElementById('maneuver-mode')?.value;
        const msgInicial = mode === 'unberthing'
            ? 'Pronto para desatracação. Aguardando ordem para largar espias.'
            : 'Aproximação autorizada para o Berço 01. Canal livre.';
        transmitirVHF('CONTROLE PORTO', msgInicial);
    };

    window.addEventListener('DOMContentLoaded', criarVisorVHF);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        criarVisorVHF();
    }
})();
