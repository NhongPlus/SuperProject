# Bàn giao dự án Vows: tình trạng, quyết định và việc còn dang dở

Tài liệu này tóm tắt toàn bộ session làm việc để chuyển sang VS Code. Mọi chi tiết dưới đây lấy từ session. Những chỗ chưa kiểm chứng được trên staging được đánh dấu **[CHƯA KIỂM CHỨNG]**.

---

## 1. Tổng quan

- **Sản phẩm:** Vows, app thiệp cưới online, giao diện tiếng Việt. Có thể đổi tên thành "Chung Đôi" khi chốt (hiện đang để `BRAND_NAME = "Vows"` trong `src/config/site.ts`).
- **Hai nhánh công việc:**
  1. **Frontend React** (dự án chính, làm trong session này): ứng dụng quản lý thiệp, sửa thiệp, trang khách, trang lỗi.
  2. **Trang chủ tĩnh** (`vows-trang-chu/`, làm từ trước): website HTML/CSS/JS thuần, đã được người dùng duyệt. Không liên quan đến code React. Xem mục 12.
- **Backend:** FastAPI, staging tại `https://api-staging.ketduyen.me`.

---

## 2. Stack và quy ước

| Hạng mục | Giá trị |
|---|---|
| UI | React 18, TypeScript |
| Build | Vite 5 |
| Component | Mantine 7 |
| Router | react-router-dom 6 |
| Package manager | yarn |
| Font | Cormorant Garamond (tiêu đề), Be Vietnam Pro (thân bài), tự lưu trữ qua `@fontsource` |
| Chạy dev | `yarn dev` (Vite proxy tới staging) |
| Kiểm tra | `npx tsc --noEmit -p tsconfig.app.json` và `yarn build` |

Quy ước:
- Biến CSS dùng tiền tố `--cd-` (định nghĩa trong `src/styles/global.css`).
- Mỗi route khai báo trong `src/routes/routes.config.tsx`, thêm trang mới bằng cách thêm một dòng.
- Mọi chuỗi giao diện là tiếng Việt có dấu.
- Comment trong code bằng tiếng Việt.

---

## 3. Môi trường người dùng và cách giao file

- Hệ điều hành: Windows. Dùng **Git Bash** tại `/c/api-test` (không dùng cmd).
- Trong Git Bash, Ctrl+V **không dán được**. Dùng Shift+Insert hoặc chuột phải. Nếu phải dán token, lưu vào file rồi dùng `TOKEN=$(cat token.txt)`.
- Người dùng gặp khó khi dán code, nên **quy định giao file**: mỗi file gửi riêng bằng `SendUserFile`, **không nén zip** (người dùng đã yêu cầu rõ). Có kèm bảng đường dẫn chép đúng vị trí.
- Khi giao file, ghi rõ đường dẫn đích theo kiểu Windows: `src\features\...`.
- Thư mục làm việc tạm: `/tmp/fe/my-fe-app` (bản scratch đã kiểm tra `tsc` và `yarn build`). Thư mục giao file: `/home/claude/out/`.

---

## 4. API backend

### 4.1 Địa chỉ
- Base URL staging: `https://api-staging.ketduyen.me`
- Swagger: `/docs`
- OpenAPI JSON: `/openapi.json`

### 4.2 Danh sách endpoint (đọc từ openapi.json ngày 2026-11-30)

**Auth**
- `POST /auth/register` (body: `email`, `password` 8–128 ký tự, `full_name` tối đa 120; trả 201 `TokenResponse`)
- `POST /auth/login` (body: `email`, `password` 1–128 ký tự; trả 200 `TokenResponse`)
- `POST /auth/refresh` (cookie `refresh_token`; trả 200 `TokenResponse`)
- `POST /auth/logout` (cookie `refresh_token`; trả 204)
- `GET /me` (Bearer; trả `UserResponse`: `id`, `email`, `full_name`, `created_at`)
- `GET /auth/google/authorize` (query `next` tùy chọn, tối đa 500 ký tự; trả 302). **Mới, dùng cho mục 1.**
- `GET /auth/google/callback` (query `code`, `state`, `error`; cookie `oauth_state`; trả 302). **Mới, dùng cho mục 1.**

**Templates**
- `GET /templates`
- `GET /templates/{key}`

**Invitations**
- `GET /invitations`, `POST /invitations` (trả 201)
- `GET /invitations/slug-availability?slug=`
- `GET /invitations/{id}`, `PATCH /invitations/{id}` (JSON Merge Patch, cần `If-Match` là ETag)
- `DELETE /invitations/{id}`
- `POST /invitations/{id}/publish`, `POST /invitations/{id}/unpublish`

**Events**
- `GET /invitations/{id}/events`, `POST /invitations/{id}/events`
- `PATCH /invitations/{id}/events/{event_id}`, `DELETE /invitations/{id}/events/{event_id}`

