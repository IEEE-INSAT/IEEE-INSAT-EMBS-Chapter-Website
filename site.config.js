// Settings of the website. Read by the site itself and by vite.config.js.
export default {
  // Where the photos come from:
  //   'local'      : from public/photos in this project (works now)
  //   'cloudinary' : from Cloudinary, at the right size for each screen (after the photos are uploaded, see GUIDE.md)
  photos: 'local',

  // Cloudinary cloud name. It is public: no API key or secret is needed, and none may be written here.
  cloudName: 'rub0xewq',

  // Folder in front of each photo name on Cloudinary, for example 'embs/' gives .../embs/summer-school-9-2026.
  // Leave it empty if the photos are uploaded with their file name as their public ID (see GUIDE.md).
  cloudinaryFolder: '',
};
