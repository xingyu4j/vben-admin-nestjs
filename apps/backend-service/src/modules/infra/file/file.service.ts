import { EntityManager, StorageService } from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { InfraFile } from './file.entity.js';

@Injectable()
export class InfraFileService {
  private readonly logger = new Logger(InfraFileService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly storageService: StorageService,
  ) {}

  async download(id: number): Promise<{
    buffer: Buffer;
    file: InfraFile;
  }> {
    const file = await this.em.findOne(InfraFile, { id, deleted: false });
    if (!file) {
      throw new Error('File not found');
    }

    const readable = await this.storageService.download(file.path);
    const chunks: Buffer[] = [];
    for await (const chunk of readable) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);

    return { file, buffer };
  }

  async upload(file: any): Promise<InfraFile> {
    // Generate unique key
    const ext = file.originalname.split('.').pop() || '';
    const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    // Upload to S3
    const result = await this.storageService.upload(
      key,
      file.buffer,
      file.mimetype,
    );

    // Save record to DB
    const infraFile = this.em.create(InfraFile, {
      name: file.originalname,
      path: key,
      url: result.url,
      size: file.size,
      mimeType: file.mimetype,
    });
    this.em.persist(infraFile);
    await this.em.flush();

    return infraFile;
  }
}
