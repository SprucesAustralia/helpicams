const main = async () => {
  const server = (await import("./server")).default;
  const logger = (await import("jet-logger")).default;
  const SERVER_START_MSG =
    "Express server started on port: " + (process.env.PORT || 3000);
  server.listen(process.env.PORT || 3000, () => logger.info(SERVER_START_MSG));
};
console.log("✅ Pre-start needs to be called here...");
if (process.env.NODE_ENV !== "production") {
  import("./pre-start")
    .then(async () => {
      main();
    })
    .catch((err) => {
      console.error("❌ Pre-start failed. Server not started.");
      console.error(err);
    });
} else {
  main();
}
