const fs = require('fs');
const path = require('path');

const targets = ['dist', 'public'];
const filesToCopy = ['index.html', 'styles.css', 'script.js'];

targets.forEach((targetName) => {
  const targetDir = path.join(__dirname, targetName);
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  fs.mkdirSync(targetDir, { recursive: true });

  filesToCopy.forEach((file) => {
    const src = path.join(__dirname, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(targetDir, file));
    }
  });
});

console.log('Build complete: static assets staged to dist/ and public/');
