package main

import (
	"log"
	"net/http"
)

func main() {
	fs := http.FileServer(http.Dir("/html/"))
	http.Handle("/", fs)
	port := "0.0.0.0:8081";
	log.Print("\033[0;32m" + "Listening on " + port+"\033[0m")
	err := http.ListenAndServe(port, nil)
	if err != nil {
		log.Fatal(err)
	}
}