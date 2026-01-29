import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { PrismaService } from '../prisma/prisma.service';
import { SupabaseService } from './supabase.service';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [UploadController],
    providers: [PrismaService, SupabaseService],
})
export class UploadModule { }
