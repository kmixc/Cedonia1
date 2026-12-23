// The equipment list, as published by Cedonia. Travels in inches.
const MACHINES = [
  { qty: 2, type: '5-axis milling', name: 'DMU 100T', make: 'Deckel Maho', axes: 'Continuous 5 axis · C and B', t: { X: 40, Y: 28, Z: 28 } },
  { qty: 1, type: '5-axis milling', name: 'DMU 85 monoBLOCK', make: 'Deckel Maho', axes: 'Continuous 5 axis · C and A', t: { X: 37, Y: 33.5, Z: 26 } },
  { qty: 1, type: '5-axis milling', name: 'DMU 65 monoBLOCK', make: 'Deckel Maho', axes: 'Continuous 5 axis · C and A', t: { X: 29, Y: 25.5, Z: 22 } },
  { qty: 1, type: '5-axis milling', name: 'DMU 60', make: 'Deckel Maho', axes: 'Continuous 5 axis · C and B', t: { X: 29, Y: 22, Z: 22 } },
  { qty: 1, type: 'Vertical machining', name: 'VF6', make: 'Haas', axes: '+C axis', t: { X: 64, Y: 32, Z: 38 } },
  { qty: 1, type: 'Vertical machining', name: 'VF5', make: 'Haas', axes: '+C axis', t: { X: 50, Y: 26, Z: 28 } },
  { qty: 1, type: 'Vertical machining', name: 'VF4', make: 'Haas', axes: '+C axis', t: { X: 50, Y: 20, Z: 28 } },
  { qty: 1, type: 'Turning / milling', name: '450M', make: 'Mazak', axes: '2+1 axis · 4.5 in bore', t: { 'Ø': 25, L: 40 } },
  { qty: 1, type: 'Turning / milling', name: '200 MSY', make: 'Mazak', axes: '4 axis · Y axis and sub spindle', t: { 'Ø': 12 } },
  { qty: 1, type: 'CNC lathe', name: 'Quick Turn 250', make: 'Mazak', axes: 'CNC turning', t: { 'Ø': 12, L: 25 } },
  { qty: 1, type: 'CNC lathe', name: 'Fortune', make: 'Fortune', axes: 'Bar capacity 3.5 in', t: { 'Ø': 20, L: 50 } },
  { qty: 1, type: 'Sink EDM', name: 'CNC Sink EDM', make: 'Charmilles', axes: 'CNC sink EDM', t: { X: 24, Y: 16, Z: 18 } },
  { qty: 1, type: 'EDM drill', name: 'CNC Drill 20', make: 'Agie Charmilles', axes: 'Hole drilling', t: { X: 16, Y: 10, Z: 14 } },
  { qty: 1, type: 'Wire EDM', name: 'Classic 3', make: 'Agie', axes: 'CNC wire EDM', t: { X: 20, Y: 14, Z: 16.8 } },
  { qty: 1, type: 'Wire EDM', name: 'Wire EDM', make: 'Sodick', axes: 'Wire EDM', t: { X: 20, Y: 14, Z: 13 } },
  { qty: 1, type: 'CMM', name: 'Contura', make: 'ZEISS', axes: 'CNC coordinate measuring', t: { X: 28, Y: 40, Z: 23 } },
  { qty: 1, type: 'CMM', name: 'Duramax', make: 'ZEISS', axes: 'CNC coordinate measuring', t: { X: 20, Y: 20, Z: 20 } },
  { qty: 1, type: 'CMM', name: 'Manual CMM', make: 'Poli', axes: 'Manual coordinate measuring', t: { X: 28, Y: 30, Z: 18 } },
  { qty: 2, type: 'Conventional lathe', name: 'Conventional lathes', make: 'Manual turning', axes: '24 in swing', t: { 'Ø': 24, L: 160 } },
];
(() => {
  const track = document.getElementById('mach-track');
  const scale = (k, v) => Math.min(100, (v / (k === 'L' ? 160 : 64)) * 100);
  track.innerHTML = MACHINES.map((m) => `
    <article class="mach">
      <p class="mach__top"><span class="mach__type">${m.type}</span><span class="mach__qty mono">${m.qty}×</span></p>
      <h3>${m.name}<small>${m.make}</small></h3>
      <div class="bars">${Object.entries(m.t).map(([k, v]) => `<p class="bar mono"><span>${k}</span><i><b style="--w:${scale(k, v).toFixed(1)}%"></b></i><span>${v} in</span></p>`).join('')}</div>
      <p class="mach__axes mono">${m.axes}</p>
    </article>`).join('');
})();
