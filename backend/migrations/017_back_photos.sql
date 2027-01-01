-- Progress photos from the back, next to front and side
alter table progress_photos drop constraint progress_photos_photo_type_check;
alter table progress_photos add constraint progress_photos_photo_type_check check (photo_type in ('front', 'side', 'back', 'other'));
