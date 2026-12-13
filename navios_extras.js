// Módulo Independente: Frota Completa Vetorial (Feeder, Panamax, Capesize, VLCC e Cruzeiro)
(function() {
    function adicionarOpcoesNoSelect() {
        const select = document.getElementById('ship-size');
        if (!select) return;

        if (!select.querySelector('option[value="vlcc"]')) {
            const optVlcc = document.createElement('option');
            optVlcc.value = 'vlcc';
            optVlcc.text = 'Superpetroleiro - VLCC (4 Reb • Alta Inércia)';
            select.appendChild(optVlcc);
        }

        if (!select.querySelector('option[value="cruise"]')) {
            const optCruise = document.createElement('option');
            optCruise.value = 'cruise';
            optCruise.text = 'Navio de Cruzeiro - Transatlântico (3 Reb • Vela Alta)';
            select.appendChild(optCruise);
        }
    }

    // Define toda a frota com estilo vetorial detalhado e proporções responsivas
    const origGetShipSpecs = window.getShipSpecs;
    window.getShipSpecs = function() {
        const specs = (typeof origGetShipSpecs === 'function') ? origGetShipSpecs() : {};
        const s = (typeof SCALE !== 'undefined') ? SCALE : 1.0;

        if (specs.small) {
            specs.small.hullStyle = 'feeder';
            specs.small.windFactor = 1.25;
        }
        if (specs.medium) {
            specs.medium.hullStyle = 'panamax';
            specs.medium.windFactor = 1.0;
        }
        if (specs.large) {
            specs.large.hullStyle = 'capesize';
            specs.large.windFactor = 1.05;
        }

        specs.vlcc = {
            tag: "SUPERPETROLEIRO VLCC (330m)",
            length: 285 * s,
            beam: 48 * s,
            mass: 5.8,
            tugCount: 4,
            tugForce: 26,
            windFactor: 0.9,
            hullStyle: 'vlcc',
            tugPositions: [
                { name: "C-HARPIA (PROA CENTRO)", short: "C-HARPIA", role: "bow", offsetRatio: 0.52 },
                { name: "C-CONDOR (POÇO VANTE)", short: "C-CONDOR", role: "side", offsetRatio: 0.34 },
                { name: "C-TURQUESA (POÇO RÉ)", short: "C-TURQUESA", role: "side", offsetRatio: -0.34 },
                { name: "C-ÁGATA (POPA CENTRO)", short: "C-ÁGATA", role: "stern", offsetRatio: -0.52 }
            ]
        };

        specs.cruise = {
            tag: "NAVIO DE CRUZEIRO (290m)",
            length: 245 * s,
            beam: 36 * s,
            mass: 2.6,
            tugCount: 3,
            tugForce: 21,
            windFactor: 2.2,
            hullStyle: 'cruise',
            tugPositions: [
                { name: "C-ÁGATA (PROA)", short: "C-ÁGATA", role: "side", offsetRatio: 0.38 },
                { name: "C-BRILHANTE (MEIO)", short: "C-BRILHANTE", role: "side", offsetRatio: 0.0 },
                { name: "C-PÉROLA (POPA)", short: "C-PÉROLA", role: "side", offsetRatio: -0.38 }
            ]
        };

        return specs;
    };

    // Desabilita os PNGs antigos para que todos os 5 navios usem o desenho vetorial de alta nitidez
    if (typeof IMG_ASSETS !== 'undefined') {
        IMG_ASSETS.small = { complete: false, naturalWidth: 0 };
        IMG_ASSETS.medium = { complete: false, naturalWidth: 0 };
        IMG_ASSETS.large = { complete: false, naturalWidth: 0 };
    }

    // Ajusta a força do vento conforme a área vélica de cada tipo de navio
    const origResetSimulation = window.resetSimulation;
    window.resetSimulation = function() {
        adicionarOpcoesNoSelect();
        if (typeof origResetSimulation === 'function') {
            origResetSimulation();
        }
        const previewEl = document.getElementById('img-ship-preview');
        if (previewEl) previewEl.style.display = 'none';

        if (typeof ship !== 'undefined' && ship.spec && ship.spec.windFactor && typeof envForce !== 'undefined') {
            const wf = ship.spec.windFactor;
            envForce.fx *= wf;
            envForce.fy *= wf;
            if (wf > 1.5 && envForce.fy !== 0 && !envForce.label.includes('VELA')) {
                envForce.label += " [EFEITO VELA ELEVADO]";
            }
        }
    };

    function desenharCascoBase(s, halfL, halfB, fill, stroke) {
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-halfL + 10 * s, -halfB);
        ctx.lineTo(halfL - 34 * s, -halfB);
        ctx.quadraticCurveTo(halfL + 6 * s, -halfB + 4 * s, halfL + 17 * s, 0);
        ctx.quadraticCurveTo(halfL + 6 * s, halfB - 4 * s, halfL - 34 * s, halfB);
        ctx.lineTo(-halfL + 10 * s, halfB);
        ctx.quadraticCurveTo(-halfL, 0, -halfL + 10 * s, -halfB);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    function desenharPassadicoPopa(s, halfL, halfB, beam) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-halfL + 14 * s, -halfB + 4 * s, 18 * s, beam - 8 * s);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-halfL + 26 * s, -halfB + 2 * s, 5 * s, beam - 4 * s);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-halfL + 8 * s, -3 * s, 6 * s, 6 * s);
    }

    // Desenha os detalhes vetoriais de todos os 5 navios sobre o casco base
    const origDraw = window.draw;
    window.draw = function() {
        if (typeof origDraw === 'function') {
            origDraw();
        }
        if (typeof ship === 'undefined' || !ship.spec || !ship.spec.hullStyle) return;
        if (typeof ctx === 'undefined') return;

        const s = (typeof SCALE !== 'undefined') ? SCALE : 1.0;
        const halfL = ship.spec.length / 2;
        const halfB = ship.spec.beam / 2;
        const style = ship.spec.hullStyle;

        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.heading);

        if (style === 'feeder') {
            // Porta-contêineres Feeder: casco azul-petróleo com pilhas coloridas de contêineres
            desenharCascoBase(s, halfL, halfB, '#0369a1', '#f8fafc');
            const cores = ['#ea580c', '#16a34a', '#dc2626', '#eab308', '#2563eb'];
            const cols = 4;
            const rows = 3;
            const areaW = ship.spec.length - 68 * s;
            const boxW = (areaW / cols) - 3 * s;
            const boxH = ((ship.spec.beam - 8 * s) / rows) - 1.5 * s;

            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                    ctx.fillStyle = cores[(c + r * 2) % cores.length];
                    const bx = -halfL + 36 * s + c * (boxW + 3 * s);
                    const by = -halfB + 4 * s + r * (boxH + 1.5 * s);
                    ctx.fillRect(bx, by, boxW, boxH);
                }
            }
            desenharPassadicoPopa(s, halfL, halfB, ship.spec.beam);

        } else if (style === 'panamax') {
            // Graneleiro Panamax: casco grafite/azul-escuro com 5 porões cinza-metálico e guindastes
            desenharCascoBase(s, halfL, halfB, '#1e293b', '#f8fafc');
            const hatches = 5;
            const areaW = ship.spec.length - 72 * s;
            const hW = (areaW / hatches) - 5 * s;
            for (let i = 0; i < hatches; i++) {
                const hx = -halfL + 38 * s + i * (hW + 5 * s);
                ctx.fillStyle = '#64748b';
                ctx.fillRect(hx, -halfB + 5 * s, hW, ship.spec.beam - 10 * s);
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 1;
                ctx.strokeRect(hx, -halfB + 5 * s, hW, ship.spec.beam - 10 * s);
            }
            desenharPassadicoPopa(s, halfL, halfB, ship.spec.beam);

        } else if (style === 'capesize') {
            // Mineraleiro Capesize: casco preto/vermelho-óxido com 7 porões largos de minério
            desenharCascoBase(s, halfL, halfB, '#0f172a', '#f8fafc');
            // Faixa lateral vermelha no convés
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(-halfL + 34 * s, -halfB + 2 * s, ship.spec.length - 66 * s, ship.spec.beam - 4 * s);

            const hatches = 7;
            const areaW = ship.spec.length - 74 * s;
            const hW = (areaW / hatches) - 4 * s;
            for (let i = 0; i < hatches; i++) {
                const hx = -halfL + 38 * s + i * (hW + 4 * s);
                ctx.fillStyle = '#475569';
                ctx.fillRect(hx, -halfB + 6 * s, hW, ship.spec.beam - 12 * s);
                ctx.strokeStyle = '#e2e8f0';
                ctx.lineWidth = 1;
                ctx.strokeRect(hx, -halfB + 6 * s, hW, ship.spec.beam - 12 * s);
            }
            desenharPassadicoPopa(s, halfL, halfB, ship.spec.beam);

        } else if (style === 'vlcc') {
            // Superpetroleiro VLCC: casco vermelho-escuro com tubulações e manifold amarelo
            desenharCascoBase(s, halfL, halfB, '#7f1d1d', '#f8fafc');
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2 * s;
            ctx.beginPath();
            ctx.moveTo(-halfL + 38 * s, 0);
            ctx.lineTo(halfL - 25 * s, 0);
            ctx.stroke();

            ctx.fillStyle = '#eab308';
            ctx.fillRect(-6 * s, -halfB + 4 * s, 12 * s, ship.spec.beam - 8 * s);
            desenharPassadicoPopa(s, halfL, halfB, ship.spec.beam);

        } else if (style === 'cruise') {
            // Navio de Cruzeiro: casco azul-marinho, superestrutura branca multi-decks e piscinas
            desenharCascoBase(s, halfL, halfB, '#1e3a8a', '#f8fafc');
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-halfL + 14 * s, -halfB + 4 * s, ship.spec.length - 56 * s, ship.spec.beam - 8 * s);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(-15 * s, -5 * s, 18 * s, 10 * s);
            ctx.fillRect(20 * s, -5 * s, 18 * s, 10 * s);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(-halfL + 42 * s, -6 * s, 14 * s, 12 * s);
        }

        // Redesenha os rebocadores por cima para nunca ficarem ocultos pelo casco vetorial
        if (typeof tugs !== 'undefined' && typeof drawCamorimTug === 'function') {
            tugs.forEach((tug, idx) => {
                if (!tug.active) return;
                let attachX = 0, attachY = 0, tugX = 0, tugY = 0, tugAngle = 0;
                if (tug.role === 'bow') {
                    attachX = halfL + (16 * s); attachY = 0; tugX = halfL + (34 * s); tugY = 0;
                    tugAngle = tug.mode === 'push' ? -Math.PI / 2 : (tug.mode === 'pull' ? Math.PI / 2 : 0);
                } else if (tug.role === 'stern') {
                    attachX = -halfL + (4 * s); attachY = 0; tugX = -halfL - (26 * s); tugY = 0;
                    tugAngle = tug.mode === 'push' ? -Math.PI / 2 : (tug.mode === 'pull' ? Math.PI / 2 : Math.PI);
                } else {
                    attachX = tug.offsetRatio * halfL; attachY = halfB; tugX = attachX; tugY = halfB + (18 * s);
                    tugAngle = tug.mode === 'pull' ? Math.PI / 2 : -Math.PI / 2;
                }
                ctx.strokeStyle = tug.mode !== 'stop' ? '#38bdf8' : '#cbd5e1';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(attachX, attachY);
                ctx.lineTo(tugX, tugY);
                ctx.stroke();
                drawCamorimTug(tugX, tugY, tugAngle, tug, idx);
            });
        }

        ctx.restore();
    };

    window.addEventListener('DOMContentLoaded', adicionarOpcoesNoSelect);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        adicionarOpcoesNoSelect();
    }
})();
