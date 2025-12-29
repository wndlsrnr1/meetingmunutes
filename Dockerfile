# 1단계: 프로덕션 번들을 생성하는 빌드 스테이지
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# 2단계: dist 결과물을 볼륨에 싱크하는 러너 스테이지
FROM alpine:3.20

WORKDIR /app

COPY --from=builder /app/dist /opt/dist

VOLUME ["/app/dist"]

CMD ["sh", "-c", "mkdir -p /app/dist; rm -rf /app/dist/* /app/dist/.[!.]* /app/dist/..?* 2>/dev/null || true; cp -a /opt/dist/. /app/dist/; exec tail -f /dev/null"]

