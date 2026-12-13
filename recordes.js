// Módulo Independente: Placar de Recordes Locais
(function() {
    const STORAGE_KEY = 'simulador_portuario_recordes_v1';

    function criarBotaoRecordes() {
        const configGroup = document.querySelector('.config-group');
        if (configGroup && !document.getElementById('btn-recordes')) {
            const btn = document.createElement('button');
            btn.id = 'btn-recordes';
            btn.innerText = '🏆 RECORDES';
            btn.style.background = '#d97706';
            btn.style.borderColor = '#fbbf24';
            btn.onclick = abrirModalRecordes;
            configGroup.appendChild(btn);
        }
    }

    function criarModalRecordes() {
        if (document.getElementById('modal-recordes')) return;
        const modal = document.createElement('div');
        modal.id = 'modal-recordes';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(7,13,28,0.9);display:none;align-items:center;justify-content:center;z-index:60;padding:15px;';
        modal.innerHTML = `
            <div style="background:#0b132b;border:2px solid #facc15;border-radius:10px;padding:20px;width:100%;max-width:600px;color:#f8fafc;box-shadow:0 15px 40px rgba(0,0,0,0.9);">
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3a506b;padding-bottom:10px;margin-bottom:15px;">
                    <h2 style="font-size:18px;color:#facc15;">🏆 TOP 10 MELHORES MANOBRAS</h2>
                    <button onclick="document.getElementById('modal-recordes').style.display='none'" style="background:#ef4444;border:none;padding:4px 10px;">X</button>
                </div>
                <div id="lista-recordes" style="max-height:300px;overflow-y:auto;font-size:12px;"></div>
                <div style="display:flex;justify-content:space-between;margin-top:15px;padding-top:10px;border-top:1px solid #1c2541;">
                    <button onclick="limparRecordes()" style="background:#7f1d1d;border-color:#f87171;">Limpar Histórico</button>
                    <button onclick="document.getElementById('modal-recordes').style.display='none'">Fechar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const originalGenerateReport = window.generateReport;
    window.generateReport = function(success, title, desc) {
        if (typeof originalGenerateReport === 'function') {
            originalGenerateReport(success, title, desc);
        }
        if (success) {
            salvarNovoRecorde();
        }
    };

    function salvarNovoRecorde() {
        const recordes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const pilotoInput = document.querySelector('.cert-pilot-input');
        const nomePiloto = (pilotoInput && pilotoInput.value.trim()) ? pilotoInput.value.trim() : 'Comandante';
        
        const novo = {
            piloto: nomePiloto,
            navio: document.getElementById('ship-tag')?.innerText || 'Navio',
            conceito: document.getElementById('report-grade')?.innerText || 'A',
            tempo: document.getElementById('rep-time')?.innerText || '00:00',
            impacto: document.getElementById('rep-impact')?.innerText.split(' ')[0] || '0.0',
            data: new Date().toLocaleDateString('pt-BR')
        };

        recordes.push(novo);
        recordes.sort((a, b) => a.conceito.localeCompare(b.conceito) || parseFloat(a.impacto) - parseFloat(b.impacto));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recordes.slice(0, 10)));
    }

    window.abrirModalRecordes = function() {
        criarModalRecordes();
        const recordes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const listaEl = document.getElementById('lista-recordes');

        if (recordes.length === 0) {
            listaEl.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:20px;">Nenhuma manobra concluída com sucesso ainda. Complete uma atracação para registrar seu recorde!</p>';
        } else {
            let html = '<table style="width:100%;border-collapse:collapse;text-align:left;">';
            html += '<tr style="color:#5bc0be;border-bottom:1px solid #3a506b;"><th style="padding:6px;">#</th><th>Navio</th><th>Conceito</th><th>Tempo</th><th>Toque</th></tr>';
            recordes.forEach((r, idx) => {
                const cor = r.conceito.includes('A') ? '#4ade80' : '#facc15';
                html += `<tr style="border-bottom:1px solid #1c2541;">
                    <td style="padding:6px;font-weight:bold;">${idx + 1}º</td>
                    <td>${r.navio.split(' ')[0]}<br><span style="font-size:10px;color:#94a3b8;">${r.data}</span></td>
                    <td style="color:${cor};font-weight:bold;">${r.conceito}</td>
                    <td>${r.tempo}</td>
                    <td>${r.impacto} cm/s</td>
                </tr>`;
            });
            html += '</table>';
            listaEl.innerHTML = html;
        }
        document.getElementById('modal-recordes').style.display = 'flex';
    };

    window.limparRecordes = function() {
        if (confirm('Deseja realmente apagar todo o histórico de recordes?')) {
            localStorage.removeItem(STORAGE_KEY);
            abrirModalRecordes();
        }
    };

    window.addEventListener('DOMContentLoaded', criarBotaoRecordes);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        criarBotaoRecordes();
    }
})();