**Media**
- `GET /invitations/{id}/media` (tùy chọn `album_id`)
- `POST /invitations/{id}/media/upload-url` (body `filename`, `content_type`, `size_bytes`, `album_id?`; trả `media_id`, `upload_url`, `headers`)
- `POST /invitations/{id}/media/{media_id}/complete` (body `width?`, `height?`)
- `PATCH /invitations/{id}/media/{media_id}` (body `album_id`)
- `DELETE /invitations/{id}/media/{media_id}` (không cần If-Match)
- `PUT /invitations/{id}/media/order` (body `media_ids`, mảng uuid từ 1 đến 500). **[CHƯA KIỂM CHỨNG]**: trước đó endpoint này được ghi là "chưa triển khai".

**Albums**
- `GET /invitations/{id}/albums`, `POST /invitations/{id}/albums` (body `title`; trả 201)
- `PATCH /invitations/{id}/albums/{album_id}` (body `title?`, `position?`)
- `DELETE /invitations/{id}/albums/{album_id}` (trả 204)

**Banks**
- `GET /banks` (công khai)

**Public (không cần đăng nhập)**
- `GET /public/invitations/{slug}` (query `side` tùy chọn: `groom` hoặc `bride`). Trả `PublicInvitationResponse` gồm: `slug`, `template_key`, `side`, `content_schema_version`, `content`, `cover_media_id`, `groom_photo_media_id`, `bride_photo_media_id`, `music_media_id`, `events`, `albums`, `gallery`, `media_by_id`, `published_at`, `updated_at`.
- `GET /og/thiep/{slug}` và `GET /og/thiep/{slug}/{side_slug}`: trả HTML có thẻ Open Graph cho bot mạng xã hội. Frontend không gọi.

**System**
- `GET /health`

**Không có endpoint preview.** Mục xem thử đang chờ backend.

