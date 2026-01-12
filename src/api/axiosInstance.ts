import axios, {
    AxiosError,
    InternalAxiosRequestConfig,
    AxiosResponse,
  } from "axios";
  import { urlSettings } from "../settings/url-settings";
  const axiosInstance = axios.create({
    baseURL: urlSettings.apiBaseUrl,
    timeout: 7200000, // 10초 (일반 API 요청)
    withCredentials: false, // 백엔드 CORS 설정 확인 필요 시 false 유지
  });
  // 토큰 갱신 상태 관리
  let isRefreshing = false;
  let refreshSubscribers: ((token: string) => void)[] = [];
  // 토큰 갱신 대기 중인 요청들을 처리
  const onRefreshed = (token: string) => {
    refreshSubscribers.forEach((callback) => callback(token));
    refreshSubscribers = [];
  };
  // 토큰 갱신 대기열에 추가
  const addRefreshSubscriber = (callback: (token: string) => void) => {
    refreshSubscribers.push(callback);
  };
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
      // Content-Type 설정: FormData만 특별 처리, 나머지는 axios 기본 동작
      if (config.data instanceof FormData) {
        // FormData: Content-Type 제거하여 브라우저가 boundary 자동 설정
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
      // JSON 객체 (빈 객체 포함)는 axios가 자동으로 application/json 설정
      console.log(" Request Config:", {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        hasData: !!config.data,
        dataType: config.data?.constructor?.name || "none",
        contentType:
          config.headers["Content-Type"] || "auto",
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
        console.log(" 새 액세스 토큰 자동 갱신됨");
        localStorage.setItem("accessToken", newToken);
      }
      // 204 No Content 응답 처리 (STT convert 등)
      if (response.status === 204) {
        console.log(" 204 No Content Response:", {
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
        console.log(" Response Success:", {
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
          console.log(" Upload Response Detail:", {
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
      // 401 시 토큰 자동 갱신 시도 (개선된 로직)
      if (status === 401 && originalConfig) {
        // 이미 재시도한 요청이면 더 이상 시도하지 않음
        if ((originalConfig as any)._retry) {
          console.error(" 토큰 갱신 후에도 401 - 로그아웃 처리");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          return Promise.reject(error);
        }
        // 재시도 플래그 설정
        (originalConfig as any)._retry = true;
        const refreshToken = localStorage.getItem("refreshToken");
        // refreshToken이 있으면 갱신 시도
        if (refreshToken) {
          // 이미 토큰 갱신 중이면 대기
          if (isRefreshing) {
            console.log(" 토큰 갱신 대기 중...");
            return new Promise((resolve) => {
              addRefreshSubscriber((token: string) => {
                if (originalConfig.headers) {
                  originalConfig.headers.Authorization = `Bearer ${token}`;
                }
                resolve(axiosInstance(originalConfig));
              });
            });
          }
          isRefreshing = true;
          try {
            console.log(" 토큰 만료 - 자동 갱신 시도 중...");
            const { data } = await axios.post<{
              accessToken: string;
              refreshToken: string;
            }>(`${urlSettings.apiBaseUrl}/auth/refresh`, { refreshToken });
            console.log(" 토큰 갱신 성공!");
            localStorage.setItem("accessToken", data.accessToken);
            localStorage.setItem("refreshToken", data.refreshToken);
            isRefreshing = false;
            // 대기 중인 요청들에게 새 토큰 전달
            onRefreshed(data.accessToken);
            // 원래 요청 재시도
            if (originalConfig.headers) {
              originalConfig.headers.Authorization = `Bearer ${data.accessToken}`;
            }
            return axiosInstance(originalConfig);
          } catch (refreshError) {
            console.error(" 토큰 갱신 실패 - 로그아웃 처리");
            isRefreshing = false;
            refreshSubscribers = [];
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            if (window.location.pathname !== "/login") {
              window.location.href = "/login";
            }
            return Promise.reject(refreshError);
          }
        } else {
          // refreshToken이 없으면 바로 로그아웃
          console.error(" refreshToken 없음 - 로그아웃 처리");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          return Promise.reject(error);
        }
      }
      // convert 요청 실패 시 특별히 더 자세한 로깅
      if (url?.includes("/stt/sessions/") && url?.includes("/convert")) {
        console.error("");
        console.error("".repeat(25));
        console.error("=== STT CONVERT 요청 실패 (Axios Interceptor) ===");
        console.error("".repeat(25));
        console.error(" Status Code:", status);
        console.error(" Status Text:", error.response?.statusText);
        console.error(" Request URL:", error.config?.url);
        console.error(" Request Method:", error.config?.method?.toUpperCase());
        console.error(
          " Request Headers:",
          JSON.stringify(error.config?.headers, null, 2)
        );
        console.error(" Request Data:", error.config?.data);
        console.error(
          " Response Data:",
          JSON.stringify(error.response?.data, null, 2)
        );
        console.error(" Error Message:", error.message);
        console.error(" Error Code:", error.code);
        console.error("".repeat(25));
      }
      // 프로필 조회 403/401 에러는 조용히 처리 (로그인하지 않은 상태)
      const isProfileEndpoint = url === "/users/me/profile";
      const isTemplatesEndpoint = url === "/templates";
      const isAuthError = status === 401 || status === 403;
      if (isProfileEndpoint && isAuthError) {
        console.log(" 인증 필요:", { status, url });
        return Promise.reject(error);
      }
      // 템플릿 조회 에러는 조용히 처리 (인증 필요하거나 권한 없음)
      if (isTemplatesEndpoint && isAuthError) {
        console.log(" 템플릿 접근 권한 필요:", { status, url });
        return Promise.reject(error);
      }
      // 다른 에러는 로깅
      console.error(" Response Error:", {
        status,
        url,
        data: error.response?.data,
      });
    // 403 에러 시 로깅 (권한 없음)
    if (status === 403 && !isProfileEndpoint) {
      console.error(" 403 Forbidden - 접근 권한 없음");
      console.error(" URL:", url);
      console.error(" 응답:", error.response?.data);
    }

    // 응답이 없는 경우 (네트워크 오류, CORS, 서버 다운 등)
    if (!error.response) {
      console.error("⛔ 응답 없음 (Network Error / CORS / Server Down)");
      console.error(" 요청 URL:", url);
      console.error(" 에러 메시지:", error.message);
      // 배포 환경 디버깅용: 필요 시 주석 해제하여 alert로 확인
      // alert(`API Error: ${error.message}\nURL: ${url}`);
    }

    return Promise.reject(error);
    }
  );
  export default axiosInstance;