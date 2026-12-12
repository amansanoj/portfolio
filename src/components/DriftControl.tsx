import { useState } from 'react';

// projects/tether/README.md documents two distinct thresholds. Between them
// the result depends on whether the player was already correcting drift.
function adjust(correcting: boolean, seconds: number) {
  const distance = Math.abs(seconds);
  return distance > 3 || (correcting && distance >= .5);
}

export function DriftControl() {
  const [player, setPlayer] = useState({ seconds: -4, correcting: true });
  const { seconds, correcting } = player;
  const action = correcting ? (seconds < 0 ? 'Speed up' : 'Slow down') : 'Normal speed';
  const offset = (seconds > 0 ? '+' : '') + seconds.toFixed(1) + ' s';
  return <div className="drift">
    <label htmlFor="offset">Player drift <span>{offset}</span></label>
    <input id="offset" type="range" min="-6" max="6" step=".1" value={seconds}
      aria-valuetext={offset + ', ' + action} aria-describedby="drift-rule"
      onChange={event => {
        const value = event.currentTarget.valueAsNumber;
        setPlayer(last => ({seconds: value, correcting: adjust(last.correcting, value)}));
      }}/>
    <div className="drift-scale"><span>Behind</span><output htmlFor="offset">{action}</output><span>Ahead</span></div>
    <p id="drift-rule">Move past 3 seconds to trigger correction. Return within 0.5 seconds to release it.</p>
  </div>;
}
