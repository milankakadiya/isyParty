import { FileService } from "@src/services/file.service";
import { Request, Response } from "express";

// @Frozen
export class FileController {
    /**
     * @param __service
     */

    public constructor(public __service: FileService) { }
    /**
     *
     * @param req
     * @param res
     * @param next
     */

    public uploadFile = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).send({
                    statusCode: 400,
                    message: "No file uploaded",
                });
            }

            const { body } = req;

            let message = "upload successfully";
            // const data = await uploadFileSchema.validateAsync(body);
            const response: any = await this.__service.uploadFile(body, req.file);

            res.status(200).json({
                statusCode: 200,
                message,
                response,
            });
        } catch (error: any) {
            res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };



};