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
  <li><b>Sustain</b>: a 1/4 inch jack for a sustain pedal;</li>
  <li><b>Audio out</b>: a 3.5 mm jack for headphones or speakers, for the built-in sound;</li>
  <li><b>MIDI out</b>: a 3.5 mm jack. With a 3.5 mm to MIDI adapter it sends notes to a hardware synth.</li>
</ul>
<p class="muted">While it charges, the light is red. When the battery is full, it turns green. A full battery lasts about 10 hours.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Power</b>: the switch turns the keyboard on and off;</li>
  <li><b>USB</b>: a USB-B port. It connects to the computer and charges the battery at the same time;</li>
  <li><b>Sustain</b>: a 1/4 inch jack for a sustain pedal. In the CubeSuite app you can change this port from Pedal to MIDI OUT, to send notes to a hardware synth.</li>
</ul>
<p class="muted">While it charges, the light is red. When the battery is full, it turns green. When the battery is low, the display blinks.</p>`
        }
      }
    },
    {
      title: 'With a cable',
      body: `<p>Plug the cable into the computer. Windows and Mac find the keyboard on their own: you do not need a driver. On a phone or tablet, use an OTG adapter.</p>
<p>Then click <b>Connect keyboard</b> at the top of this site and play a key. Below you can see every message the keyboard sends.</p>`,
      widget: { name: 'midiMonitor', props: {} }
    },
    {
      title: 'Without a cable (Bluetooth)',
      body: `<p>Hold the <b>BT</b> button. When the light blinks, Bluetooth is on. When the light stays on, the keyboard is connected.</p>
<ul>
  <li><b>Mac</b>: open Audio MIDI Setup, then MIDI Studio, click the BT icon, find the keyboard and click Connect;</li>
  <li><b>Windows 10 or 11</b>: install the BT MIDI Connector app first (the QR code is in the manual). Windows needs Bluetooth 5.0;</li>
  <li><b>iPhone, iPad and Android</b>: connect inside an app that knows Bluetooth MIDI, like GarageBand, FL Studio Mobile or Cubasis LE. On Android you can also use the MIDI BLE Connect app.</li>
</ul>
<p class="muted">The keyboard connects again on its own next time. To use it with another computer, first "forget" it on the old one.</p>`,
      stage: { focus: 'buttons' }
    },
    {
      title: 'Wireless adapters',
      body: `<p>M-VAVE sells two small adapters, not in the box:</p>
<ul>
  <li><b>Adapter B</b> plugs into the computer. When both lights stay on, it is connected;</li>
  <li><b>Adapter A</b> plugs into the MIDI IN of a hardware synth, so you play it without cables.</li>
</ul>`
    },
    {
      title: 'Sound through the keyboard',
      body: `<p>The SMK-37 Pro is also a small sound card. It can play the computer's sound through its audio out jack:</p>
<ul>
  <li><b>With USB</b>: choose "SMK-37 Pro" as the audio output of the computer;</li>
  <li><b>With Bluetooth</b>: you see two names. "SMK-37 Pro" is for audio and "SMK-37 Pro_BLE" is for MIDI. Connect to "SMK-37 Pro" and choose it as the audio output.</li>
</ul>
<p>You can play the computer's sound and the built-in sound at the same time.</p>
<p class="muted">To record: on Windows install a virtual ASIO driver, on Mac use Core Audio. Then choose "SMK37 Pro" as the input in your recording app. Or use an audio cable into your recorder.</p>`,
      variants: {
        smk25: {
          title: 'Where the sound comes from',
          body: `<p>The SMK-25 has no sound of its own and no audio jack. It only sends MIDI messages: the sound comes from the computer, the phone or a synth.</p>
<p class="muted">This site makes the sound for you. In other apps, choose the SMK-25 as the MIDI input.</p>`
        }
      }
    },
    {
      title: 'Apps for your keyboard',
      body: `<ul>
  <li><b>MIDI Suite</b> (Windows, Mac, iPhone, Android): changes the MIDI channel (1 to 16) of keys and pads, what each knob, fader and pad sends, and saves it in the 8 presets. Download it from m-vave.com/appdownload;</li>
  <li><b>MIDI Learn</b> in your music app: click a setting in the app, then move a knob. Now that knob controls it;</li>
  <li><b>Free music apps</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) and Bandlab (all). Paid with free trials: Ableton Live, FL Studio, Cubase, Bitwig, Logic Pro.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>CubeSuite</b> (Android and iPhone, QR code in the manual): changes what knobs and pads send, the pedal port and more;</li>
  <li><b>MIDI Learn</b> in your music app: click a setting in the app, then move a knob. Now that knob controls it. The modulation strip can be mapped this way too;</li>
  <li><b>Free music apps</b>: Cakewalk (Windows), GarageBand (Mac, iPhone) and Bandlab (all).</li>
</ul>`
        }
      }
    },
    {
      title: 'If the sound is late',
      body: `<p>The delay comes from the music app, not from the keyboard. Bluetooth adds very little.</p>
<ul>
  <li>In the app, set the audio <b>buffer size</b> lower. 128 is usually fine;</li>
  <li>A smaller buffer uses more of the computer's power.</li>
</ul>`
    }
  ]
};
