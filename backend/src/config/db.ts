import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log(" MongoDB Connected");
  } catch (err: any) {
    console.error(" DB Connection Error:", err.message);
    process.exit(1);
  }
};
