package main

import (
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/mail"
	"regexp"
	"strings"
	"time"
)

//go:embed *.html images css fonts js/app.js js/products.json
var files embed.FS

type Product struct {
	ID      int
	Price   int
	InStock bool
}
type Item struct {
	ID  int
	Qty int
}
type Order struct {
	Name, Email, Phone, Promo string
	Items                     []Item
}

var catalog = map[int]Product{}

func init() {
	data, err := files.ReadFile("js/products.json")
	if err != nil {
		panic(err)
	}
	var list []Product
	if err = json.Unmarshal(data, &list); err != nil {
		panic(err)
	}
	for _, p := range list {
		catalog[p.ID] = p
	}
}

// CalculateOrderTotal получает цены из каталога. Все суммы в целых рублях.
func CalculateOrderTotal(items []Item, promo string) (int, error) {
	if len(items) == 0 {
		return 0, errors.New("Корзина пуста")
	}
	seen := map[int]bool{}
	sum := 0
	for _, line := range items {
		p, ok := catalog[line.ID]
		if !ok || !p.InStock || seen[line.ID] || line.Qty < 1 || line.Qty > 99 {
			return 0, errors.New("Проверьте наличие и количество товаров")
		}
		seen[line.ID] = true
		sum += p.Price * line.Qty
	}
	percent, ok := map[string]int{"": 0, "STUDY10": 10, "SHOP5": 5}[strings.ToUpper(strings.TrimSpace(promo))]
	if !ok {
		return 0, errors.New("Промокод не найден")
	}
	return sum - sum*percent/100, nil
}

var namePattern = regexp.MustCompile("^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё '-]{1,49}$")
var phonePattern = regexp.MustCompile("^[+][7] [(][0-9]{3}[)] [0-9]{3}-[0-9]{2}-[0-9]{2}$")

// ValidateContact проверяет данные после ввода номера с маской +7.
func ValidateContact(name, email, phone string) error {
	if !namePattern.MatchString(strings.TrimSpace(name)) {
		return errors.New("Проверьте имя")
	}
	email = strings.TrimSpace(email)
	a, err := mail.ParseAddress(email)
	if err != nil || a.Address != email || !strings.Contains(strings.SplitN(email, "@", 2)[1], ".") {
		return errors.New("Проверьте электронную почту")
	}
	if !phonePattern.MatchString(phone) {
		return errors.New("Проверьте номер телефона")
	}
	return nil
}

func checkout(w http.ResponseWriter, r *http.Request) {
	var order Order
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384))
	dec.DisallowUnknownFields()
	if dec.Decode(&order) != nil || dec.Decode(new(any)) != io.EOF {
		http.Error(w, "Ошибка в данных заказа", 400)
		return
	}
	if err := ValidateContact(order.Name, order.Email, order.Phone); err != nil {
		http.Error(w, err.Error(), 422)
		return
	}
	total, err := CalculateOrderTotal(order.Items, order.Promo)
	if err != nil {
		http.Error(w, err.Error(), 422)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"total": total})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/checkout", checkout)

	static := http.FileServerFS(files)
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		name := strings.TrimPrefix(r.URL.Path, "/")
		if name == "" {
			name = "index.html"
		}
		if strings.HasSuffix(name, ".html") {
			data, err := files.ReadFile(name)
			if err != nil {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, strings.Replace(string(data), "<html ", "<html data-go ", 1))
			return
		}
		static.ServeHTTP(w, r)
	})
	server := http.Server{Addr: "127.0.0.1:8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	fmt.Println("Сетап  http://127.0.0.1:8080")
	log.Fatal(server.ListenAndServe())
}
