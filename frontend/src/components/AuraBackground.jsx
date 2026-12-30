export default function AuraBackground(){return <div className="aura-bg" aria-hidden="true">
  <div className="aura-layer aura-layer-1"/><div className="aura-layer aura-layer-2"/><div className="aura-layer aura-layer-3"/>
  <svg className="aura-grain" width="100%" height="100%"><filter id="navora-grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#navora-grain)"/></svg>
</div>}
