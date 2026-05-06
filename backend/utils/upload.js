import multer from 'multer';
import path   from 'path';
import fs     from 'fs';

// Helper to create directories
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dir = 'uploads/general';
    if (file.fieldname === 'profile_picture') dir = 'uploads/profiles';
    if (file.fieldname === 'shop_image')    dir = 'uploads/shops';
    if (file.fieldname === 'product_image') dir = 'uploads/products';
    
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

export const uploadProfile = upload.single('profile_picture');
export const uploadShop    = upload.single('shop_image');
export const uploadProduct = upload.single('product_image');
