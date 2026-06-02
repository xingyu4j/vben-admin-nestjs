import { Readable } from 'node:stream';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface UploadResult {
  key: string;
  mimetype: string;
  size: number;
  url: string;
}

@Injectable()
export class StorageService {
  private readonly bucket: string;
  private readonly client: S3Client;
  private readonly logger = new Logger(StorageService.name);
  private readonly publicUrl: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = config.get('S3_BUCKET', 'vben-admin');
    this.publicUrl = config.get('S3_PUBLIC_URL', '');

    this.client = new S3Client({
      region: config.get('S3_REGION', 'us-east-1'),
      endpoint: config.get('S3_ENDPOINT'), // 阿里云 OSS / MinIO 的 endpoint
      forcePathStyle: config.get('S3_FORCE_PATH_STYLE', 'true') === 'true', // MinIO 需要
      credentials: {
        accessKeyId: config.get('S3_ACCESS_KEY', ''),
        secretAccessKey: config.get('S3_SECRET_KEY', ''),
      },
    });
  }

  /** 删除文件 */
  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    this.logger.log(`File deleted: ${key}`);
  }

  /** 下载文件 */
  async download(key: string): Promise<Readable> {
    const result = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    return result.Body as Readable;
  }

  /** 检查文件是否存在 */
  async exists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /** 获取文件 URL */
  getUrl(key: string): string {
    if (this.publicUrl) {
      return `${this.publicUrl}/${key}`;
    }
    return `${this.config.get('S3_ENDPOINT')}/${this.bucket}/${key}`;
  }

  /**
   * 上传文件
   * @param key 文件路径（如 "avatars/1.jpg"）
   * @param body 文件内容（Buffer 或 Readable）
   * @param mimetype MIME 类型
   */
  async upload(
    key: string,
    body: Buffer | Readable,
    mimetype: string = 'application/octet-stream',
  ): Promise<UploadResult> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: mimetype,
      }),
    );

    const url = this.publicUrl
      ? `${this.publicUrl}/${key}`
      : `${this.config.get('S3_ENDPOINT')}/${this.bucket}/${key}`;

    this.logger.log(`File uploaded: ${key}`);

    return { key, url, size: 0, mimetype };
  }
}
