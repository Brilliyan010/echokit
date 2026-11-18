import { useEchoKit, useSoundEvent } from 'echokit-react';

export default function App() {
  const engine = useEchoKit();
  useSoundEvent(engine, 'clap', () => {
    // Your app reacts to a clap here — 3 lines to subscribe.
    console.log('👏 clap!');
  });
  return (
    <main>
      <h1>My EchoKit App</h1>
      <p>Clap, shout, or whisper — the event bus is already wired.</p>
      <button onClick={() => void engine.startMic()}>🎤 Start mic</button>{' '}
      <button onClick={() => engine.startDemo('clap')}>Try without mic</button>
      <p>Events: {engine.events.map((e) => e.type).join(', ') || 'none yet'}</p>
    </main>
  );
}
