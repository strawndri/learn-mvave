// Lição: O que é um teclado MIDI (só para quem nunca usou um: veja `profiles`)
export default {
  id: 'midi-basics',
  module: 'start',
  title: 'Antes de começar',
  minutes: 5,
  profiles: ['beginner'],
  steps: [
    {
      title: 'Um teclado que envia notas',
      body: `<p>O seu {device} é um <b>controlador MIDI</b>. Ele <i>não faz som</i> sozinho. Quando você aperta uma tecla, ele manda uma mensagem para o computador: <b>qual tecla</b>, <b>com que força</b> e <b>por quanto tempo</b>.</p>`
    },
    {
      title: 'De onde vem o som',
      body: `<p>Neste site, o som é feito pelo navegador e sai do computador, nas caixas ou no fone. O teclado não tem alto-falante.</p>
<p>As mesmas teclas tocam piano, órgão ou sintetizador. Cada som se chama <b>timbre</b> (ou <b>patch</b>).</p>`,
      hint: 'Sem som? Volte à página inicial e use o teste de som.'
    },
    {
      title: 'Aperte uma tecla',
      body: '<p class="do">Aperte qualquer tecla do {device} ou clique em uma na tela.</p><p>A tecla acende e você ouve o som.</p>',
      stage: { focus: 'keys' },
      task: { type: 'key' },
      hint: 'Qualquer tecla serve, branca ou preta. Se não ouvir nada, confira o volume no ⚙ do topo.'
    },
    {
      title: 'O que você vai aprender',
      body: `<ul>
  <li><b>Notas</b>: os nomes das teclas;</li>
  <li><b>Escalas</b>: notas que soam bem juntas;</li>
  <li><b>Acordes</b>: várias notas ao mesmo tempo;</li>
  <li><b>Timbres</b>: o mesmo som em versões diferentes;</li>
  <li>Depois, os botões, pads e knobs do seu {device}.</li>
</ul>
<p class="muted">Cada lição explica as palavras que usa.</p>`
    }
  ]
};
