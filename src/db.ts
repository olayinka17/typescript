import mongoose from "mongoose";
import "dotenv/config";

const MONGO_URI = process.env.MONGO_URI as string;

export const connectToDB = () => {
  mongoose.connect(MONGO_URI);

  mongoose.connection.on("connected", () => {
    console.log("connection to mongoDB was successfully");
  });

  mongoose.connection.on("error", () => {
    console.log("an error occured while connectiing to the db");
  });
};
