import { APP_CONFIG } from '../../config/app.config';
import { ROUTES } from '../../config/site';
import { useAuth } from './AuthContext';
import styles from './auth.module.css';

// Đường dẫn quay lại sau khi đăng nhập Google. Đang ở trang đăng nhập hoặc đăng ký thì về trang chủ.
function currentNextPath(): string {
  const { pathname, search } = window.location;
  if (pathname === ROUTES.login || pathname === ROUTES.register) return ROUTES.home;
  return `${pathname}${search}`;
}

// Nút đăng nhập bằng Google. Backend tự chuyển hướng sang Google rồi về lại web.
export function GoogleSignIn() {
  const { oauthError } = useAuth();

  // Chuyển trang đầy đủ (không dùng fetch) vì Google cần đi qua trình duyệt
  const startGoogleLogin = () => {
    const next = encodeURIComponent(currentNextPath());
    window.location.href = `${APP_CONFIG.apiBaseUrl}${APP_CONFIG.apiPrefix}/auth/google/authorize?next=${next}`;
  };

  return (
    <>
      <div className={styles.divider}>hoặc</div>
      {oauthError && <p className={styles.error}>{oauthError}</p>}
      <div className={styles.social}>
        <button type="button" className={styles.socialBtn} onClick={startGoogleLogin}>
          Tiếp tục với Google
        </button>
      </div>
    </>
  );
}
