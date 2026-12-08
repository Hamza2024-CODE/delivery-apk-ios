# Delivery Plus Algeria (`delivery-apk-ios`)

منصة توصيل الطلبات **Delivery Plus** مهيأة بالكامل للعمل في **الجزائر** (أرقام الهاتف `+213` لشبكات `05 / 06 / 07`، العملة `DZD / د.ج.`، التوقيت `Africa/Algiers`، إحداثيات الجزائر العاصمة `36.7538, 3.0588`، ورقم التعريف الوطني من 18 رقماً).

## بنية المستودع

- `backend/` — الخادم الخلفي (API Gateway + 12 خدمة NestJS + PostgreSQL + Redis + Kafka + SeaweedFS S3)
- `apps/customer/` — تطبيق العميل (Expo / React Native — Android, iOS, Web)
- `apps/driver/` — تطبيق السائق (Expo / React Native — Android, iOS, Web)
- `apps/restaurant/` — تطبيق المطعم (Expo / React Native — Android, iOS, Web)
- `apks/` — ملفات APK الجاهزة للتثبيت المباشر على أندرويد (نسخة Wi-Fi ونسخة Emulator لكل تطبيق)

## ملفات الـ APK الجاهزة (`apks/`)

| التطبيق | للهاتف الحقيقي (Wi-Fi: `192.168.137.121:3000`) | لمحاكي Android (`10.0.2.2:3000`) |
| --- | --- | --- |
| تطبيق العميل | `apks/delivery-plus-customer-wifi.apk` | `apks/delivery-plus-customer-emulator.apk` |
| تطبيق السائق | `apks/delivery-plus-driver-wifi.apk` | `apks/delivery-plus-driver-emulator.apk` |
| تطبيق المطعم | `apks/delivery-plus-restaurant-wifi.apk` | `apks/delivery-plus-restaurant-emulator.apk` |

## تشغيل الخادم الخلفي محلياً (`backend/`)

```bash
cd backend
npm ci
docker compose -f docker-compose.base.yml -f docker-compose.dev.yml up -d --build --wait --wait-timeout 300
npm run seed
npm run seed:demo
```

### حسابات التجربة الافتراضية
- **العميل التجريبي:** `demo.customer@example.com` / `password123` (أو `customer@example.com`)
- **السائق:** `driver@example.com` أو `demo.driver@example.com` / `password123`
- **المطعم:** `owner@example.com` أو `casbah.kitchen.owner@example.com` / `password123`

## بناء تطبيقات Android / iOS من المصدر

```bash
cd apps/customer   # أو apps/driver أو apps/restaurant
npm ci
npx expo start
```
لبناء Android APK محلياً:
```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```
لبناء iOS (على macOS مع Xcode أو عبر EAS Build):
```bash
npx expo prebuild --platform ios
```
