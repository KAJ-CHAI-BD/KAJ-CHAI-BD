# KAJ CHAI BD — PC App Starter

এই প্যাকেজে একই অ্যাপ ব্যবহারের দুটি উপায় আছে:

1. **Browser / PWA:** ওয়েব সার্ভারে প্রকাশ করলে Chrome বা Edge থেকে Install App করা যাবে।
2. **Windows Desktop (.exe):** Electron wrapper দিয়ে Windows installer তৈরি করা যাবে।

## এখনকার অবস্থা ও গুরুত্বপূর্ণ সীমাবদ্ধতা
এটি একটি কার্যকর UI prototype। Worker search, profile submission এবং local demo approval এই কম্পিউটারের browser localStorage-এ থাকে। এটি এখনো Supabase/OTP, live database, secure admin login, payment gateway বা cloud sync-এর সঙ্গে যুক্ত নয়। তাই বিভিন্ন কম্পিউটার/ব্যবহারকারীর তথ্য একসঙ্গে দেখা যাবে না। বাস্তব ব্যবহারকারীর ফোন নম্বর দিয়ে প্রকাশের আগে backend ও security সংযুক্ত করতে হবে।

## Browser / PWA চালানো
- এই ফোল্ডারটি HTTPS-সমর্থিত hosting-এ publish করুন (যেমন Vercel)।
- অথবা local test: Python 3 থাকলে terminal-এ এই ফোল্ডারে গিয়ে `python -m http.server 8000` চালান।
- Browser-এ `http://localhost:8000` খুলুন। PWA install-এর জন্য production-এ HTTPS প্রয়োজন।

## Windows Desktop app তৈরি
প্রয়োজন: Windows PC, Node.js LTS এবং internet.

1. `desktop` ফোল্ডারে যান।
2. `npm install` চালান।
3. `npm run dist` চালান।
4. Installer তৈরি হবে `desktop/dist/` ফোল্ডারে।

প্রথমে test করার জন্য `npm start` চালাতে পারেন।

## নিরাপত্তা
- Demo Admin panel-এ কোনো password protection নেই। এটিকে public server-এ live admin হিসেবে ব্যবহার করবেন না।
- কোনো OTP, payment, worker identity verification বা approval production-ready নয়।
- Phone number display-এর consent checkbox prototype মাত্র; production-এ consent record server-এ রাখতে হবে।
