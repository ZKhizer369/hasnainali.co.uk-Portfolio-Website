import { useMotionEnvironment } from '../ventures/useMotionEnvironment';
import { GridScan } from './GridScan';

export function ConnectGridBackground() {
  const { reducedMotion, documentVisible } = useMotionEnvironment();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.65]"
      style={{
        maskImage:
          'radial-gradient(ellipse 34% 42% at center, rgb(0 0 0 / 30%) 45%, rgb(0 0 0 / 43%) 60%, rgb(0 0 0 / 60%) 70%, rgb(0 0 0 / 79%) 80%, rgb(0 0 0 / 94%) 90%, #000 100%)',
      }}
    >
      <GridScan
        // A motion preference change discards active pings and starts with a static grid.
        key={reducedMotion ? 'static' : 'motion'}
        linesColor="#4d4757"
        scanColor="#7dd3fc"
        cells={8}
        depth={3}
        depthFade={0.6}
        shading={0.5}
        staticOpacity={0.16 / 0.65}
        lineThickness={1}
        lineStyle="solid"
        scanDuration={2.4}
        scanDelay={1.6}
        clickEffect="ping"
        autoScan={false}
        intro={false}
        parallax={1}
        interactive
        idleDrift={false}
        hoverHighlight={false}
        cursorOnly
        enableWebcam={false}
        enableGyro={false}
        lightMode
        paused={!documentVisible}
      />
    </div>
  );
}
