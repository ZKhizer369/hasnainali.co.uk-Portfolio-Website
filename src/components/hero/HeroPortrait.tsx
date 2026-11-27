import { webpSourceSet } from '../../imageDelivery';

// Edit this named width to adjust the portrait at 1200px and wider.
const portraitWidthAt1200 = 'min-[75rem]:w-[53.36vw]';
const portrait = '/assets/hasnain-ali-portrait-transparent.png';
// Below 640px the portrait occupies the middle grid row after at least 431px
// of header/actions. This conservative painted-width bound avoids requesting a
// viewport-wide raster for the narrower object-contain portrait.
// Desktop width and height bounds are both 92% of the previous geometry.
// Height-derived width bounds use the supplied portrait's 1087:1447 aspect.
const portraitSizes = '(min-width: 75rem) min(53.36vw, 69.12vh), (min-width: 64rem) min(57.04vw, 59.44vh), (min-width: 48rem) min(62vw, 64.61vh), (min-width: 40rem) 100vw, min(100vw, max(1px, calc(75.13vh - 323.77px)))';

export function HeroPortrait() {
  return (
    <div className={`pointer-events-none relative z-10 md:absolute md:bottom-0 md:left-1/2 md:h-[86%] md:w-[62vw] md:-translate-x-1/2 lg:h-[79.12%] lg:w-[57.04vw] min-[75rem]:h-[92%] ${portraitWidthAt1200}`}>
      <link
        rel="preload"
        as="image"
        type="image/webp"
        imageSrcSet={webpSourceSet(portrait)}
        imageSizes={portraitSizes}
        fetchPriority="high"
      />
      <picture>
        <source type="image/webp" srcSet={webpSourceSet(portrait)} sizes={portraitSizes} />
        <img
          src={portrait}
          alt="Hasnain Ali"
          width="1087"
          height="1447"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-contain object-bottom"
        />
      </picture>
    </div>
  );
}
