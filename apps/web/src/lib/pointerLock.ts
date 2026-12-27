/** Locks the pointer with raw, unaccelerated movement where the browser supports it (Chromium). */
export async function lockRaw(el: HTMLElement) {
  try {
    await (el.requestPointerLock as (o?: { unadjustedMovement?: boolean }) => Promise<void>)({ unadjustedMovement: true });
  } catch {
    await el.requestPointerLock();
  }
}
