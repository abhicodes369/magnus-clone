import { useState } from 'react';

export default function Slider() {
  const [value, setValue] = useState(30);
  return (
    <>
      <h1>Slider</h1>
      <div className="card">
        <label>
          Value: <output>{value}</output>
          <input type="range" min="0" max="100" value={value} onChange={(event) => setValue(Number(event.target.value))} />
        </label>
      </div>
    </>
  );
}
