import app from "./app.js";
import { connectToDB } from "./db.js";
import "dotenv/config";

const PORT = process.env.PORT;

connectToDB();

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
