const app = require("./app");
const PORT = process.env.PORT || 5000;
const connectDatabase = require("./config/database");
const startServer = async () => {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
startServer();
