export function MapLegend() {
  const items = [
    { src: '/assets/cabana.png', label: 'Cabana (bookable)', className: 'legend-cabana' },
    { src: '/assets/pool.png', label: 'Pool', className: '' },
    { src: '/assets/arrowStraight.png', label: 'Path', className: '' },
    { src: '/assets/houseChimney.png', label: 'Chalet', className: '' },
    { src: '/assets/parchmentBasic.png', label: 'Empty space', className: '' },
  ];

  return (
    <div className="map-legend" aria-label="Map legend">
      {items.map(({ src, label, className }) => (
        <span key={label} className="legend-item">
          <span className={`legend-icon ${className}`}>
            <img src={src} alt={label} />
          </span>
          <span>{label}</span>
        </span>
      ))}
      <span className="legend-item">
        <span className="legend-icon legend-booked">
          <img src="/assets/cabana.png" alt="Booked cabana" />
          <span className="legend-booked-overlay" aria-hidden="true">✕</span>
        </span>
        <span>Booked cabana</span>
      </span>
    </div>
  );
}
