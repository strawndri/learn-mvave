// Lesson: Connections, power and apps
export default {
  id: 'connect',
  module: 'features',
  title: 'Connections, power and apps',
  minutes: 10,
  steps: [
    {
      title: 'The back of the keyboard',
      body: `<ul>
  <li><b>Power</b>: the switch turns the keyboard on and off;</li>
  <li><b>USB-C</b>: connects to the computer and charges the battery at the same time;</li>
  <li><b>Sustain</b>: 1/4 inch jack for a sustain pedal;</li>
  <li><b>Audio out</b>: 3.5 mm jack for headphones or speakers, with the built-in sound;</li>
  <li><b>MIDI out</b>: 3.5 mm jack. With an adapter, it sends notes to a hardware synth.</li>
</ul>
<p class="muted">Charging, the light is red; full, green. A full battery lasts about 10 hours.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Power</b>: the switch turns the keyboard on and off;</li>
  <li><b>USB</b>: USB-B port. Connects to the computer and charges the battery;</li>
  <li><b>Sustain</b>: 1/4 inch jack for a pedal. In CubeSuite you can change this port from Pedal to MIDI OUT and send notes to a hardware synth.</li>
</ul>
<p class="muted">Charging, the light is red; full, green. When the battery is low, the display blinks.</p>`
        }
      }
    },
    {
      title: 'With a cable',
      body: `<p>Plug the cable into the computer. Windows and Mac find the keyboard on their own, no driver. On a phone or tablet, use an OTG adapter.</p>
<p class="do">Click <b>Connect keyboard</b> at the top of the site and play a key. Below you see the messages it sends.</p>`,
      widget: { name: 'midiMonitor', props: {} }
    },
    {
      title: 'Without a cable (Bluetooth)',
      body: `<p class="do">Hold the <b>BT</b> button.</p>
<p>Light <i>blinking</i>: Bluetooth is on. Light <i>steady</i>: connected.</p>
<ul>
  <li><b>Mac</b>: Audio MIDI Setup, MIDI Studio, BT icon, find the keyboard and click Connect;</li>
  <li><b>Windows 10 or 11</b>: install BT MIDI Connector (QR code in the manual). Needs Bluetooth 5.0;</li>
  <li><b>iPhone, iPad and Android</b>: connect inside an app with Bluetooth MIDI, like GarageBand, FL Studio Mobile or Cubasis LE. On Android, MIDI BLE Connect also works.</li>
</ul>
<p class="muted">Next time it connects on its own. To use another computer, "forget" the keyboard on the old one.</p>`,
      stage: { focus: 'buttons' }
    },
    {
      title: 'Wireless adapters',
      body: `<p>M-VAVE sells two adapters, not in the box:</p>
<ul>
  <li><b>Adapter B</b>: plugs into the computer. Both lights on: connected;</li>
  <li><b>Adapter A</b>: plugs into the MIDI IN of a hardware synth, to play without cables.</li>
</ul>`
    },
    {
      title: 'Sound through the keyboard',
      body: `<p>The SMK-37 Pro is also a <b>sound card</b>: it plays the computer's sound through its audio out jack.</p>
<ul>
  <li><b>USB</b>: choose "SMK-37 Pro" as the computer's audio output;</li>
  <li><b>Bluetooth</b>: you see two names. "SMK-37 Pro" is audio and "SMK-37 Pro_BLE" is MIDI. Use "SMK-37 Pro" as the audio output.</li>
</ul>
<p class="muted">To record: on Windows, install a virtual ASIO driver; on Mac, use Core Audio. Or run an audio cable into your recorder.</p>`,
      variants: {
        smk25: {
          title: 'Where the sound comes from',
          body: `<p>The SMK-25 has no sound of its own and no audio jack. It only sends MIDI: the sound comes from the computer, the phone or a synth.</p>
<p class="muted">This site makes the sound for you. In other apps, choose the SMK-25 as the MIDI input.</p>`
        }
      }
    },
    {
      title: 'Apps for your keyboard',
      body: `<ul>
  <li><b>MIDI Suite</b> (Windows, Mac, iPhone, Android): changes the MIDI channel (1 to 16) and what each knob, fader and pad sends, and saves it in the 8 presets. Download it from m-vave.com/appdownload;</li>
  <li><b>MIDI Learn</b> in your music app: click a setting, then move a knob. It now controls that setting;</li>
  <li><b>Free apps</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) and Bandlab (all). Paid with free trials: Ableton Live, FL Studio, Cubase, Bitwig, Logic Pro.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>CubeSuite</b> (Android and iPhone, QR code in the manual): changes what knobs and pads send, the pedal port and more;</li>
  <li><b>MIDI Learn</b> in your music app: click a setting, then move a knob. It now controls that setting. The modulation strip too;</li>
  <li><b>Free apps</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) and Bandlab (all).</li>
</ul>`
        }
      }
    },
    {
      title: 'If the sound is late',
      body: `<p>The <b>delay</b> comes from the music app, not from the keyboard. Bluetooth adds very little.</p>
<p class="do">In the app, set the audio <b>buffer size</b> lower. 128 is usually fine. A smaller buffer uses more of the computer's power.</p>`
    }
  ]
};
