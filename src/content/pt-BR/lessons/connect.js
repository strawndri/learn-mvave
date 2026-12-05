// Lição: Conexões, energia e programas
export default {
  id: 'connect',
  module: 'features',
  title: 'Conexões, energia e programas',
  minutes: 10,
  steps: [
    {
      title: 'A parte de trás do teclado',
      body: `<ul>
  <li><b>Power</b>: a chave liga e desliga o teclado;</li>
  <li><b>USB-C</b>: conecta ao computador e carrega a bateria ao mesmo tempo;</li>
  <li><b>Sustain</b>: entrada de 1/4 de polegada para pedal de sustain;</li>
  <li><b>Audio out</b>: saída de 3,5 mm para fones ou caixas, com o som interno;</li>
  <li><b>MIDI out</b>: saída de 3,5 mm. Com um adaptador, envia notas para um sintetizador.</li>
</ul>
<p class="muted">Carregando, a luz fica vermelha; cheia, verde. A bateria dura cerca de 10 horas.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Power</b>: a chave liga e desliga o teclado;</li>
  <li><b>USB</b>: porta USB-B. Conecta ao computador e carrega a bateria;</li>
  <li><b>Sustain</b>: entrada de 1/4 de polegada para pedal. No CubeSuite você pode trocar essa porta de Pedal para MIDI OUT e enviar notas a um sintetizador.</li>
</ul>
<p class="muted">Carregando, a luz fica vermelha; cheia, verde. Com bateria fraca, o visor pisca.</p>`
        }
      }
    },
    {
      title: 'Com cabo',
      body: `<p>Ligue o cabo no computador. Windows e Mac acham o teclado sozinhos, sem driver. No celular ou tablet, use um adaptador OTG.</p>
<p class="do">Clique em <b>Conectar teclado</b> no alto do site e toque uma tecla. Abaixo aparecem as mensagens que ele envia.</p>`,
      widget: { name: 'midiMonitor', props: {} }
    },
    {
      title: 'Sem cabo (Bluetooth)',
      body: `<p class="do">Segure o botão <b>BT</b>.</p>
<p>Luz <i>piscando</i>: Bluetooth ligado. Luz <i>acesa</i>: conectado.</p>
<ul>
  <li><b>Mac</b>: Audio MIDI Setup, MIDI Studio, ícone BT, ache o teclado e clique em Connect;</li>
  <li><b>Windows 10 ou 11</b>: instale o BT MIDI Connector (QR code no manual). Precisa de Bluetooth 5.0;</li>
  <li><b>iPhone, iPad e Android</b>: conecte dentro de um app com Bluetooth MIDI, como GarageBand, FL Studio Mobile ou Cubasis LE. No Android também serve o MIDI BLE Connect.</li>
</ul>
<p class="muted">Depois ele conecta sozinho. Para usar em outro computador, "esqueça" o teclado no antigo.</p>`,
      stage: { focus: 'buttons' }
    },
    {
      title: 'Adaptadores sem fio',
      body: `<p>A M-VAVE vende dois adaptadores, que não vêm na caixa:</p>
<ul>
  <li><b>Adapter B</b>: liga no computador. Duas luzes acesas: conectado;</li>
  <li><b>Adapter A</b>: liga no MIDI IN de um sintetizador, para tocar sem cabos.</li>
</ul>`
    },
    {
      title: 'Som pelo teclado',
      body: `<p>O SMK-37 Pro também é uma <b>placa de som</b>: ele toca o som do computador pela saída de áudio dele.</p>
<ul>
  <li><b>USB</b>: escolha "SMK-37 Pro" como saída de áudio do computador;</li>
  <li><b>Bluetooth</b>: aparecem dois nomes. "SMK-37 Pro" é áudio e "SMK-37 Pro_BLE" é MIDI. Use "SMK-37 Pro" como saída de áudio.</li>
</ul>
<p class="muted">Para gravar: no Windows, instale um driver ASIO virtual; no Mac, use o Core Audio. Ou ligue um cabo de áudio no seu gravador.</p>`,
      variants: {
        smk25: {
          title: 'De onde vem o som',
          body: `<p>O SMK-25 não tem som próprio nem saída de áudio. Ele só envia MIDI: o som vem do computador, do celular ou de um sintetizador.</p>
<p class="muted">Este site faz o som para você. Em outros apps, escolha o SMK-25 como entrada MIDI.</p>`
        }
      }
    },
    {
      title: 'Programas para o seu teclado',
      body: `<ul>
  <li><b>MIDI Suite</b> (Windows, Mac, iPhone, Android): muda o canal MIDI (1 a 16) e o que cada knob, fader e pad envia, e salva nos 8 presets. Baixe em m-vave.com/appdownload;</li>
  <li><b>MIDI Learn</b> no seu app de música: clique em um ajuste e mexa em um knob. Ele passa a controlar o ajuste;</li>
  <li><b>Apps grátis</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) e Bandlab (todos). Pagos, com teste grátis: Ableton Live, FL Studio, Cubase, Bitwig, Logic Pro.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>CubeSuite</b> (Android e iPhone, QR code no manual): muda o que knobs e pads enviam, a porta do pedal e mais;</li>
  <li><b>MIDI Learn</b> no seu app de música: clique em um ajuste e mexa em um knob. Ele passa a controlar o ajuste. A faixa de modulação também;</li>
  <li><b>Apps grátis</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) e Bandlab (todos).</li>
</ul>`
        }
      }
    },
    {
      title: 'Se o som atrasa',
      body: `<p>O <b>atraso</b> vem do app de música, não do teclado. O Bluetooth acrescenta muito pouco.</p>
<p class="do">No app, diminua o <b>buffer size</b> do áudio. 128 costuma servir. Um buffer menor usa mais força do computador.</p>`
    }
  ]
};
