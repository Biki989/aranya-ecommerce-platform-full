import { Droplet, Droplets, Leaf, PackageX, Sprout, Scale } from "lucide-react";

const ITEMS: Array<[typeof Leaf, string]> = [
  [PackageX, "No preservatives"],
  [Scale, "No added sugar"],
  [Sprout, "Vegan & gluten-free"],
  [Droplet, "No artificial colours"],
  [Leaf, "100% natural"],
  [Droplets, "Single origin"],
];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="marquee overflow-hidden bg-forest py-5" aria-hidden="true">
      <div className="marquee-track flex w-max items-center">
        {row.map(([Icon, item], i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-3 pr-12 text-[16px] font-medium text-white"
          >
            <Icon size={19} strokeWidth={1.6} className="text-lime" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
