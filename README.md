<p align="center">
  <img src="./backend/assets/logo_nest.png" alt="Delivery Plus Algeria" width="420">
</p>

<h1 align="center">Delivery Plus — Algeria Edition 🇩🇿</h1>

<p align="center">
  <strong>Full-Stack On-Demand Food Delivery Platform (Microservices Backend + Customer, Driver &amp; Restaurant Mobile Apps + Ready-to-Install Android APKs)</strong>
</p>

<p align="center">
  منصة توصيل الطلبات المتكاملة <strong>Delivery Plus</strong> — نسخة مهيأة بالكامل للعمل في <strong>الجزائر</strong> (<code>+213</code> · <code>DZD / د.ج.</code> · <code>Africa/Algiers</code>)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Region-Algeria%20%F0%9F%87%A9%F0%9F%87%BF-006233.svg" alt="Algeria">
  <img src="https://img.shields.io/badge/Currency-DZD%20(%D8%AF.%D8%AC.)-198754.svg" alt="DZD">
  <img src="https://img.shields.io/badge/Phone-%2B213%20(05%2F06%2F07)-0d6efd.svg" alt="+213">
  <img src="https://img.shields.io/badge/Node.js-22%20LTS-339933.svg?logo=nodedotjs&logoColor=white" alt="Node 22">
  <img src="https://img.shields.io/badge/NestJS-10-E0234E.svg?logo=nestjs&logoColor=white" alt="NestJS 10">
  <img src="https://img.shields.io/badge/Expo-57%20%7C%20RN%200.86-000020.svg?logo=expo&logoColor=white" alt="Expo 57">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1.svg?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
  <img src="https://img.shields.io/badge/Redis-7-DC382D.svg?logo=redis&logoColor=white" alt="Redis 7">
  <img src="https://img.shields.io/badge/Apache%20Kafka-Events-231F20.svg?logo=apachekafka&logoColor=white" alt="Kafka">
  <img src="https://img.shields.io/badge/Docker-Compose%20v2-2496ED.svg?logo=docker&logoColor=white" alt="Docker">
</p>

<p align="center">
  <a href="#-overview">Overview</a> ·
  <a href="#-algeria-localization">Algeria Localization</a> ·
  <a href="#-direct-apk-downloads">APK Downloads</a> ·
  <a href="#-system-architecture">Architecture</a> ·
  <a href="#-repository-structure">Structure</a> ·
  <a href="#-quick-start-backend">Quick Start</a> ·
  <a href="#-demo-accounts">Demo Accounts</a> ·
  <a href="#-mobile-apps-android--ios">Mobile Apps</a> ·
  <a href="#-troubleshooting">Troubleshooting</a>
</p>

---

## <img src="./backend/assets/icons/overview.png" width="24" valign="middle"> Overview

**Delivery Plus** is an end-to-end, event-driven microservices food delivery platform connecting **Customers**, **Drivers**, and **Restaurants** in real time through a unified **API Gateway**.

This monorepo bundles the entire runnable stack adapted for **Algeria**:
- **Backend (`backend/`):** API Gateway + 12 NestJS domain microservices communicating via REST (HMAC-signed internal auth & `SYSTEM` tokens) and Apache Kafka events (with transactional outbox & durable Redis idempotency).
- **3 Expo / React Native Apps (`apps/`):** Customer, Driver, and Restaurant apps with Arabic (RTL) & English localization, Delivery Plus launcher icons, and standalone Android builds.
- **6 Pre-built Android APKs (`apks/`):** Ready-to-install signed APKs for both physical devices over local Wi-Fi and the Android Emulator.

---

## 🇩🇿 Algeria Localization

Every layer — shared validation, database constraints, pricing, seed data, and mobile UI — is configured for Algeria:

