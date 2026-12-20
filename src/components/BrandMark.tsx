import logoAsset from "@/assets/erbario-logo.png.asset.json";

/** The shop's logo, drawn as a mask so it takes the current text colour. Size it by height. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block aspect-[1200/589] bg-current ${className ?? ""}`}
      style={{
        maskImage: `url(${logoAsset.url})`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
    />
  );
}
