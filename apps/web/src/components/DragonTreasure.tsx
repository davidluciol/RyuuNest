import { t } from "@ryuunest/i18n";
import { DRAGON_PATH } from "@ryuunest/mobile-src/components/dragonPath";

/** #211 — «el dragón sin tesoros» en DOM: mismo trazo que `DragonTreasure` de móvil. */
export default function DragonTreasure() {
  return (
    <svg
      className="dragon-treasure"
      width={192}
      height={120}
      viewBox="0 0 192 120"
      fill="none"
      role="img"
      aria-label={t("a11y.dragonTreasure")}
    >
      <path
        className="dragon-treasure-pile"
        d="M16 108 C36 74 68 64 96 64 C124 64 156 74 176 108 Z"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <g className="dragon-treasure-gems">
        <path d="M50 100 L58 90 L70 90 L78 100 L64 114 Z" />
        <path d="M98 96 L106 86 L118 86 L126 96 L112 110 Z" />
        <path d="M132 102 L138 94 L146 94 L152 102 L142 112 Z" />
        <circle cx={36} cy={106} r={5} />
      </g>
      <g transform="translate(58 -2) scale(0.075)">
        <path className="dragon-treasure-dragon" d={DRAGON_PATH} fillRule="evenodd" />
      </g>
      <g className="dragon-treasure-lens">
        <circle cx={148} cy={40} r={14} strokeWidth={4} />
        <path d="M158 50 L172 64" strokeWidth={5} strokeLinecap="round" />
      </g>
    </svg>
  );
}
