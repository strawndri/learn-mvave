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
  <li><b>Sustain</b>: uma entrada de 1/4 de polegada para um pedal de sustain;</li>
  <li><b>Audio out</b>: uma saída de 3,5 mm para fones ou caixas de som, para o som interno;</li>
  <li><b>MIDI out</b>: uma saída de 3,5 mm. Com um adaptador de 3,5 mm para MIDI, ela envia notas para um sintetizador.</li>
</ul>
<p class="muted">Enquanto carrega, a luz fica vermelha. Quando a bateria está cheia, ela fica verde. Uma bateria cheia dura cerca de 10 horas.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Power</b>: a chave liga e desliga o teclado;</li>
  <li><b>USB</b>: uma porta USB-B. Ela conecta ao computador e carrega a bateria ao mesmo tempo;</li>
  <li><b>Sustain</b>: uma entrada de 1/4 de polegada para um pedal de sustain. No programa CubeSuite você pode mudar essa porta de Pedal para MIDI OUT, para enviar notas a um sintetizador.</li>
</ul>
<p class="muted">Enquanto carrega, a luz fica vermelha. Quando a bateria está cheia, ela fica verde. Quando a bateria está fraca, o visor pisca.</p>`
        }
      }
    },
    {
      title: 'Com cabo',
      body: `<p>Ligue o cabo no computador. O Windows e o Mac encontram o teclado sozinhos: você não precisa de driver. No celular ou no tablet, use um adaptador OTG.</p>
<p>Depois clique em <b>Conectar teclado</b> no alto deste site e toque uma tecla. Abaixo você vê todas as mensagens que o teclado envia.</p>`,
      widget: { name: 'midiMonitor', props: {} }
    },
    {
      title: 'Sem cabo (Bluetooth)',
      body: `<p>Segure o botão <b>BT</b>. Quando a luz piscar, o Bluetooth está ligado. Quando a luz ficar acesa, o teclado está conectado.</p>
<ul>
  <li><b>Mac</b>: abra o Audio MIDI Setup, depois o MIDI Studio, clique no ícone BT, ache o teclado e clique em Connect;</li>
  <li><b>Windows 10 ou 11</b>: instale primeiro o programa BT MIDI Connector (o QR code está no manual). O Windows precisa de Bluetooth 5.0;</li>
  <li><b>iPhone, iPad e Android</b>: conecte dentro de um programa que conheça Bluetooth MIDI, como GarageBand, FL Studio Mobile ou Cubasis LE. No Android você também pode usar o programa MIDI BLE Connect.</li>
</ul>
<p class="muted">Da próxima vez o teclado conecta sozinho. Para usar em outro computador, primeiro "esqueça" o teclado no computador antigo.</p>`,
      stage: { focus: 'buttons' }
    },
    {
      title: 'Adaptadores sem fio',
      body: `<p>A M-VAVE vende dois adaptadores pequenos, que não vêm na caixa:</p>
<ul>
  <li>O <b>Adapter B</b> liga no computador. Quando as duas luzes ficam acesas, ele está conectado;</li>
  <li>O <b>Adapter A</b> liga no MIDI IN de um sintetizador, para você tocar sem cabos.</li>
</ul>`
    },
    {
      title: 'Som pelo teclado',
      body: `<p>O SMK-37 Pro também é uma pequena placa de som. Ele pode tocar o som do computador pela saída de áudio dele:</p>
<ul>
  <li><b>Com USB</b>: escolha "SMK-37 Pro" como saída de áudio do computador;</li>
  <li><b>Com Bluetooth</b>: você vê dois nomes. "SMK-37 Pro" é para áudio e "SMK-37 Pro_BLE" é para MIDI. Conecte em "SMK-37 Pro" e escolha ele como saída de áudio.</li>
</ul>
<p>Você pode tocar o som do computador e o som interno ao mesmo tempo.</p>
<p class="muted">Para gravar: no Windows instale um driver ASIO virtual, no Mac use o Core Audio. Depois escolha "SMK37 Pro" como entrada no seu programa de gravação. Ou use um cabo de áudio ligado ao seu gravador.</p>`,
      variants: {
        smk25: {
          title: 'De onde vem o som',
          body: `<p>O SMK-25 não tem som próprio e não tem saída de áudio. Ele só envia mensagens MIDI: o som vem do computador, do celular ou de um sintetizador.</p>
<p class="muted">Este site faz o som para você. Em outros programas, escolha o SMK-25 como entrada MIDI.</p>`
        }
      }
    },
    {
      title: 'Programas para o seu teclado',
      body: `<ul>
  <li><b>MIDI Suite</b> (Windows, Mac, iPhone, Android): muda o canal MIDI (1 a 16) das teclas e dos pads, o que cada knob, fader e pad envia, e salva tudo nos 8 presets. Baixe em m-vave.com/appdownload;</li>
  <li><b>MIDI Learn</b> no seu programa de música: clique em um ajuste do programa e depois mexa em um knob. Agora esse knob controla o ajuste;</li>
  <li><b>Programas de música grátis</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) e Bandlab (todos). Pagos, com teste grátis: Ableton Live, FL Studio, Cubase, Bitwig, Logic Pro.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>CubeSuite</b> (Android e iPhone, QR code no manual): muda o que os knobs e os pads enviam, a porta do pedal e mais;</li>
  <li><b>MIDI Learn</b> no seu programa de música: clique em um ajuste do programa e depois mexa em um knob. Agora esse knob controla o ajuste. A faixa de modulação também pode ser ligada assim;</li>
  <li><b>Programas de música grátis</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) e Bandlab (todos).</li>
</ul>`
        }
      }
    },
    {
      title: 'Se o som atrasa',
      body: `<p>O atraso vem do programa de música, não do teclado. O Bluetooth acrescenta muito pouco.</p>
<ul>
  <li>No programa, diminua o <b>buffer size</b> (tamanho do buffer) do áudio. 128 costuma servir;</li>
  <li>Um buffer menor usa mais força do computador.</li>
</ul>`
    }
  ]
};