| Domain | Configuration |
| --- | --- |
| **Mobile Numbers** | Normalized to E.164 `+213[567]XXXXXXXX` supporting **Ooredoo (`05`)**, **Mobilis (`06`)**, and **Djezzy (`07`)** across DTOs, PostgreSQL `CHECK` constraints (`008-algerian-contact-phone.ts`), PII masking (`+213 55•• ••• 567`), and all app forms (`+213` prefix). |
| **Currency & Pricing** | **Algerian Dinar (`DZD` / `د.ج.`)** using `ar-DZ` number formatting. Default flat delivery fee: **`250.00 DZD`** (split 50/50 between platform and driver). |
| **Timezone** | **`Africa/Algiers`** for restaurant daily revenue summaries and driver licence expiry checks. |
| **Default Map & Coordinates** | Centered on **Algiers (`36.7538, 3.0588`)** across Leaflet maps, coordinate inputs, and OpenAPI examples. |
| **Driver National ID (NIN)** | **18-digit** Algerian Biometric National Identification Number validation (`/^\d{18}$/`), hashed with HMAC-SHA256. |
| **Seeded Algerian Catalog** | Includes Algiers-based restaurants (such as **Casbah Kitchen** with Couscous Royal, Chakhchoukha Biskria, Rechta Algéroise, Bourek, Chorba Frik, Kalb El Louz) priced in DZD. |

---

## 📦 Direct APK Downloads

Pre-built standalone Release APKs (`arm64-v8a` + `x86_64`, signed and cleartext-HTTP enabled for local dev):

