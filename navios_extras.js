// Módulo Independente: Novas Embarcações (Petroleiro VLCC e Navio de Cruzeiro)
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

    // Expande getShipSpecs para suportar VLCC e Cruzeiro mantendo proporções responsivas
    const origGetShipSpecs = window.getShipSpecs;
    window.getShipSpecs = function() {
        const specs = (typeof origGetShipSpecs === 'function') ? origGetShipSpecs() : {};
        const s = (typeof SCALE !== 'undefined') ? SCALE : 1.0;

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
            windFactor: 2.2, // Alta área vélica: vento lateral empurra 2.2x mais forte
            hullStyle: 'cruise',
            tugPositions: [
                { name: "C-ÁGATA (PROA)", short: "C-ÁGATA", role: "side", offsetRatio: 0.38 },
                { name: "C-BRILHANTE (MEIO)", short: "C-BRILHANTE", role: "side", offsetRatio: 0.0 },
                { name: "C-PÉROLA (POPA)", short: "C-PÉROLA", role: "side", offsetRatio: -0.38 }
            ]
        };

        return specs;
    };

    // Intercepta resetSimulation para ajustar a física ambiental específica de cada casco
    const origResetSimulation = window.resetSimulation;
    window.resetSimulation = function() {
        adicionarOpcoesNoSelect();
        if (typeof origResetSimulation === 'function') {
            origResetSimulation();
        }
        if (typeof ship !== 'undefined' && ship.spec && ship.spec.windFactor && typeof envForce !== 'undefined') {
            const wf = ship.spec.windFactor;
            envForce.fx *= wf;
            envForce.fy *= wf;
            if (wf > 1.5 && envForce.fy !== 0) {
                envForce.label += " [EFEITO VELA ELEVADO]";
            }
        }
    };

    // Desenho detalhado customizado para VLCC e Cruzeiro caso não haja imagem PNG específica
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

        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.heading);

        if (ship.spec.hullStyle === 'vlcc') {
            // Casco vermelho-escuro de petroleiro com convés de tubulações e passadiço a ré
            ctx.fillStyle = '#7f1d1d';
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-halfL + 10 * s, -halfB);
            ctx.lineTo(halfL - 34 * s, -halfB);
            ctx.quadraticCurveTo(halfL + 8 * s, -halfB + 4 * s, halfL + 18 * s, 0);
            ctx.quadraticCurveTo(halfL + 8 * s, halfB - 4 * s, halfL - 34 * s, halfB);
            ctx.lineTo(-halfL + 10 * s, halfB);
            ctx.quadraticCurveTo(-halfL, 0, -halfL + 10 * s, -halfB);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Tubulações centrais e manifolds de carga
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2 * s;
            ctx.beginPath();
            ctx.moveTo(-halfL + 38 * s, 0);
            ctx.lineTo(halfL - 25 * s, 0);
            ctx.stroke();

            ctx.fillStyle = '#eab308';
            ctx.fillRect(-6 * s, -halfB + 4 * s, 12 * s, ship.spec.beam - 8 * s);

            // Superestrutura branca na popa
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-halfL + 14 * s, -halfB + 5 * s, 20 * s, ship.spec.beam - 10 * s);
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(-halfL + 28 * s, -halfB + 2 * s, 5 * s, ship.spec.beam - 4 * s);
        } else if (ship.spec.hullStyle === 'cruise') {
            // Casco azul-marinho e superestrutura branca multi-decks de transatlântico
            ctx.fillStyle = '#1e3a8a';
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-halfL + 8 * s, -halfB);
            ctx.lineTo(halfL - 42 * s, -halfB);
            ctx.quadraticCurveTo(halfL + 6 * s, -halfB + 5 * s, halfL + 20 * s, 0);
            ctx.quadraticCurveTo(halfL + 6 * s, halfB - 5 * s, halfL - 42 * s, halfB);
            ctx.lineTo(-halfL + 8 * s, halfB);
            ctx.quadraticCurveTo(-halfL, 0, -halfL + 8 * s, -halfB);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Decks superiores brancos e piscinas azuis
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-halfL + 14 * s, -halfB + 4 * s, ship.spec.length - 56 * s, ship.spec.beam - 8 * s);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(-15 * s, -5 * s, 18 * s, 10 * s);
            ctx.fillRect(20 * s, -5 * s, 18 * s, 10 * s);
            // Chaminé vermelha/azul
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(-halfL + 42 * s, -6 * s, 14 * s, 12 * s);
        }

        ctx.restore();
    };

    window.addEventListener('DOMContentLoaded', adicionarOpcoesNoSelect);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        adicionarOpcoesNoSelect();
    }
})();
