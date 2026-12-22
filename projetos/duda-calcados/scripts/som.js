/* Efeitos sonoros opcionais do conceito Duda Calçados.
   São sintetizados na hora com a Web Audio API: não há arquivo de áudio nem licença de terceiros.
   Começam desligados. O contexto de áudio só é criado quando a pessoa liga o som. */
(function (g) {
  'use strict';

  function criarSom(Contexto) {
    var ctx = null, ligado = false, ruido = null;

    function contexto() {
      if (!ctx && Contexto) ctx = new Contexto();
      return ctx;
    }
    function ligar() {
      var c = contexto();
      if (!c) return false;
      if (c.state === 'suspended' && c.resume) c.resume();
      ligado = true;
      return true;
    }
    function desligar() { ligado = false; return false; }
    function alternar() { return ligado ? desligar() : ligar(); }

    // Ruído com um pouco de grave, base de todos os sons de papelão e papel.
    function bufferRuido(c) {
      if (ruido) return ruido;
      var n = Math.floor(c.sampleRate * 1.2), grave = 0;
      ruido = c.createBuffer(1, n, c.sampleRate);
      var d = ruido.getChannelData(0);
      for (var i = 0; i < n; i++) {
        var branco = Math.random() * 2 - 1;
        grave = (grave + 0.04 * branco) / 1.04;
        d[i] = branco * 0.55 + grave * 6;
      }
      return ruido;
    }
    function grao(c, t0, dur, tipo, f0, f1, q, pico) {
      var fonte = c.createBufferSource(), filtro = c.createBiquadFilter(), ganho = c.createGain();
      fonte.buffer = bufferRuido(c);
      filtro.type = tipo;
      filtro.Q.value = q;
      filtro.frequency.setValueAtTime(f0, t0);
      if (f1) filtro.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      ganho.gain.setValueAtTime(0.0001, t0);
      ganho.gain.linearRampToValueAtTime(pico, t0 + Math.min(0.03, dur * 0.3));
      ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      fonte.connect(filtro);
      filtro.connect(ganho);
      ganho.connect(c.destination);
      fonte.start(t0, Math.random() * 0.6, dur + 0.05);
    }
    function nota(c, t0, f0, f1, dur, pico) {
      var osc = c.createOscillator(), ganho = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t0);
      if (f1) osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      ganho.gain.setValueAtTime(0.0001, t0);
      ganho.gain.linearRampToValueAtTime(pico, t0 + 0.012);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(ganho);
      ganho.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    }

    var EFEITOS = {
      // Caixa de papelão saindo da prateleira: atrito que sobe e um toque surdo ao pousar.
      deslizar: function (c, t) {
        grao(c, t, 0.42, 'bandpass', 500, 1500, 0.8, 0.15);
        grao(c, t + 0.62, 0.14, 'lowpass', 260, 120, 0.7, 0.2);
      },
      // Tampa: atrito curto do encaixe, o "pof" do ar e a tampa batendo atrás.
      tampa: function (c, t) {
        grao(c, t, 0.2, 'bandpass', 900, 2200, 0.9, 0.12);
        nota(c, t + 0.03, 120, 70, 0.16, 0.11);
        grao(c, t + 0.4, 0.1, 'lowpass', 420, 200, 0.7, 0.09);
      },
      // Papel de seda: vários estalinhos agudos e curtos, espalhados.
      seda: function (c, t) {
        for (var i = 0; i < 18; i++) {
          grao(c, t + Math.random() * 0.9, 0.03 + Math.random() * 0.07, 'highpass',
            3200 + Math.random() * 3600, null, 0.6, 0.025 + Math.random() * 0.05);
        }
      },
      // Confirmação: duas notas suaves.
      confirma: function (c, t) {
        nota(c, t, 784, null, 0.3, 0.08);
        nota(c, t + 0.11, 1175, null, 0.45, 0.07);
      }
    };

    function tocar(nome) {
      if (!ligado || !EFEITOS[nome]) return false;
      var c = contexto();
      if (!c) return false;
      try { EFEITOS[nome](c, c.currentTime + 0.01); } catch (e) { return false; }
      return true;
    }

    return {
      ligar: ligar, desligar: desligar, alternar: alternar, tocar: tocar,
      estaLigado: function () { return ligado; },
      efeitos: Object.keys(EFEITOS)
    };
  }

  var Som = { criarSom: criarSom };
  if (typeof module !== 'undefined') module.exports = Som; else g.Som = Som;
})(this);