### 4.3 Quy tắc API đã xác định
- **If-Match (ETag):** mọi `PATCH` của invitation đều gửi `If-Match` bằng ETag. `POST` tạo event cũng bắt buộc `If-Match`, nếu thiếu server trả **428**. Event update và delete cũng gửi `If-Match` để nhất quán.
- **409 / 412:** ETag đã cũ, cần tải lại thiệp. Hàm `saveErrorMessage` xử lý.
- **428:** thiếu `If-Match`. Hàm `saveErrorMessage` xử lý.
- **Lỗi 422:** FastAPI trả `detail` là mảng `{loc, msg, type}`. `readError` trong `http.ts` đã xử lý, cùng với envelope `{error: {...}}`.
- **CORS:** backend phải liệt kê origin cụ thể và `expose_headers=["ETag"]`.
- **Trạng thái invitation:** trường `status` là chuỗi, không có enum. Quan sát được giá trị `"draft"`. Trạng thái đã đăng dựa vào `published_at`.
- **Template key quan sát được:** `minimalism_dark_red`. Mẫu Dragon dự kiến là `dragon_phoenix_red`. **[CHƯA KIỂM CHỨNG]**.
- **Enum sự kiện:** `EventType`: `engagement`, `family_ceremony`, `religious_ceremony`, `reception`, `other`. `HostSide`: `groom`, `bride`, `both`.
- **Enum người nhận:** `RecipientSide`: `groom`, `bride`. `BirthOrder`: `eldest`, `middle`, `youngest`.
- **MIME ảnh và nhạc cho phép:** `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `audio/mpeg`, `audio/mp3`, `audio/mp4`, `audio/x-m4a`.
- **Giới hạn file:** ảnh tối đa 15 MB, nhạc tối đa 10 MB.
- **Upload 3 bước:** (1) `POST upload-url`, (2) `PUT` file lên S3 với `headers` trả về, (3) `POST complete`. Hàm `uploadMedia` làm đủ 3 bước. **[CHƯA KIỂM CHỨNG]**: S3 có thể chặn PUT từ localhost nếu chưa cấu hình CORS.

### 4.4 Ràng buộc nội dung thiệp (`InvitationContent`)
- `couple.groom` và `couple.bride` (`PersonDto`): `full_name`, `display_name` (tối đa 40), `birth_order`, `bio` (tối đa 500), `family_address` (tối đa 300), `father` và `mother` (`ParentDto`: `full_name` tối đa 100, `is_deceased`).
- `messages`: `greeting` tối đa 1000, `invitation_message` tối đa 500, `guest_notes` tối đa 1000.
- `love_story`: tối đa 12 mục. Mỗi mục: `title` bắt buộc tối đa 100, `description` tối đa 1000, `year` từ 1900 đến 2100, `month` từ 1 đến 12, `media_id` tùy chọn. Mảng được gửi nguyên khối.
- `gifts`: tối đa 4 mục. Mỗi mục: phía người nhận (groom/bride), mã ngân hàng, số tài khoản 6–19 chữ số, tên chủ tài khoản.
- `appearance` (bắt buộc): `sections` (danh sách `SectionKey`), cùng palette, font, nền.

---

## 5. Cấu trúc thư mục và file quan trọng

```
src/
├── main.tsx                         # Bọc ErrorBoundary > App trong BrowserRouter và MantineProvider
├── App.tsx                          # AuthProvider > AuthModal > AppRouter
├── config/site.ts                   # BRAND_NAME, ROUTES, MAIN_NAV, FOOTER_NAV
├── theme/index.ts                   # Theme Mantine
├── styles/
│   ├── global.css                   # Biến --cd-*, nền --cd-blush
│   ├── buttons.module.css           # .btn, .primary, .ghost, .linkU, .pill, .textBtn
│   ├── glass.module.css
│   ├── layout.module.css
│   └── motion.module.css
├── hooks/useCallApi.ts              # Hook gọi API có hủy request cũ
├── services/
│   ├── http.ts                      # request<T>(), ApiError, refreshSession, readError, getErrorMessage
│   ├── auth.service.ts              # LoginBody, ...
│   ├── invitation.service.ts        # DTO nội dung + invitationService
│   ├── event.service.ts             # eventService, ifMatch()
│   ├── album.service.ts             # albumService
│   ├── media.service.ts             # mediaService, uploadMedia, validateFile, readImageSize
│   ├── template.service.ts          # templateService, SectionKey
│   └── public.service.ts            # publicService.get(slug, side)
├── features/
│   ├── auth/
│   │   ├── AuthContext.tsx          # user, checking, openAuth, requireAuth, login, register, logout
│   │   ├── AuthGuards.tsx           # RequireAuth (màn "Cần đăng nhập"), LoginRoute, RegisterRoute
│   │   ├── AuthModal.tsx
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── passwordRules.ts         # checkPassword, isPasswordValid
│   │   ├── auth.module.css
│   │   ├── fieldClassNames.ts       # textFieldClassNames, passwordFieldClassNames
│   │   └── PasswordField.tsx        # ĐÃ BỎ, CẦN XÓA
│   ├── invitations/
│   │   ├── invitationHelpers.ts     # SLUG_MIN=3, SLUG_MAX=60, slugify, validateSlug, isPublished, formatDateTime, saveErrorMessage
│   │   ├── useSlugAvailability.ts   # debounce 400 ms
│   │   ├── useInvitations.ts        # useInvitationList, useInvitation
│   │   ├── useEvents.ts, useMedia.ts, useAlbums.ts, useBanks.ts
│   │   ├── EventsSection.tsx
│   │   ├── MediaSection.tsx         # Slot: bìa, ảnh cô dâu, ảnh chú rể, nhạc
│   │   ├── AlbumsSection.tsx        # Album, ảnh gallery, Trước/Sau, chuyển album
│   │   ├── GiftsSection.tsx
│   │   └── content/
│   │       ├── shared.ts            # clean(), SectionProps
│   │       ├── CoupleSection.tsx
│   │       ├── MessagesSection.tsx
│   │       ├── LoveStorySection.tsx # Có ô chọn ảnh và tải ảnh mới
│   │       └── SectionsSection.tsx
│   ├── public/toSampleData.ts       # Chuyển PublicInvitationDto sang SampleData
│   └── templates/                   # TemplateModal, TemplatePreview, useTemplates, templateHelpers
├── pages/
│   ├── home/HomePage.tsx
│   ├── templates/                   # TemplatesPage, TemplatePreviewPage, TemplateDemoPage
│   ├── create/CreateInvitationPage.tsx
│   ├── invitations/
│   │   ├── InvitationsPage.tsx      # Danh sách, nút "Tạo thiệp mới"
│   │   └── InvitationEditPage.tsx   # Trang sửa đầy đủ
│   ├── public/PublicInvitationPage.tsx
│   ├── account/AccountPage.tsx
│   └── exception/                   # Trang lỗi
│       ├── ErrorPage.tsx + ErrorPage.module.css
│       ├── ErrorBoundary.tsx
│       ├── NotFoundPage.tsx         # 404
│       ├── ForbiddenPage.tsx        # 403
│       └── ServerErrorPage.tsx      # 500
├── components/layout/
│   ├── PublicLayout.tsx             # SiteHeader + Outlet + SiteFooter
│   ├── SiteHeader.tsx               # Logged in: "Thiệp của tôi". Nút "Tạo thiệp" luôn đi tới mẫu thiệp
│   └── SiteFooter.tsx
├── routes/
│   ├── routes.config.tsx            # Khai báo mọi route
│   ├── AppRouter.tsx                # Dựng Routes, route "*" hiện NotFoundPage
│   └── types.ts                     # AppRoute, LayoutKind = 'public' | 'none'
└── designs/                         # Các mẫu thiệp để render
    ├── types.ts                     # SampleData, TemplateProps, TemplateModule
    ├── registry.ts                  # templates, getTemplate(slug)
    ├── sampleData.ts
    └── catalog/dragon-phoenix-red/index.tsx   # Component: DragonPhoenixRed, default export template
