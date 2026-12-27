export function NetworkGlobe() {
  return (
    <svg
      className="network-globe"
      viewBox="0 0 480 330"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={true}
    >
      <defs>
        <radialGradient id="globe-fill" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(240 138) rotate(90) scale(125)">
          <stop stopColor="#12334A" stopOpacity="0.72" />
          <stop offset="1" stopColor="#07121F" stopOpacity="0.12" />
        </radialGradient>
        <linearGradient id="globe-stroke" x1="158" y1="62" x2="324" y2="223" gradientUnits="userSpaceOnUse">
          <stop stopColor="#65E7FF" />
          <stop offset="1" stopColor="#28B9D5" />
        </linearGradient>
        <filter id="point-glow" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="globe-clip">
          <circle cx="240" cy="140" r="82" />
        </clipPath>
      </defs>

      <circle cx="240" cy="140" r="126" className="orbit orbit-outer" />
      <circle cx="240" cy="140" r="108" className="orbit orbit-inner" />
      <path d="M116 77L151 101M333 91L365 67M136 222L164 199M328 203L359 229" className="orbit orbit-detail" />

      <path d="M83 140H156M240 18V56M324 140H409M240 224V282" className="connector" />
      <path d="M83 140H156M240 18V56M324 140H409M240 224V282" className="connector-flow" />

      <circle cx="240" cy="140" r="82" fill="url(#globe-fill)" stroke="url(#globe-stroke)" strokeWidth="2" />
      <g clipPath="url(#globe-clip)" stroke="#51D6ED" strokeWidth="1.35" strokeOpacity="0.8">
        <ellipse cx="240" cy="140" rx="80" ry="82" className="meridian meridian-one" />
        <ellipse cx="240" cy="140" rx="80" ry="82" className="meridian meridian-two" />
        <path d="M158 140H322M163 108H317M163 172H317" className="globe-parallels" />
        <path d="M240 58V222" strokeOpacity="0.22" />
        <circle cx="205" cy="108" r="2.5" fill="#65E7FF" stroke="none" className="globe-node globe-node-one" />
        <circle cx="283" cy="172" r="2.5" fill="#65E7FF" stroke="none" className="globe-node globe-node-two" />
      </g>

      <g fill="#63E6A7" filter="url(#point-glow)">
        <g className="network-node node-west"><circle cx="83" cy="140" r="4.5" /></g>
        <g className="network-node node-north"><circle cx="240" cy="18" r="4.5" /></g>
        <g className="network-node node-east"><circle cx="409" cy="140" r="4.5" /></g>
        <g className="network-node node-south"><circle cx="240" cy="282" r="4.5" /></g>
        <circle cx="240" cy="140" r="3.5" className="signal-point" />
      </g>
      <circle cx="311" cy="169" r="4" fill="#7895FF" filter="url(#point-glow)" className="purple-node" />
      <circle cx="401" cy="161" r="25" className="satellite" />
      <circle cx="151" cy="101" r="3" fill="#51D6ED" fillOpacity="0.45" className="drift-point drift-one" />
      <circle cx="359" cy="229" r="3" fill="#51D6ED" fillOpacity="0.35" className="drift-point drift-two" />
    </svg>
  );
}