| App | Package ID | Physical Phone (Wi-Fi `192.168.137.121:3000`) | Android Emulator (`10.0.2.2:3000`) | Size |
| --- | --- | --- | --- | --- |
| **Customer App** | `com.deliveryplus.customer` | [Download Customer Wi-Fi APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-customer-wifi.apk) | [Download Customer Emulator APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-customer-emulator.apk) | 69.8 MB |
| **Driver App** | `com.deliveryplus.driver` | [Download Driver Wi-Fi APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-driver-wifi.apk) | [Download Driver Emulator APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-driver-emulator.apk) | 69.0 MB |
| **Restaurant App** | `com.deliveryplus.restaurant` | [Download Restaurant Wi-Fi APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-restaurant-wifi.apk) | [Download Restaurant Emulator APK](https://github.com/Hamza2024-CODE/delivery-apk-ios/raw/main/apks/delivery-plus-restaurant-emulator.apk) | 69.2 MB |

> **Note:** When installing on a physical Android phone, ensure the phone is on the same Wi-Fi network as your backend host (`192.168.137.121`) and port `3000` is reachable through Windows Firewall. If your host LAN IP changes, rebuild the APK with `EXPO_PUBLIC_API_BASE_URL=http://<YOUR-IP>:3000`.

---

## <img src="./backend/assets/icons/architecture.png" width="24" valign="middle"> System Architecture

```mermaid
flowchart LR
    subgraph Clients["Mobile & Web Clients (Expo 57)"]
        C["Customer App"]
        D["Driver App"]
        R["Restaurant App"]
    end

    C & D & R --> GW["API Gateway (:3000)"]

    subgraph Services["NestJS Microservices"]
        GW --> AUTH["auth-service (:3001)"]
        GW --> USER["user-service (:3002)"]
        GW --> REST["restaurant-service (:3003)"]
        GW --> MENU["menu-service (:3004)"]
        GW --> CART["cart-service (:3005)"]
        GW --> ORD["order-service (:3006)"]
        GW --> PAY["payment-service (:3007)"]
        GW --> DEL["delivery-service (:3008)"]
        GW --> DRV["driver-service (:3009)"]
        GW --> TRK["tracking-service (:3010)"]
        GW --> NOTIF["notification-service (:3011)"]
        GW --> AUD["audit-service (:3012)"]
    end

    ORD & PAY & DEL -.->|"order / payment / delivery events"| KAFKA[("Apache Kafka")]
    KAFKA -.-> ORD & NOTIF & DEL

    AUTH & USER & REST & MENU & ORD & PAY & DRV & DEL & NOTIF & AUD --> PG[("PostgreSQL 16 (10 DBs)")]
    CART & TRK --> REDIS[("Redis 7 (State / Rate Limit / Idempotency)")]
    USER & REST & MENU & DRV -.->|"Presigned POST"| S3[("SeaweedFS S3 (:9000)")]
```

---

## 📁 Repository Structure

```text
delivery-apk-ios/
├── apks/                         # 6 ready-to-install Android APKs (Wi-Fi & Emulator variants)
├── apps/
│   ├── customer/                 # Delivery Plus Customer mobile & web app (Expo Router)
│   ├── driver/                   # Delivery Plus Driver mobile & web app (Expo Router)
│   └── restaurant/               # Delivery Plus Restaurant dashboard app (Expo Router)
└── backend/
    ├── shared/                   # Shared library (@food-delivery/shared): auth, outbox, Kafka, Redis, S3, validators
    ├── services/                 # api-gateway + 12 domain microservices
    ├── scripts/                  # Database seeding (seed, seed:demo, seed:e2e), OpenAPI & E2E verification
    ├── docs/                     # Architecture docs, OpenAPI specs, business rules, runbooks
    ├── docker-compose.base.yml   # Postgres, Redis, Zookeeper, Kafka
    └── docker-compose.dev.yml    # All 13 backend containers + SeaweedFS + Kafka UI
```

---

## <img src="./backend/assets/icons/services.png" width="24" valign="middle"> Services &amp; Endpoints

| Service | Internal Port | Gateway Prefix | Responsibility |
| --- | --- | --- | --- |
| `api-gateway` | `3000` | `/` | Single public entry point, CORS, client IP forwarding, internal route & `SYSTEM` token blocking, Swagger UI at `/docs` |
| `auth-service` | `3001` | `/api/auth` | JWT access (15m) + rotating refresh tokens, lockouts, email verification, staff permissions |
| `user-service` | `3002` | `/api/users` | User profiles, avatars, Algerian phone verification & password reset SMS flow |
| `restaurant-service` | `3003` | `/api/restaurants` | Restaurant onboarding, approval workflow, status (`OPEN`/`BUSY`/`CLOSED`), delivery radius |
| `menu-service` | `3004` | `/api/menus` | Menu categories, items, DZD pricing, availability toggles, images |
| `cart-service` | `3005` | `/api/cart` | Atomic Redis shopping cart (Lua compare-and-set) |
| `order-service` | `3006` | `/api/orders` | Order lifecycle, quotes (`250.00 DZD` fee), cancellation rules, transactional outbox |
| `payment-service` | `3007` | `/api/payments` | Simulated payment & refund processing (idempotent) |
| `delivery-service` | `3008` | `/api/deliveries` | Automatic driver dispatch, delivery lifecycle, driver earnings ledger, ratings |
| `driver-service` | `3009` | `/api/drivers` | Driver onboarding (18-digit NIN, private S3 docs), availability, longest-idle queue |
| `tracking-service` | `3010` | `/api/tracking` | Live driver GPS tracking in Redis + Server-Sent Events (`/stream`) |
| `notification-service` | `3011` | `/api/notifications` | Localized Arabic/English in-app notifications per order stage |
| `audit-service` | `3012` | `/api/admin/audit` | Append-only audit log of all staff/admin actions |

---

## <img src="./backend/assets/icons/getting_started.png" width="24" valign="middle"> Quick Start (Backend)

### Prerequisites
- **Node.js 22 LTS** (`>= 22.15`)
- **Docker Desktop** with Compose v2 (**WSL 2** enabled on Windows, **8 GB+ RAM** allocated to Docker)

### 1. Start the Full Backend Stack
```bash
cd backend
npm ci
docker compose -f docker-compose.base.yml -f docker-compose.dev.yml up -d --build --wait --wait-timeout 300
```

> On Windows PowerShell, if `npm` script execution is restricted, use `npm.cmd` instead of `npm`.

### 2. Verify Health &amp; Seed Algerian Demo Data
```bash
# Check gateway health & aggregated Swagger docs
curl http://localhost:3000/health
# Swagger UI: http://localhost:3000/docs
# Kafka UI:   http://localhost:8085

# Seed core test accounts + basic order flow
npm run seed

# Seed full Algerian catalog (6 restaurants, Algiers coordinates, DZD prices, multi-state orders)
npm run seed:demo
```

### 3. Stop / Reset Stack
```bash
docker compose -f docker-compose.base.yml -f docker-compose.dev.yml down       # keep database volumes
docker compose -f docker-compose.base.yml -f docker-compose.dev.yml down -v    # wipe all volumes
```

---

## 🔑 Demo Accounts

Created automatically by `npm run seed` and `npm run seed:demo`:

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Customer (Demo)** | `demo.customer@example.com` | `password123` | Filled cart + orders in `DELIVERED`, `CANCELLED`, `PREPARING`, `PICKED_UP` |
| **Customer (Base)** | `customer@example.com` | `password123` | Base seed customer |
| **Driver (Base)** | `driver@example.com` | `password123` | Verified online driver |
| **Driver (Demo)** | `demo.driver@example.com` | `password123` | Assigned to live demo delivery |
| **Restaurant Owner** | `owner@example.com` | `password123` | Owns **Burger Palace** |
| **Casbah Kitchen Owner** | `casbah.kitchen.owner@example.com` | `password123` | Algerian traditional dishes |
| **Pizza Napoli Owner** | `pizza.napoli.owner@example.com` | `password123` | Italian menu |
| **Staff Super Admin** | `qa.admin@delivery-plus.test` | `Qa-Only-Admin-Passw0rd!` | Auto-bootstrapped in dev/test stacks |

---

## 📱 Mobile Apps (Android &amp; iOS)

Each app under `apps/customer`, `apps/driver`, and `apps/restaurant` is a standalone **Expo 57 / React Native 0.86** project.

### Run in Development (Web / Expo Go / Emulator)
```bash
cd apps/customer   # or apps/driver or apps/restaurant
cp .env.example .env.local
# Set EXPO_PUBLIC_API_BASE_URL=http://localhost:3000 (web), http://10.0.2.2:3000 (Android emulator), or http://<LAN-IP>:3000 (phone)
npm ci
npm run start
```

### Build Android APK Locally
Requires **JDK 21** and **Android SDK** (`ANDROID_HOME` set, with `org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m` in `android/gradle.properties`):
```bash
cd apps/customer
npx expo prebuild --platform android
# Ensure android:usesCleartextTraffic="true" is in android/app/src/main/AndroidManifest.xml if using http://
cd android
EXPO_PUBLIC_API_BASE_URL=http://192.168.137.121:3000 ./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

### Build for iOS (macOS / EAS Build)
```bash
cd apps/customer
npx expo prebuild --platform ios
# Open ios/*.xcworkspace in Xcode, or run: eas build --platform ios
```

---

## <img src="./backend/assets/icons/testing.png" width="24" valign="middle"> Verification &amp; Testing

### Backend
```bash
cd backend
npm run build --workspace=@food-delivery/shared
npm run lint
npm test
npm run build
npm run openapi:validate
```

### Mobile Apps
```bash
cd apps/customer   # or apps/driver or apps/restaurant
npm run typecheck
npm run lint
npm test
```

---

## 🔧 Troubleshooting

- **App shows `"Can't reach Delivery Plus / تعذّر الوصول إلى ديليفري بلس"`:**
  1. Confirm Docker Desktop and all backend containers are healthy (`docker compose -f docker-compose.base.yml -f docker-compose.dev.yml ps`).
  2. Test `http://localhost:3000/health` on the host, and `http://<YOUR-LAN-IP>:3000/health` from your phone's browser.
  3. On Windows, ensure inbound TCP port `3000` is allowed by Windows Defender Firewall and your phone is on the same Wi-Fi network as the PC.
  4. If your PC's Wi-Fi IP changed from `192.168.137.121`, rebuild the Wi-Fi APKs with the new `EXPO_PUBLIC_API_BASE_URL`.
- **Gradle fails with `OutOfMemoryError: Metaspace`:** Increase Metaspace in `android/gradle.properties` to `org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m`.
- **Docker Compose fails with `open //./pipe/dockerDesktopLinuxEngine`:** Ensure **WSL 2** is installed (`wsl.exe --install`) and **Docker Desktop** is open and showing *Engine running*.

---

## <img src="./backend/assets/icons/license.png" width="24" valign="middle"> License

Distributed under the **MIT License**. See [`backend/LICENSE`](./backend/LICENSE) for details.
