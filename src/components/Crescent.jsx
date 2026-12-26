/** The one big brush stroke: a crescent cut, roughened so it reads as ink. */
export default function Crescent({ className }) {
  return (
    <svg className={className} viewBox="0 0 600 900" aria-hidden="true" focusable="false">
      <defs>
        <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.024" numOctaves="3" seed="15" />
          <feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g fill="currentColor" filter="url(#ink)">
        <path d="M470 20 C130 130 -20 480 150 880 C130 560 210 250 470 20 Z" />
        <path d="M500 40 C300 190 200 400 190 640 C225 420 320 210 500 40 Z" opacity=".75" />
      </g>
    </svg>
  );
}
