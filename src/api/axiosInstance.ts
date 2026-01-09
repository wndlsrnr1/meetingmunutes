import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { urlSettings } from "../settings/url-settings";

const axiosInstance = axios.create({
  baseURL: urlSettings.apiBaseUrl,
  timeout: 10000, // 10초 (일반 API 요청)
  withCredentials: false, // 백엔드 CORS 설정 확인 필요 시 false 유지
});

// Request 인터셉터: 토큰 자동 추가 및 Content-Type 설정
axiosInstance.interceptors.request.use(
  function (config: InternalAxiosRequestConfig) {
    // STT 변환 및 파일 업로드는 긴 타임아웃 적용 (2시간)
    if (
      config.url?.includes("/stt/sessions") ||
      config.url?.includes("/upload") ||
      config.url?.includes("/convert")
    ) {
      config.timeout = 7200000; // 2시간
    }

    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    } else if (refreshToken) {
      config.headers.Authorization = `Refresh ${refreshToken}`;
    }

    // Content-Type 설정 (Swagger 스펙에 맞게 최적화)
    if (config.data instanceof FormData) {
      // FormData: Content-Type을 완전히 제거하여 브라우저가 자동으로 multipart/form-data와 boundary 설정하도��� 함
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    } else if (
      config.data === null ||
      config.data === undefined ||
      config.data === ""
    ) {
      // 본문이 없음: Content-Type 완전 제거
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
      // 아예 data를 undefined로 설정
      config.data = undefined;
    } else if (typeof config.data === "object") {
      // JSON 객체: application/json 설정
      config.headers["Content-Type"] = "application/json";
    }

    console.log("📤 Request Config:", {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      hasData: !!config.data,
      dataType: config.data?.constructor?.name,
      contentType:
        config.headers["Content-Type"] || "auto (브라우저 자동 설정)",
      authorization: config.headers.Authorization ? "Bearer ***" : "none",
    });

    return config;
  },
  function (error: AxiosError) {
    return Promise.reject(error);
  }
);

// Response 인터셉터: 새 토큰 자동 저장 및 401 처리
axiosInstance.interceptors.response.use(
  function (response: AxiosResponse) {
    // x-new-access-token 헤더 있으면 자동 저장
    const newToken = response.headers["x-new-access-token"];
    if (newToken) {
      console.log("🔑 새 액세스 토큰 자동 갱신됨");
      localStorage.setItem("accessToken", newToken);
    }

    // 204 No Content 응답 처리 (STT convert 등)
    if (response.status === 204) {
      console.log("📥 204 No Content Response:", {
        url: response.config.url,
        method: response.config.method,
        hasData: !!response.data,
      });

      // 빈 응답 데이터를 빈 객체로 변환 (downstream에 처리하기 쉽게)
      if (!response.data || response.data === "") {
        response.data = {} as any;
      }
    } else {
      // 모든 성공 응답 상세 로깅
      console.log("📥 Response Success:", {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        method: response.config.method?.toUpperCase(),
        hasData: !!response.data,
        dataType: typeof response.data,
        dataKeys: response.data ? Object.keys(response.data) : [],
        contentType: response.headers["content-type"],
      });

      // upload 엔드포인트는 더 자세히 로깅
      if (response.config.url?.includes("/upload")) {
        console.log("📥 Upload Response Detail:", {
          data: response.data,
          errorCode: response.data?.errorCode,
          hasBody: !!response.data?.body,
          sessionId: response.data?.body?.session?.id,
        });
      }
    }

    return response;
  },
  async function (error: AxiosError) {
    const status = error.response?.status;
    const url = error.config?.url;
    const originalConfig = error.config;

    // 401 시 토큰 자동 갱신 시도
    if (status === 401 && originalConfig) {
      const refreshToken = localStorage.getItem("refreshToken");

      // refreshToken이 있으면 갱신 시도
      if (refreshToken) {
        try {
          console.log("🔄 토큰 만료 - 자동 갱신 시도 중...");

          const { data } = await axios.post<{
            accessToken: string;
            refreshToken: string;
          }>(`${urlSettings.apiBaseUrl}/auth/refresh`, { refreshToken });

          console.log("✅ 토큰 갱신 성공!");
          localStorage.setItem("accessToken", data.accessToken);
          localStorage.setItem("refreshToken", data.refreshToken);

          // 원래 요청 재시도
          if (originalConfig.headers) {
            originalConfig.headers.Authorization = `Bearer ${data.accessToken}`;
          }

          return axiosInstance(originalConfig);
        } catch (refreshError) {
          console.error("❌ 토큰 갱신 실패 - 로그아웃 처리");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");

          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }

          return Promise.reject(refreshError);
        }
      }
    }

    // convert 요청 실패 시 특별히 더 자세한 로깅
    if (url?.includes("/stt/sessions/") && url?.includes("/convert")) {
      console.error("");
      console.error("❌".repeat(25));
      console.error("=== STT CONVERT 요청 실패 (Axios Interceptor) ===");
      console.error("❌".repeat(25));
      console.error("📛 Status Code:", status);
      console.error("📛 Status Text:", error.response?.statusText);
      console.error("📛 Request URL:", error.config?.url);
      console.error("📛 Request Method:", error.config?.method?.toUpperCase());
      console.error(
        "📛 Request Headers:",
        JSON.stringify(error.config?.headers, null, 2)
      );
      console.error("📛 Request Data:", error.config?.data);
      console.error(
        "📛 Response Data:",
        JSON.stringify(error.response?.data, null, 2)
      );
      console.error("📛 Error Message:", error.message);
      console.error("📛 Error Code:", error.code);
      console.error("❌".repeat(25));
    }

    // 프로필 조회 403/401 에러는 조용히 처리 (로그인하지 않은 상태)
    const isProfileEndpoint = url === "/users/me/profile";
    const isTemplatesEndpoint = url === "/templates";
    const isAuthError = status === 401 || status === 403;

    if (isProfileEndpoint && isAuthError) {
      console.log("🔒 인증 필요:", { status, url });
      return Promise.reject(error);
    }

    // 템플릿 조회 에러는 조용히 처리 (인증 필요하거나 권한 없음)
    if (isTemplatesEndpoint && isAuthError) {
      console.log("🔒 템플릿 접근 권한 필요:", { status, url });
      return Promise.reject(error);
    }

    // 다른 에러는 로깅
    console.error("📥 Response Error:", {
      status,
      url,
      data: error.response?.data,
    });

    // 401 에러 시 로그아웃 처리 (토큰 갱신 실패한 경우)
    if (status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      // 현재 페이지가 로그인 페이지가 아닐 때만 리다이렉트
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    // 403 에러 시 토큰 제거 (권한 없음)
    if (status === 403 && !isProfileEndpoint) {
      console.error("⛔ 403 Forbidden - 접근 권한 없음");
      console.error("⛔ URL:", url);
      console.error("⛔ 응답:", error.response?.data);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
