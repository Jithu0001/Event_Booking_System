require("../config/environment");

const { seedAdmin } = require("../seed/adminSeeder");

seedAdmin()
  .then(() => {
    console.log("Admin seeding process completed.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Admin seeding failed:", error);
    process.exit(1);
  });