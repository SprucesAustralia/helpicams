import { S3Client } from "@aws-sdk/client-s3";
import multers3 from "multer-s3";
import multer from "multer";

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
  },
  region: process.env.AWS_REGION,
});

const MIME_TYPE_MAP: any = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/gif": "gif",
  //   "video/x-flv": "flv",
  //   "video/mp4": "mp4",
  //   "application/x-mpegURL": "m3u8",
  //   "video/3gpp": "3gp",
  //   "video/quicktime": "mov",
  //   "video/x-msvideo": "avi",
  //   "video/x-ms-wmv": "wmv",
  //   "audio/mpeg": "mp3",
  //   "audio/x-mpeg-3": "mp3",
  //   "video/mpeg": "mp3",
  //   "video/x-mpeg": "mp3",
  //   "text/plain": "txt",
  //   "application/pdf": "pdf",
  //   "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
  //     "docx",
  //   "application/msword": "doc",
};

export const fileUpload = multer({
  storage: multers3({
    s3: s3,
    bucket: process.env.AWS_IMAGE_BUCKET as string,
    contentType: multers3.AUTO_CONTENT_TYPE,
    acl: "public-read",
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const name = file.originalname.toLowerCase().split(" ").join("-");
      const ext = MIME_TYPE_MAP[file.mimetype];
      cb(null, name + "-" + Date.now() + "." + ext);
    },
  }),
});
