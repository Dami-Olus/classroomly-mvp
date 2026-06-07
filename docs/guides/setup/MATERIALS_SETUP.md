# Session Materials Feature - Setup Guide

## 📁 Feature Overview

The Session Materials feature allows tutors and students to upload and share files for each booking session. Files are stored securely in Supabase Storage with proper access control.

### How uploads work (current architecture)

| Component | Role |
|-----------|------|
| `FileUpload.tsx` | Client UI (drag-and-drop) |
| `lib/storage.ts` → `uploadFile()` | Calls `POST /api/upload/material` |
| `app/api/upload/material/route.ts` | Validates auth + booking access, uploads via service role |
| `lib/supabase/admin.ts` | Service-role Supabase client for storage writes |

---

## 🚀 Setup Steps

### Step 1: Run Database Migrations

**Recommended — Supabase CLI:**

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
npm run db:push
```

This applies all migrations including `008_session_materials.sql` (materials table) and `021_storage_policies.sql` (storage RLS).

**Manual alternative:** Run each file in `supabase/migrations/` in order via the SQL Editor.

---

### Step 2: Create Storage Bucket

1. Go to Supabase Storage: https://supabase.com/dashboard/project/YOUR_PROJECT/storage/buckets
2. Click "New bucket"
3. Configure:
   - **Name:** `materials`
   - **Public:** ❌ False (files are private)
   - **File size limit:** 10MB
   - **Allowed MIME types:** 
     - application/pdf
     - application/msword
     - application/vnd.*
     - image/*
     - text/*

4. Click "Create bucket"

---

### Step 3: Apply Storage Policies

Storage policies for both `avatars` and `materials` buckets are in **`021_storage_policies.sql`**. They are applied automatically when you run `npm run db:push`.

If you need to apply manually, run the contents of `supabase/migrations/021_storage_policies.sql` in the SQL Editor.

**Required env var:** `SUPABASE_SERVICE_ROLE_KEY` must be set in `.env.local` — the upload API routes use it for server-side storage writes.

---

### Step 4: Restart Development Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

---

## 🎯 How to Use

### For Tutors:

1. Go to **Bookings** page
2. Click "View Details & Materials" on any booking
3. Click the **Materials** tab
4. Drag and drop files or click to browse
5. Click "Upload File"

### For Students:

1. Go to **My Bookings** page
2. Click "View Details & Materials" on any booking
3. Click the **Materials** tab
4. Upload files (homework, questions, etc.)
5. Download materials shared by tutor

---

## 📝 Features

### Upload
- ✅ Drag and drop interface
- ✅ File validation (type and size)
- ✅ Progress indicator
- ✅ Support for PDF, Word, Excel, PowerPoint, Images
- ✅ Max 10MB per file

### View/Download
- ✅ List all materials for a booking
- ✅ File icons by type
- ✅ File size display
- ✅ Uploader name
- ✅ Upload date
- ✅ One-click download

### Delete
- ✅ Only uploader can delete their own files
- ✅ Confirmation dialog
- ✅ Removes from both database and storage

### Security
- ✅ RLS policies protect access
- ✅ Only booking participants can view/upload
- ✅ Files stored privately (not publicly accessible)
- ✅ Automatic file scanning (Supabase feature)

---

## 🗂️ File Structure

```
materials/
  {booking-id-1}/
    1234567890_homework.pdf
    1234567891_notes.docx
  {booking-id-2}/
    1234567892_quiz.pdf
```

Each booking has its own folder, files are prefixed with timestamp to avoid naming conflicts.

---

## 🧪 Testing Checklist

- [ ] Migration executed successfully
- [ ] Storage bucket created
- [ ] Storage policies added
- [ ] Can access booking detail page
- [ ] Materials tab loads
- [ ] Can upload a PDF file
- [ ] File appears in list
- [ ] Can download the file
- [ ] Can delete own file
- [ ] Cannot delete other's file
- [ ] File size validation works (try >10MB)
- [ ] File type validation works (try .exe)

---

## 🐛 Troubleshooting

### Issue: "Failed to upload file"

**Check:**
1. Storage bucket `materials` exists (private)
2. `npm run db:push` has been run (applies `021_storage_policies.sql`)
3. `SUPABASE_SERVICE_ROLE_KEY` is set in `.env.local`
4. You're authenticated
5. You're a participant in the booking (tutor or student)
6. File size < 10MB
7. File type is allowed

**Solution:**
- Verify storage bucket settings in Supabase dashboard
- Check browser console and Network tab for `/api/upload/material` errors
- Restart dev server after changing env vars

---

### Issue: "Cannot view materials"

**Check:**
1. Database migration ran
2. You're logged in
3. You're either the tutor or student for this booking

**Solution:**
- Run migration
- Check booking participants
- Verify RLS policies

---

### Issue: "Download doesn't work"

**Check:**
1. Browser popup blocker
2. File still exists in storage
3. You have permission to view

**Solution:**
- Allow popups for localhost
- Check Supabase Storage browser
- Verify storage SELECT policy

---

## 📊 Database Schema

```sql
CREATE TABLE session_materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  file_type TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## ✅ Success Criteria

Session Materials feature is working when:
- ✅ Tutors can upload files to bookings
- ✅ Students can upload files to bookings
- ✅ Both can view all materials for a booking
- ✅ Files are downloadable
- ✅ Uploaders can delete their own files
- ✅ File validation works
- ✅ RLS prevents unauthorized access
- ✅ Mobile responsive

---

**Ready to test!** Follow the setup steps above and use the testing checklist. 🎉

