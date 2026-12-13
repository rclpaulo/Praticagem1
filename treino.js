// Módulo Independente: Modo Treino Guiado (Assistente do Prático em Tempo Real)
(function() {
    let treinoAtivo = true;
    let monitorInterval = null;

    function criarBotaoTreino() {
        const configGroup = document.querySelector('.config-group');
        if (configGroup && !document.getElementById('btn-treino-toggle')) {
            const btn = document.createElement('button');
            btn.id = 'btn-treino-toggle';
            btn.innerText = '🧭 GUIA: ON';
            btn.style.background = '#0284c7';
            btn.style.borderColor = '#7dd3fc';
            btn.onclick = alternarTreino;
            configGroup.appendChild(btn);
        }
    }

    function criarBannerTreino() {
        const mainArea = document.getElementById('main-area');
        if (!mainArea || document.getElementById('treino-banner')) return;

        const banner = document.createElement('div');
        banner.id = 'treino-banner';
        banner.style.cssText = [
            'position:absolute',
            'top:10px',
            'left:50%',
            'transform:translateX(-50%)',
            'background:rgba(11,19,43,0.92)',
            'border:1px solid #38bdf8',
            'border-radius:20px',
            'padding:6px 16px',
            'color:#f8fafc',
            'font-family:"Segoe UI",sans-serif',
            'font-size:12px',
            'font-weight:bold',
            'box-shadow:0 4px 15px rgba(0,0,0,0.7)',
            'z-index:16',
            'pointer-events:none',
            'text-align:center',
            'max-width:92%',
            'white-space:nowrap',
            'overflow:hidden',
            'text-overflow:ellipsis'
        ].join(';');
        banner.innerHTML = '🧭 INSTRUÇÃO: Aguardando início da manobra...';
        mainArea.appendChild(banner);
    }

    function alternarTreino() {
        treinoAtivo = !treinoAtivo;
        const btn = document.getElementById('btn-treino-toggle');
        const banner = document.getElementById('treino-banner');
        if (btn) {
            btn.innerText = treinoAtivo ? '🧭 GUIA: ON' : '🧭 GUIA: OFF';
            btn.style.background = treinoAtivo ? '#0284c7' : '#334155';
        }
        if (banner) {
            banner.style.display = treinoAtivo ? 'block' : 'none';
        }
    }

    function atualizarInstrucao() {
        if (!treinoAtivo) return;
        const banner = document.getElementById('treino-banner');
        if (!banner || typeof ship === 'undefined' || !ship.spec) return;

        if (typeof simEnded !== 'undefined' && simEnded) {
            banner.innerHTML = '🏁 MANOBRA FINALIZADA • Confira seu desempenho no relatório.';
            banner.style.borderColor = '#4ade80';
            return;
        }

        const halfB = ship.spec.beam / 2;
        const distPixels = (ship.y - halfB) - (PIER_Y + FENDER_H);
        const distMetros = Math.max(0, Math.round((distPixels / SCALE) * 0.5));
        const latSpeedCms = (Math.abs(ship.vy) / SCALE) * 4.5;
        const totalSpeedKt = (Math.hypot(ship.vx, ship.vy) / SCALE) * 0.15;
        const normHeading = Math.atan2(Math.sin(ship.heading), Math.cos(ship.heading));
        const angleDeg = Math.abs(normHeading * 180 / Math.PI);
        const desvioCentro = Math.abs(ship.x - ship.cx) / SCALE;
        const securedCount = (typeof lines !== 'undefined') ? lines.filter(l => l.secured).length : 0;

        let texto = '';
        let corBorda = '#38bdf8';

        if (ship.mode === 'unberthing') {
            if (securedCount > 0) {
                texto = `1️⃣ LARGAR ESPIAS: Clique nos ${securedCount} cabos verdes para soltar o navio antes de puxar.`;
                corBorda = '#facc15';
            } else if (distMetros < 25) {
                texto = '2️⃣ AFASTAR DO CAIS: Acione os rebocadores em PUXAR (30-50%) para abrir espaço das defensas.';
                corBorda = '#38bdf8';
            } else if (distMetros < 75) {
                texto = '3️⃣ GANHAR CANAL: Continue afastando até a linha tracejada com máquinas avante suave.';
                corBorda = '#38bdf8';
            } else {
                texto = '✅ QUASE LIVRE: Mantenha o rumo até cruzar a linha de segurança do canal.';
                corBorda = '#4ade80';
            }
        } else {
            // Modo Atracação
            if (ship.scenario === 'basin' && angleDeg > 45) {
                texto = '🔄 GIRO NA BACIA: Use rebocadores opostos (Proa/Popa) e leme para girar a proa para 090°.';
                corBorda = '#facc15';
            } else if (latSpeedCms > 15 && distMetros < 35) {
                texto = `⚠️ REDUZA VELOCIDADE LATERAL (${latSpeedCms.toFixed(1)} cm/s)! Segure com rebocadores em PUXAR!`;
                corBorda = '#f87171';
            } else if (desvioCentro > 45) {
                const dir = ship.x < ship.cx ? 'AVANTE' : 'ATRÁS';
                texto = `🎯 ALINHAR BERÇO: Use máquina ${dir} suave para centralizar o navio no retângulo verde.`;
                corBorda = '#facc15';
            } else if (angleDeg > 5) {
                texto = `📐 CORRIGIR PROA (${angleDeg.toFixed(1)}°): Equilibre os rebocadores de proa e popa para ficar paralelo.`;
                corBorda = '#facc15';
            } else if (distMetros > 15) {
                texto = `🚢 APROXIMAÇÃO (${distMetros}m): Empurre suavemente com os rebocadores mantendo toque < 12 cm/s.`;
                corBorda = '#38bdf8';
            } else if (distMetros > 3) {
                texto = `🐢 TOQUE FINAL (${distMetros}m): Reduza potência para 10-20% e encoste suavemente nas defensas.`;
                corBorda = '#38bdf8';
            } else if (securedCount < 6) {
                texto = `⚓ PASSAR ESPIAS (${securedCount}/6): Clique nos 6 botões amarelos de amarração para concluir!`;
                corBorda = '#4ade80';
            } else {
                texto = '🏆 ATRACAÇÃO CONCLUÍDA COM SUCESSO!';
                corBorda = '#4ade80';
            }
        }

        banner.innerHTML = texto;
        banner.style.borderColor = corBorda;
    }

    function iniciarMonitor() {
        criarBotaoTreino();
        criarBannerTreino();
        if (!monitorInterval) {
            monitorInterval = setInterval(atualizarInstrucao, 250);
        }
    }

    window.addEventListener('DOMContentLoaded', iniciarMonitor);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        iniciarMonitor();
    }
})();
