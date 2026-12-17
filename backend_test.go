package main

import "testing"

func TestTotals(t *testing.T) {
	for _, c := range []struct {
		items []Item
		code  string
		want  int
	}{
		{[]Item{{1, 2}, {5, 1}}, "", 6970}, {[]Item{{1, 1}}, " study10 ", 2691}, {[]Item{{1, 1}}, "SHOP5", 2841},
		{[]Item{{18, 1}, {17, 1}}, "STUDY10", 7722}, {[]Item{{24, 1}}, "", 0},
		{nil, "", 0}, {[]Item{{1, 1}}, "oops", 0}, {[]Item{{9, 1}}, "", 0}, {[]Item{{1, 0}}, "", 0}, {[]Item{{1, 100}}, "", 0}, {[]Item{{1, 1}, {1, 1}}, "", 0},
	} {
		got, e := CalculateOrderTotal(c.items, c.code)
		if got != c.want || (e != nil) != (c.want == 0) {
			t.Errorf("%v: %v, %v", c, got, e)
		}
	}
}
func TestContacts(t *testing.T) {
	phone := "+7 (999) 123-45-67"
	if ValidateContact("Егор", "test@example.org", phone) != nil {
		t.Fatal("valid")
	}
	if ValidateContact("Я", "test@example.org", phone) == nil || ValidateContact("Егор", "test", phone) == nil || ValidateContact("Егор", "test@example.org", "1") == nil {
		t.Fatal("invalid")
	}
}
