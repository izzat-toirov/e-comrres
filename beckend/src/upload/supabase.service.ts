import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { extname } from 'path';

@Injectable()
export class SupabaseService {
    private supabase: SupabaseClient;
    private bucketName: string;

    constructor(private configService: ConfigService) {
        const url = this.configService.get<string>('SUPABASE_URL');
        const key = this.configService.get<string>('SUPABASE_KEY');
        this.bucketName = this.configService.get<string>('SUPABASE_BUCKET') || 'kiyim';

        if (url && key) {
            this.supabase = createClient(url, key);
        }
    }

    async uploadFile(file: Express.Multer.File, folder: string = '1orlfj'): Promise<string> {
        if (!this.supabase) {
            throw new BadRequestException('Supabase credentials are not configured');
        }

        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        const filename = `${folder}/${uniqueSuffix}${ext}`;

        const { data, error } = await this.supabase.storage
            .from(this.bucketName)
            .upload(filename, file.buffer, {
                contentType: file.mimetype,
                upsert: false,
            });

        if (error) {
            throw new BadRequestException(`Upload failed: ${error.message}`);
        }

        const { data: { publicUrl } } = this.supabase.storage
            .from(this.bucketName)
            .getPublicUrl(filename);

        return publicUrl;
    }
}
