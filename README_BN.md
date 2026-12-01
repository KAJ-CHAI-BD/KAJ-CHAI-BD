# Windows installer build

Windows PC-তে Node.js LTS install করুন: https://nodejs.org/

Command Prompt খুলে এই `desktop` ফোল্ডারে গিয়ে চালান:

```bash
npm install
npm start
```

অ্যাপ পরীক্ষা হলে installer বানান:

```bash
npm run dist
```

Installer `dist` folder-এ পাওয়া যাবে। Electron dependency download করতে internet লাগবে। Code signing certificate না থাকলে Windows SmartScreen সতর্কতা দেখাতে পারে।