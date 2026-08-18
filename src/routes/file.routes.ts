import { Router, Request, Response } from "express";
import { fileController } from "../controllers";
import fs from "fs";
import path from "path";
import { Buffer } from "buffer"; // Node.js Buffer to handle binary data

export const fileRouter: Router = Router();

fileRouter.post("/uploadFile", async (req: Request, res: Response) => {
  try {
    // Extract Base64 string from the request body
    const { image, fileName } = req.body;

    if (!image || !fileName) {
      return res.status(400).json({ message: "Image and file name are required" });
    }

    // Ensure the file name has the correct extension (you can modify this)
    const extension = fileName.split(".").pop();
    const random5Digits = Math.floor(10000 + Math.random() * 90000);
    const uniqueFileName = `${fileName.split('.')[0]}-${random5Digits}.${extension}`;

    // Directory where images will be saved
    // const uploadPath = path.join(__dirname, "../../uploads");
    const uploadPath = path.join(process.cwd(), "uploads");

    // Check if the uploads directory exists, if not, create it
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    // Decode the Base64 string
    const base64Data = image.replace(/^data:image\/(png|jpeg|jpg|gif);base64,/, "");  // Remove the MIME type part
    const buffer = Buffer.from(base64Data, "base64");

    // Save the image file locally
    const filePath = path.join(uploadPath, uniqueFileName);
    fs.writeFileSync(filePath, buffer);

    // Respond with success
    return res.status(200).json({
      message: "Image uploaded successfully",
      fileName: uniqueFileName,

    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred during the upload" });
  }
});
