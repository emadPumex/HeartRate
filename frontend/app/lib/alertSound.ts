let alertAudio: HTMLAudioElement | null = null;

export function playAlertTone() {
  if (typeof window === "undefined") return;

  if (!alertAudio) {
    alertAudio = new Audio("/sounds/alert.mp3");
    alertAudio.volume = 1.0;
  }

  // Start from beginning every time
  alertAudio.currentTime = 0;

  alertAudio.play().catch((error) => {
    console.error("Unable to play alert sound:", error);
  });
}