package main

import (
	"context"
	_ "embed"
	"errors"
	"flag"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"runtime"
	"syscall"
	"time"
)

//go:embed web/index.html
var embeddedApp []byte

const version = "1.1.0"

func main() {
	host := flag.String("host", "127.0.0.1", "Host interface to bind the local web server")
	port := flag.Int("port", 8787, "Preferred port (automatically picks next open port if busy)")
	noOpen := flag.Bool("no-open", false, "Do not automatically open the browser on startup")
	showVersion := flag.Bool("version", false, "Print EskieHaven version and exit")
	flag.Parse()

	if *showVersion {
		fmt.Printf("EskieHaven v%s (%s/%s)\n", version, runtime.GOOS, runtime.GOARCH)
		return
	}

	listener, actualPort, err := listenWithFallback(*host, *port)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error starting local server: %v\n", err)
		os.Exit(1)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_, _ = w.Write([]byte(`{"status":"ok","app":"eskiehaven","version":"` + version + `"}`))
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" && r.URL.Path != "/index.html" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write(embeddedApp)
	})

	server := &http.Server{
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	url := fmt.Sprintf("http://%s:%d", *host, actualPort)
	fmt.Println("============================================================")
	fmt.Printf("  EskieHaven v%s — American Eskimo Adoption Finder\n", version)
	fmt.Println("  Zero Breeders · Shelters, Rescues & Screened Individuals")
	fmt.Println("============================================================")
	fmt.Printf("  Running locally at: %s\n", url)
	fmt.Println("  Press Ctrl+C to stop.")
	fmt.Println()

	errCh := make(chan error, 1)
	go func() {
		if err := server.Serve(listener); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	if !*noOpen {
		go func() {
			time.Sleep(200 * time.Millisecond)
			if err := openBrowser(url); err != nil {
				fmt.Printf("  Open %s in your browser to use EskieHaven.\n", url)
			}
		}()
	}

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)

	select {
	case err := <-errCh:
		fmt.Fprintf(os.Stderr, "Server error: %v\n", err)
		os.Exit(1)
	case <-sigCh:
		fmt.Println("\nShutting down EskieHaven...")
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		_ = server.Shutdown(ctx)
	}
}

func listenWithFallback(host string, startPort int) (net.Listener, int, error) {
	for p := startPort; p < startPort+50; p++ {
		ln, err := net.Listen("tcp", fmt.Sprintf("%s:%d", host, p))
		if err == nil {
			return ln, p, nil
		}
	}
	ln, err := net.Listen("tcp", fmt.Sprintf("%s:0", host))
	if err != nil {
		return nil, 0, err
	}
	addr := ln.Addr().(*net.TCPAddr)
	return ln, addr.Port, nil
}

func openBrowser(url string) error {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "darwin":
		cmd = exec.Command("open", url)
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	default:
		if _, err := exec.LookPath("xdg-open"); err == nil {
			cmd = exec.Command("xdg-open", url)
		} else if _, err := exec.LookPath("sensible-browser"); err == nil {
			cmd = exec.Command("sensible-browser", url)
		} else {
			return errors.New("no browser opener found")
		}
	}
	return cmd.Start()
}
