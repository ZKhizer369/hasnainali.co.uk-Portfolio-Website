/** A momentum burst owns one chapter until both the input and animation settle. */
export function createGestureLatch(quietPeriod = 220) {
  let direction = 0;
  let lastInput = -Infinity;
  return {
    continues(nextDirection: number, now: number, animating: boolean) {
      return direction === nextDirection && (animating || now - lastInput < quietPeriod);
    },
    record(nextDirection: number, now: number) {
      direction = nextDirection;
      lastInput = now;
    },
    clear() {
      direction = 0;
      lastInput = -Infinity;
    },
  };
}
