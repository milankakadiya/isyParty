
export class FileService {
    public uploadFile = async (data: any, file: Express.Multer.File): Promise<any> => {
        console.log("file is", { file })
        return file
    }
}