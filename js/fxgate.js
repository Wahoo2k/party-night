// One big celebration on the TV at a time (Tom, 10 Dec: "FPS took a dive when there were 2 celebrations on the TV at
// one time"). Confetti, fireworks, disco ball, balloons and streamers each claim the screen for as long as they run;
// one that starts while another is still going is skipped. A spotlight is light enough to share the screen.
const gate = { until: 0 };
export function claimFx(ms) {
  const now = performance.now();
  if (now < gate.until) return false;
  gate.until = now + ms;
  return true;
}
export const fxBusy = () => performance.now() < gate.until;
// The podium's finale always plays: it takes the screen from whatever is finishing.
export function takeFx() { gate.until = 0; }
