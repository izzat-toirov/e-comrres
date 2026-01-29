import { memoryStorage } from 'multer';
import { Request } from 'express';

// Configure storage
export const multerConfig = {
    storage: memoryStorage(),
    fileFilter: (req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
        // Accept only images
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
            callback(null, true);
        } else {
            callback(new Error('Only image files are allowed!'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max file size
    },
};
