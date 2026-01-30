FROM alpine:3.22 AS build

RUN apk update && apk upgrade && \
	apk add tzdata go && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

WORKDIR /src

COPY main.go /src/main.go
RUN CGO_ENABLED=0 go build -o /app ./main.go

FROM scratch
COPY --from=build /app /app
COPY /html /html/
ENTRYPOINT ["/app"]
