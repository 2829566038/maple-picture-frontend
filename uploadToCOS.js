import path from 'path';
import fs from 'fs';
import COS from 'cos-nodejs-sdk-v5';

const cos = new COS({
  SecretId: process.env.COS_SECRET_ID || 'your SecretId', // TODO: 填写你的 SecretId
  SecretKey: process.env.COS_SECRET_KEY || 'your SecretKey', // TODO: 填写你的 SecretKey
});

const distPath = process.argv[2] || path.resolve(__dirname, 'dist');
const bucket = process.argv[3] || 'your bucket-AppId'; // TODO: 填写你的存储桶名称（格式：xxx-APPID）
const region = process.argv[4] || 'your region'; // TODO: 填写你的地域（如 ap-guangzhou）

let totalFiles = 0;
let uploadedFiles = 0;
let failedFiles = 0;

function readDirRecursive(dirPath, basePath = dirPath) {
  const items = fs.readdirSync(dirPath);
  const allFiles = [];
  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const relativePath = path.relative(basePath, fullPath);
    if (fs.statSync(fullPath).isDirectory()) {
      allFiles.push(...readDirRecursive(fullPath, basePath));
    } else {
      allFiles.push({ fullPath, relativePath });
    }
  }
  return allFiles;
}

function uploadFile(filePath, cosKey) {
  return new Promise((resolve, reject) => {
    cos.putObject(
      {
        Bucket: bucket,
        Region: region,
        Key: cosKey,
        Body: fs.createReadStream(filePath),
      },
      (err, data) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      }
    );
  });
}

async function uploadDirectory() {
  if (!fs.existsSync(distPath)) {
    console.error(`错误：目录不存在 - ${distPath}`);
    process.exit(1);
  }

  const stats = fs.statSync(distPath);
  if (!stats.isDirectory()) {
    console.error(`错误：${distPath} 不是目录`);
    process.exit(1);
  }

  console.log(`上传目录: ${distPath}`);
  console.log(`存储桶: ${bucket}`);
  console.log(`地域: ${region}`);
  console.log('---');

  const files = readDirRecursive(distPath);
  totalFiles = files.length;
  console.log(`共发现 ${totalFiles} 个文件\n`);

  const uploadPromises = files.map(async ({ fullPath, relativePath }) => {
    const cosKey = relativePath.replace(/\\/g, '/');
    try {
      await uploadFile(fullPath, cosKey);
      uploadedFiles++;
      console.log(`[${uploadedFiles}/${totalFiles}] 上传成功: ${relativePath}`);
    } catch (err) {
      failedFiles++;
      console.error(`[${uploadedFiles + failedFiles}/${totalFiles}] 上传失败: ${relativePath}`);
      console.error(`  错误: ${err.message}`);
    }
  });

  await Promise.all(uploadPromises);

  console.log('---');
  console.log(`上传完成: 成功 ${uploadedFiles}, 失败 ${failedFiles}, 总计 ${totalFiles}`);
}

uploadDirectory();
