export {
  BUCKET_IMAGES,
  BUCKET_DOCS,
  MAX_IMAGE_SIZE,
  MAX_DOC_SIZE,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOC_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_DOC_EXTENSIONS,
  type StorageBucket,
} from "./constants";

export {
  validateImageFile,
  validateDocFile,
  type ValidationResult,
} from "./validation";

export {
  generateAvatarPath,
  generateCvPath,
  generateProjectThumbPath,
  generateProjectGalleryPath,
  generateProjectCaseStudyPath,
  storagePathFromPublicUrl,
  getCleanExtension,
  type StoragePathInfo,
} from "./paths";

export {
  uploadDirectImage,
  uploadDirectDoc,
  type UploadResult,
} from "./upload";

export {
  deleteFileByUrl,
  deleteFilesFromBucket,
  deleteProjectStorageFolder,
} from "./delete";
