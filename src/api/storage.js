import { supabase } from './supabaseClient';

/**
 * Upload a file to Supabase Storage.
 * Returns { file_url } matching the old Base44 UploadFile API shape.
 */
export async function uploadFile(file) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) {
    throw new Error('You must be signed in to upload files.');
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  // Storage RLS requires uploads to live under a folder named for the
  // uploader's auth uid — see supabase/migrations/002_tighten_rls.sql.
  const filePath = `${session.user.id}/${fileName}`;

  const { data, error } = await supabase.storage
    .from('uploads')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Upload error:', error);
    throw error;
  }

  const { data: urlData } = supabase.storage
    .from('uploads')
    .getPublicUrl(filePath);

  return { file_url: urlData.publicUrl };
}
