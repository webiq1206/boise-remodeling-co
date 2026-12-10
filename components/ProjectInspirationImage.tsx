import { PhotoView } from '@/components/PhotoView';
import { versionedSrc } from '@/lib/imageVersion';
import { localAlt } from '@/shared/localAlt';
import Image from '@/components/VersionedImage';
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";

/** Gallery photograph. Its labels are plain subject labels and never claim a completed customer project. */
export function ProjectInspirationImage({ beforeSrc, afterSrc, afterAlt, caption, aspectClass = "aspect-[4/3]", sizes = "(max-width: 1023px) 100vw, 55vw" }: {
  afterSrc: string;
  afterAlt: string;
  beforeSrc?: string;
  beforeAlt?: string;
  caption?: React.ReactNode;
  aspectClass?: string;
  sizes?: string;
}) {
  // Only this edited, same-camera concept has been reviewed for alignment.
  // Other legacy asset pairs display a single image.
  const isReviewedComparison = beforeSrc === "/images/gallery/gallery-kitchen-before.webp"
    && afterSrc === "/images/gallery/kitchen-refresh-design-after.webp";
  return (
    <figure>
      {isReviewedComparison ? (
        <BeforeAfterSlider
          beforeSrc={beforeSrc}
          afterSrc={afterSrc}
          beforeAlt="Kitchen with oak cabinets and white appliances"
          afterAlt="Kitchen with white shaker cabinets, quartz counters and wood flooring"
          beforeLabel="Oak cabinetry"
          afterLabel="White shaker"
          aspectClass="aspect-[3/2]"
          sizes={sizes}
        />
      ) : (
      <div className={`relative overflow-hidden ${aspectClass}`}>
        {/* These local WebP assets are already compressed. Serve them directly
            so gallery loading does not depend on an on-demand encoding job. */}
        <Image unoptimized={afterSrc.startsWith("/images/") && afterSrc.endsWith(".webp")} src={afterSrc} alt={localAlt(afterAlt.replace(/^After: /, ""))} fill sizes={sizes} quality={80} className="object-cover" />
        <PhotoView photos={[{ src: versionedSrc(afterSrc), alt: localAlt(afterAlt.replace(/^After: /, "")) }]} />
      </div>
      )}
      {caption && (
        <figcaption className="bg-background p-4 text-sm leading-relaxed text-muted-foreground">
          <div className="[&_*]:!text-foreground">{caption}</div>
        </figcaption>
      )}
    </figure>
  );
}
