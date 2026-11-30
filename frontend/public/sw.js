self.addEventListener("push", (event) => {
  const data = event.data.json();

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.message,
        icon: "/icon.png",
      }),

      self.clients
        .matchAll({ type: "window" })
        .then((clients) =>
          clients.forEach((client) =>
            client.postMessage({ type: "HEART_RATE_ALERT" }),
          ),
        ),
    ]),
  );
});
