// Lesson: Comece aqui
export default {
  id: 'start',
  module: 'start',
  title: 'Comece aqui',
  minutes: 5,
  steps: [
    {
      title: 'O que é o seu teclado',
      body: `<p>O {device} é um <b>teclado controlador MIDI</b>. Ele manda as notas para o computador ou o celular. O som sai de lá.</p>
<p class="muted">Os botões mudam um pouco entre o Pro e o Elite. Na dúvida, veja o manual do seu.</p>`,
      variants: {
        smk25: {
          body: `<p>O {device} é um <b>teclado controlador MIDI</b>. Ele manda as notas para o computador ou o celular. O som sai de lá.</p>
<p class="muted">Ele tem 25 teclas, 8 pads e 8 botões giratórios. Na dúvida, veja o manual.</p>`
        }
      }
    },
    {
      title: 'Conecte',
      body: `<ol>
  <li>Ligue o teclado no computador com o cabo {usb} da caixa;</li>
  <li>Abra este site no <b>Chrome</b> ou no <b>Edge</b>;</li>
  <li>No topo do site, clique em <b>Conectar teclado</b> e aceite;</li>
  <li>Toque uma tecla: ela acende na tela.</li>
</ol>`,
      hint: 'Se aparecer "permissão negada", clique no cadeado ao lado do endereço e libere o MIDI.'
    },
    {
      title: 'Teste o som',
      body: '<p class="do">Sem teclado? Clique nas teclas ou use <kbd>A</kbd> a <kbd>K</kbd> no computador.</p><p><kbd>Z</kbd> e <kbd>X</kbd> mudam a <b>oitava</b>.</p>',
      stage: { focus: 'keys' }
    },
    {
      title: 'Como estudar',
      body: `<ul>
  <li>Siga as lições na ordem;</li>
  <li>Cada lição tem passos curtos: leia, toque e avance;</li>
  <li>Pratique um pouco todo dia.</li>
</ul>`
    }
  ]
};
