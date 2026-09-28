/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Vibration helper for Android phones (e.g. Redmi Note 14)
export const triggerBeatVibration = (isDownbeat: boolean, enabled: boolean) => {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) {
    return;
  }
  try {
    if (isDownbeat) {
      // Strong downbeat tactile buzz
      navigator.vibrate(45);
    } else {
      // Gentle weak beat pulse
      navigator.vibrate(18);
    }
  } catch {
    // Ignore vibration restrictions if backgrounded
  }
};

// Screen Wake Lock helper to keep the screen awake during practice
class ScreenWakeLockManager {
  private wakeLock: WakeLockSentinel | null = null;
  private isRequested: boolean = false;

  public async request(): Promise<boolean> {
    this.isRequested = true;
    if ('wakeLock' in navigator) {
      try {
        this.wakeLock = await navigator.wakeLock.request('screen');
        this.wakeLock.addEventListener('release', () => {
          this.wakeLock = null;
        });
        return true;
      } catch (err) {
        console.warn('Wake Lock request failed:', err);
        return false;
      }
    }
    return false;
  }

  public release() {
    this.isRequested = false;
    if (this.wakeLock) {
      this.wakeLock.release().catch(() => {});
      this.wakeLock = null;
    }
  }

  public handleVisibilityChange() {
    if (this.isRequested && document.visibilityState === 'visible') {
      this.request();
    }
  }
}

export const wakeLockManager = new ScreenWakeLockManager();

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    wakeLockManager.handleVisibilityChange();
  });
}

// Fullscreen toggle helper
export const toggleFullScreen = async (): Promise<boolean> => {
  if (typeof document === 'undefined') return false;

  if (!document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
      return true;
    } catch {
      return false;
    }
  } else {
    try {
      await document.exitFullscreen();
      return false;
    } catch {
      return false;
    }
  }
};
