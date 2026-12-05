import { NextRequest, NextResponse } from 'next/server';
import {
  AdminAuthError,
  requireAdminApiSession,
} from '@/lib/auth/admin-session';
import { uploadBufferToFirebaseStorage } from '@/lib/cms/storage';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/x-icon',
]);

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

export async function POST(request: NextRequest) {
  try {
    await requireAdminApiSession(request);

    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') ?? 'gallery');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Please select a valid file to upload.' },
        { status: 400 }
      );
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unsupported file format. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM.',
        },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Image size must be 10 MB or smaller.' },
        { status: 400 }
      );
    }

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Video size must be 80 MB or smaller.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadBufferToFirebaseStorage({
      buffer,
      contentType: file.type,
      originalName: file.name,
      folder,
    });

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      storagePath: uploaded.storagePath,
      mediaType: isVideo ? 'video' : 'image',
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin Upload] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Upload failed. Ensure Firebase Storage is enabled for this project.',
      },
      { status: 500 }
    );
  }
}