```

### 5.1 Route hiện tại (`routes.config.tsx`)

| Key | Path | Layout | Auth |
|---|---|---|---|
| home | `/` | none | |
| login | `/dang-nhap` | none | |
| register | `/dang-ky` | none | |
| templateDemo | `/mau-thiep/:slug/demo` | none | |
| account | `/tai-khoan` | public | có |
| templates | `/mau-thiep` | public | |
| templateDetail | `/mau-thiep/:key` | public | |
| create | `/tao-thiep` | public | có |
| invitations | `/thiep-cua-toi` | public | có |
| invitationEdit | `/thiep-cua-toi/:id` | public | có |
| publicInvitation | `/:slug` | none | |
| (catch-all) | `*` | public | |

Ghi chú: route `/:slug` nằm cuối danh sách. React Router ưu tiên route tĩnh nên không đè các trang khác. Route `*` trong nhóm public hiện trang 404.

---

## 6. Các tính năng đã làm

### 6.1 Nền tảng
- `http.ts`: `request<T>(path, {method, body, headers, signal, auth})` trả về `{data, etag}`. Có **single-flight `refreshSession()`**. `ApiError` có `status`, `code`, `details`. `getErrorMessage(err)` trả chuỗi lỗi hoặc null.
- `useCallApi(fn)` trả về `{data, error, loading, run}` và hủy request cũ hoặc của component đã unmount. Quy ước: hàm fetch khai báo **ngoài** component.
- Auth: access token nằm trong bộ nhớ. Refresh token là cookie httpOnly.
- `RequireAuth`: nếu chưa đăng nhập, hiện card "Cần đăng nhập" với nút "Đăng nhập" và "Tạo tài khoản", không chuyển hướng.

### 6.2 Đăng nhập và đăng ký
- Hai form dùng Mantine `PasswordInput` (có nút hiện/ẩn mật khẩu sẵn) và `TextInput` với `classNames` lấy từ `auth.module.css`, để giữ đúng kiểu cũ: nhãn 14px, khung bo 14px, nền trắng mờ, cao 48px, viền focus màu rượu vang.
- Quy tắc mật khẩu (`passwordRules.ts`): tối thiểu 8 ký tự, có chữ hoa, có chữ thường. Form đăng ký hiện checklist và khóa nút đến khi hợp lệ và xác nhận khớp.
- Lý do: người dùng báo mật khẩu chỉ có số bị chấp nhận, nên yêu cầu phải có chữ.
- Các ô họ tên và email trong form đăng ký cũng đã đổi sang `TextInput`.

### 6.3 Danh sách thiệp (`InvitationsPage`)
- Card có tiêu đề, badge "Đã đăng" hoặc "Bản nháp", đường dẫn `/slug`, thời gian cập nhật, nút "Chỉnh sửa".
- Card đầu tiên là ô nét đứt "Tạo thiệp mới", đi tới `ROUTES.templates`.

### 6.4 Tạo thiệp (`CreateInvitationPage`)
- Đọc `location.state.templateKey`. Nếu thiếu thì hiện "Chưa chọn mẫu" kèm link tới trang mẫu.
- Form: tên thiệp, slug tự sinh từ tên, tên chú rể và cô dâu. Gửi kèm `content.appearance` lấy từ mặc định của mẫu.
- Tạo xong chuyển tới `/thiep-cua-toi/<id>`.

### 6.5 Trang sửa thiệp (`InvitationEditPage`)
Thứ tự các mục trên trang:
1. Header: tên, badge trạng thái, nút "Đăng thiệp" hoặc "Gỡ đăng", thời gian cập nhật.
2. `EditForm`: tên thiệp, đường dẫn (có kiểm tra slug trùng). Chỉ gửi các trường đã đổi.
3. `CoupleSection`: thông tin cô dâu chú rể (mục 2).
4. `MessagesSection`: lời chào và lời mời (mục 3).
5. `LoveStorySection`: chuyện tình yêu (mục 4).
6. `SectionsSection`: hiện, ẩn, sắp xếp các phần (mục 5).
7. `MediaSection`: ảnh bìa, ảnh cô dâu, ảnh chú rể, nhạc.
8. `AlbumsSection`: album và ảnh gallery (mục 6).
9. `GiftsSection`: mừng cưới (ngân hàng).
10. `EventsSection`: sự kiện.
11. Nút "Xóa thiệp" (có hộp xác nhận).

Quy tắc lưu: mỗi mục có nút "Lưu" riêng và gửi PATCH riêng với `If-Match`. Sau khi lưu, `onChanged` tải lại thiệp để lấy ETag mới. Điều này tránh lỗi 409 khi lưu liên tiếp.

Lỗi ngoài dự kiến trên trang sửa: 404 hiện `NotFoundPage`, 403 hiện `ForbiddenPage`.

### 6.6 Sự kiện (`EventsSection`, `event.service.ts`)
- Tạo, sửa, xóa sự kiện. Nhãn tiếng Việt cho loại sự kiện và bên tổ chức.
- Mọi lệnh ghi đều gửi `If-Match` với ETag hiện tại.
- Sau mỗi thay đổi gọi `onChanged` để làm mới ETag của thiệp.

### 6.7 Ảnh (`MediaSection`, `media.service.ts`)
- Bốn slot: ảnh bìa, ảnh cô dâu, ảnh chú rể, nhạc.
- Thay ảnh: tải ảnh mới, rồi xóa ảnh cũ.
- Xóa slot: đặt về null.
- `validateFile` kiểm tra MIME và kích thước trước khi upload.
- `readImageSize` lấy width và height để gửi khi complete.

### 6.8 Album và gallery (`AlbumsSection`, `album.service.ts`)
- Chip album kèm số lượng ảnh. Chip "Chưa xếp album" (value `__none__`).
- Tạo album, đổi tên (`AlbumEditor` có key theo id album), xóa album.
- Tải ảnh vào album đang chọn. Giới hạn số ảnh lấy từ `template.manifest.max_gallery_images`.
- Chuyển ảnh sang album khác bằng Select.
- Xóa ảnh khỏi gallery.
- Trước và Sau: đổi thứ tự ảnh trong album, gọi `PUT /media/order` với danh sách id ảnh (chỉ ảnh, không gồm nhạc). **[CHƯA KIỂM CHỨNG]**.
- Gallery là các ảnh không nằm trong ba slot ảnh (bìa, cô dâu, chú rể).

### 6.9 Mừng cưới (`GiftsSection`)
- Tối đa 4 mục. Chọn phía người nhận (groom hoặc bride).
- Chọn ngân hàng bằng Select có tìm kiếm, dữ liệu từ `GET /banks`.
- Số tài khoản 6–19 chữ số, tên chủ tài khoản.
- Lưu bằng PATCH `content.gifts` với ETag.

### 6.10 Mục nội dung (`content/`)

**Mục 2: `CoupleSection`**
- Hai khối (chú rể, cô dâu). Mỗi khối gồm: họ tên, tên hiển thị, con thứ mấy, giới thiệu, địa chỉ gia đình, cha, mẹ kèm checkbox "Cố".
- `normalizePerson` chuyển chuỗi rỗng thành null để so sánh thay đổi và gửi đúng.
- Lưu bằng PATCH `content.couple`.

**Mục 3: `MessagesSection`**
- Lời chào, lời mời, ghi chú cho khách, có giới hạn ký tự.
- Lưu bằng PATCH `content.messages`.

**Mục 4: `LoveStorySection`**
- Thêm, sửa, xóa, đổi thứ tự lên và xuống. Tối đa 12 mục.
- Kiểm tra: tiêu đề bắt buộc, năm 1900–2100, tháng 1–12.
- Mỗi mục có ô chọn ảnh có sẵn (`useMedia`, chỉ lấy ảnh MIME `image/*`), xem trước ảnh, nút tải ảnh mới (`uploadMedia`, sau đó gắn `media_id`), nút bỏ ảnh.
- Mảng `love_story` được gửi nguyên khối, vì merge patch thay thế toàn bộ mảng.
- Đã sửa lỗi TypeScript: `year` và `month` là tùy chọn, dùng `?? null`. Hàm đổi chỗ phần tử không truy cập mảng trực tiếp, để qua `noUncheckedIndexedAccess`.

**Mục 5: `SectionsSection`**
- Danh sách "Đang hiển thị" (có Lên, Xuống, Ẩn) và "Đang ẩn" (có Hiện).
- Danh sách lấy từ `template.manifest.sections`. Khi chưa có template thì dùng `default_sections`.
- Chỉ gửi `content.appearance.sections`, các trường còn lại trong appearance được giữ nguyên.

**Mục 6: sắp xếp ảnh**
- Xem mục 6.8 (nút Trước và Sau trong `AlbumsSection`).

### 6.11 Trang khách (`PublicInvitationPage`, `public.service.ts`, `toSampleData.ts`)
- Route `/:slug`, không cần đăng nhập. Gọi `GET /public/invitations/{slug}`. Hỗ trợ `?side=groom` hoặc `?side=bride`.
- Nếu API trả 404 thì hiện `NotFoundPage` (thiệp không tồn tại hoặc chưa đăng).
- Bảng map `TEMPLATE_VIEWS`: `dragon_phoenix_red` → `dragonPhoenixRed.Component`. Thêm mẫu mới bằng cách thêm một dòng vào đây.
- `toSampleData(inv)` chuyển sang `SampleData`:
  - `groom` và `bride`: ưu tiên `display_name`, không có thì dùng `full_name`.
  - `date`: đổi `yyyy-mm-dd` thành `dd.mm.yyyy`, lấy từ sự kiện đầu tiên.
  - `time`: `start_time` của sự kiện đầu tiên.
  - `venue`: `venue_name`. `address`: `address`.
- **Mẫu Dragon chỉ có một khối ngày giờ và địa điểm**, nên chỉ lấy sự kiện đầu tiên. Các phần khác (lời chào, chuyện tình yêu, album, gallery, mừng cưới) **chưa được đưa vào mẫu**.

### 6.12 Trang lỗi (`src/pages/exception/`)
- `ErrorPage`: khung chung gồm mã lỗi, tiêu đề, mô tả và nút. Khung kính bo vòm, font Cormorant cho mã lỗi.
- `NotFoundPage` (404): "Không tìm thấy trang". Nút "Về trang chủ" và "Xem mẫu thiệp".
- `ForbiddenPage` (403): "Bạn không có quyền xem trang này". Nút "Thiệp của tôi" và "Về trang chủ".
- `ServerErrorPage` (500): "Đã có lỗi xảy ra". Nút "Tải lại trang" và "Về trang chủ".
- `ErrorBoundary`: class component bắt lỗi render, hiện `ServerErrorPage`. Được bọc trong `main.tsx`.
- Route `*` trong nhóm public hiện `NotFoundPage` (trước đây redirect về mẫu thiệp).

---

## 7. Quyết định kỹ thuật

| Quyết định | Lý do |
|---|---|
| Mọi lệnh ghi thiệp và sự kiện đều gửi `If-Match` | Event create trả 428 nếu thiếu. Với PATCH, tránh ghi đè khi ETag cũ |
| Sau mỗi lần ghi, tải lại thiệp (`onChanged`) | Lấy ETag mới để lần lưu sau không bị 409 |
| Mỗi mục nội dung có nút lưu riêng | Giảm xung đột, dễ hiểu với người dùng, PATCH chỉ gửi phần đã đổi |
| `love_story` gửi nguyên mảng | Merge patch thay thế cả mảng, không merge từng phần tử |
| `saveErrorMessage` tập trung lỗi 409, 412, 428 | Thông báo tiếng Việt nhất quán ở mọi mục |
| Giữ `React.StrictMode` | Dev chạy effect hai lần, nên Network hiện request trùng và một request bị hủy màu đỏ. Đây không phải lỗi, production gọi một lần |
| Ô nhập auth dùng Mantine `TextInput`/`PasswordInput` với `classNames` | Có sẵn nút hiện mật khẩu và validation. Giữ giao diện cũ qua CSS module |
| Trang lỗi đặt trong `src/pages/exception/` | Người dùng yêu cầu thư mục riêng để dễ tìm |
| `ErrorBoundary` bọc cả app | Tránh màn hình trắng khi có lỗi render |
| Trang khách dùng route `/:slug` không layout | Trang khách có thiết kế riêng, không có header của site |
| Mẫu Dragon chỉ nhận `SampleData` | Mẫu đã có sẵn props này, không sửa mẫu để tránh ảnh hưởng thiết kế đã duyệt |

---

## 8. Lỗi đã gặp và cách xử lý

| Lỗi | Nguyên nhân | Cách xử lý |
|---|---|---|
| `Type 'unknown' is not assignable to type 'ReactNode'` | `{error && <Alert/>}` với `error: unknown` | Dùng `{!!error && ...}` |
| Lỗi TS trên `ifMatch` (`{'If-Match': string} \| {'If-Match'?: undefined}`) | Kiểu trả về suy ra không đồng nhất | Khai báo kiểu trả về `Record<string, string>` |
| Event create trả 428 | Thiếu `If-Match`, dù đặc tả ghi là tùy chọn | Gửi `If-Match` ở mọi lệnh event |
| Publish báo "Thiệp chưa đủ thông tin để đăng" | Backend kiểm tra thiếu dữ liệu, không nói rõ trường nào | Đã thêm sự kiện. **[CHƯA KIỂM CHỨNG]** |
| Lỗi 409 khi lưu liên tiếp | ETag cũ sau khi sửa sự kiện | Gọi `onChanged` để tải lại thiệp |
| `item.year` possibly undefined | Kiểu tùy chọn và `noUncheckedIndexedAccess` | Dùng `?? null`, đổi chỗ phần tử có kiểm tra |
| Duplicate label trong LoginForm (TS17008) | Còn thẻ `<label>` thừa sau khi thay thế | Xóa thẻ thừa |
| Email và mật khẩu trông khác nhau | Email là `<input>` thô, mật khẩu là Mantine | Thống nhất sang `TextInput` rồi áp CSS |
| Gõ lệnh trong cmd thay vì Git Bash | Đường dẫn `/c/api-test` không đúng shell | Hướng dẫn chuyển sang Git Bash |
| Ctrl+V không dán được trong Git Bash | Khác với terminal Windows thông thường | Dùng Shift+Insert, chuột phải, hoặc lưu vào file |
| Notepad lưu thành `.txt` | Thiếu phần mở rộng khi lưu | Hướng dẫn đặt tên file đầy đủ |
| `bash test-api.sh` báo không có file | Chạy sai thư mục hoặc file script không đúng | Hướng dẫn kiểm tra `ls` |

Cảnh báo chưa xử lý: nếu máy bạn bật `exactOptionalPropertyTypes`, các lỗi sau sẽ xuất hiện: `media.service.ts` (truyền `signal` có thể là `undefined`), `public.service.ts` (`signal`), và `RequestOptions` trong `http.ts`. Người dùng chưa báo lỗi này. **[CHƯA XỬ LÝ]**

---

## 9. Đầu việc

### 9.1 Từ tài liệu Word feedback (task.docx)

| Mục | Nội dung | Trạng thái |
|---|---|---|
| 1 | Đăng ký và đăng nhập qua nền tảng khác (Google, v.v.) | **Chưa làm, bị chặn.** Endpoint `GET /auth/google/authorize` và `GET /auth/google/callback` đã có trong spec. Cần xác nhận nhà cung cấp và luồng sau khi quay về |
| 2 | Thông tin chi tiết cô dâu chú rể (`content.couple`) | **Đã làm** |
| 3 | Lời chào và lời mời (`content.messages`) | **Đã làm** |
| 4 | Chuyện tình yêu (`content.love_story`) | **Đã làm.** Có ô chọn ảnh và tải ảnh mới |
| 5 | Hiện, ẩn, sắp xếp các phần (`content.appearance.sections`) | **Đã làm** |
| 6 | Sắp xếp thứ tự ảnh (`PUT /media/order`) | **Đã làm phía frontend, [CHƯA KIỂM CHỨNG]** trên backend |
| 7 | Trang khách `/:slug` và trang xem thử (preview) | Trang khách **đã làm**. **Xem thử chưa làm**, chờ backend có API preview |
| 8 | Ghép dữ liệu thật vào mẫu Dragon Phoenix Red | **Đã làm** một phần: chỉ ngày, giờ, địa điểm, tên cô dâu chú rể. Chưa đưa lời chào, chuyện tình, album, gallery, mừng cưới vào mẫu |
| - | Ô mật khẩu có nút hiện và ẩn | **Đã làm** (Mantine PasswordInput) |
| - | Mật khẩu phải có chữ, không chỉ số | **Đã làm** (`passwordRules.ts`) |
| - | Đăng nhập trước khi tạo hoặc xem thiệp | **Đã làm** (`RequireAuth` hiện card "Cần đăng nhập") |

### 9.2 Việc khác đã làm trong session
- Trang lỗi 404, 403, 500, `ErrorBoundary`, route `*`, thư mục `src/pages/exception/`.
- Sửa lỗi TypeScript với cấu hình nghiêm (`noUncheckedIndexedAccess`).
- Đổi ô email và họ tên sang Mantine để đồng nhất với ô mật khẩu.

### 9.3 Việc người dùng cần tự làm
- Xóa `src\features\auth\PasswordField.tsx`, vì không còn dùng.
- Xóa thư mục `src\components\errors\` và `src\pages\errors\` nếu còn sót từ bản trước. Nội dung đã được chuyển sang `src\pages\exception\`.
- Chạy `yarn build` sau khi chép các file mới.
- Kiểm tra trên staging: upload ảnh, sắp xếp ảnh, publish, key mẫu.

### 9.4 Việc cần xác nhận với backend hoặc người dùng
- Nhà cung cấp đăng nhập ngoài (mục 1): chỉ Google, hay thêm nền tảng khác?
- Luồng sau khi quay về từ Google: frontend cần xử lý `next` thế nào, và gọi `/auth/refresh` ra sao?
- Có API preview không? Nếu có, cần đường dẫn và cách xác thực.
- Key mẫu thiệp thật trên backend: `dragon_phoenix_red` hay khác?
- `PUT /media/order` có chạy được trên staging không, và có cần gửi cả ID nhạc không?
- Publish cần những trường nào để không báo "chưa đủ thông tin"?
- S3 đã cấu hình CORS cho `localhost` chưa?

---

## 10. Gợi ý việc tiếp theo

1. Kiểm tra toàn bộ luồng trên staging theo thứ tự: đăng ký, tạo thiệp, sửa từng mục, upload, album, publish, mở trang khách.
2. Làm mục 1 (đăng nhập Google) khi backend xác nhận luồng.
3. Làm xem thử khi có API preview.
4. Đưa các mục còn lại (lời chào, chuyện tình, album, gallery, mừng cưới) vào mẫu Dragon hoặc tạo mẫu mới.
5. Xử lý cảnh báo `exactOptionalPropertyTypes` nếu người dùng bật cấu hình đó.

---

## 11. Phụ lục: file đã giao cho người dùng trong session

Các file đã giao theo kiểu riêng lẻ, không nén. Người dùng chép đè theo đường dẫn tương ứng.

**Đợt 1 (mục 2 đến 8):**
- `src/features/invitations/content/shared.ts` (mới)
- `src/features/invitations/content/CoupleSection.tsx` (mới)
- `src/features/invitations/content/MessagesSection.tsx` (mới)
- `src/features/invitations/content/LoveStorySection.tsx` (mới, sau đó sửa nhiều lần)
- `src/features/invitations/content/SectionsSection.tsx` (mới, sau đó sửa lỗi index)
- `src/pages/invitations/InvitationEditPage.tsx` (ghi đè)
- `src/services/media.service.ts` (ghi đè, thêm `reorder`)
- `src/features/invitations/AlbumsSection.tsx` (ghi đè, thêm Trước/Sau)
- `src/services/public.service.ts` (mới)
- `src/features/public/toSampleData.ts` (mới)
- `src/pages/public/PublicInvitationPage.tsx` (mới)
- `src/routes/routes.config.tsx` (ghi đè, thêm route `/:slug`)

**Đợt 2 (ảnh chuyện tình và lỗi TypeScript):**
- `LoveStorySection.tsx`, `SectionsSection.tsx`, `AlbumsSection.tsx` (đã sửa lỗi index)

**Đợt 3 (form đăng nhập):**
- `src/features/auth/LoginForm.tsx`, `RegisterForm.tsx`, `fieldClassNames.ts` (mới), `auth.module.css` (ghi đè)

**Đợt 4 (trang lỗi):**
- `src/main.tsx` (ghi đè)
- `src/routes/AppRouter.tsx` (ghi đè)
- `src/pages/public/PublicInvitationPage.tsx` (ghi đè, bổ sung 404)
- `src/pages/invitations/InvitationEditPage.tsx` (ghi đè, bổ sung 403 và 404)
- `src/pages/exception/*` (mới, sáu file)

---

## 12. Nhánh trang chủ tĩnh (vows-trang-chu) và hệ thiết kế

Đây là nhánh riêng, không nằm trong dự án React. Skill `vows-wedding-ui` ghi lại quy ước thiết kế.

**Trạng thái:**
- Trang chủ đã xong và được duyệt. Gồm `index.html`, `assets/css/style.css`, `assets/css/fonts.css`, `assets/js/main.js`, `assets/fonts/`, `assets/media/`, `README.md`.
- Bản thiết kế trên canvas và file Figma (gói Starter, giới hạn gọi MCP rất thấp).
- Chưa làm: mẫu thiệp, bảng giá, cẩm nang, đăng nhập và đăng ký (bản tĩnh), trình tạo thiệp, trang thiệp khách mời.

**Bảng màu:**

| Biến | Giá trị | Dùng cho |
|---|---|---|
| `--blush` | #f6e8ea | Nền toàn trang |
| `--ink` | #3a1220 | Chữ chính, tiêu đề |
| `--ink-soft` | #5e2c3b | Đoạn văn |
| `--muted` | #7a4555 | Nhãn, chú thích |
| `--rose` | #9c3459 | Chữ nhấn, số thứ tự, icon |
| `--wine` | #5b1730 | Nút chính |
| `--line` | rgba(58,18,32,.14) | Đường kẻ |

**Chữ:** tiêu đề Cormorant Garamond 600, từ nhấn nghiêng 500 màu `--rose`. Thân bài Be Vietnam Pro.

**Họa tiết:** cổng vòm (`border-radius: W/2 W/2 18px 18px`), logo hai vòng nhẫn, kính trong (không mờ đục).

**Quy tắc:** không có mép cắt cứng, không lưới thẻ bo giống nhau, không emoji, không gradient trang trí. Hỗ trợ responsive hai mốc 960px và 760px. Tôn trọng `prefers-reduced-motion`.

**Lời văn:** tiếng Việt ấm áp, câu ngắn. Khẩu hiệu đã chốt: "Bước qua cánh cổng, bắt đầu mãi mãi."

---

## 13. Ghi chú cho người tiếp tục

- Đây là tài liệu bàn giao. Hãy đọc mục 4 (API), mục 7 (quyết định) và mục 9 (việc còn lại) trước khi viết code mới.
- Mọi file giao cho người dùng đều là file riêng, không nén. Giữ nguyên quy ước này.
- Khi tạo mục mới, dùng `TextInput`/`PasswordInput` với `classNames` nếu là form auth, và dùng pattern `useCallApi` + `saveErrorMessage` cho các mục nội dung.
- Luôn kiểm tra bằng `npx tsc --noEmit -p tsconfig.app.json` và `yarn build` trước khi giao.