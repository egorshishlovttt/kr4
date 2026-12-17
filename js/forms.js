export const FIELD_RULES = {
  name: (value) => {
    const text = value.trim();
    if (!text) return "Введите имя";
    if (text.length < 2) return "Имя должно содержать минимум 2 символа";
    if (text.length > 50) return "Имя не должно быть длиннее 50 символов";
    if (!/^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s'-]*$/.test(text)) {
      return "Имя может содержать только буквы, пробел и дефис";
    }
    return "";
  },

  email: (value) => {
    const text = value.trim();
    if (!text) return "Введите e-mail";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text))
      return "Введите e-mail в формате example@mail.ru";
    return "";
  },

  phone: (value) => {
    if (!value.trim()) return "Введите телефон";
    if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value))
      return "Формат телефона: +7 (900) 000-00-00";
    return "";
  },

  topic: (value) => (value ? "" : "Выберите тему заявки"),

  date: (value) => {
    if (!value) return "";
    const chosen = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return chosen < today ? "Дата связи не может быть в прошлом" : "";
  },

  comment: (value) =>
    value.length > 500 ? "Комментарий не должен быть длиннее 500 символов" : "",

  message: (value) => {
    const text = value.trim();
    if (!text) return "Введите сообщение";
    if (text.length < 10)
      return "Сообщение должно содержать минимум 10 символов";
    if (text.length > 1000)
      return "Сообщение не должно быть длиннее 1000 символов";
    return "";
  },

  agreement: (checked) =>
    checked ? "" : "Необходимо согласие на обработку данных",
};

// Маска телефона: любые введённые цифры превращаем в +7 (900) 000-00-00.
export function formatPhone(raw) {
  let digits = raw.replace(/\D/g, "");

  if (raw.trim().startsWith("+") || digits.length > 10) {
    digits = digits.slice(1); // убираем код страны 7 или 8
  }

  digits = digits.slice(0, 10);

  if (!digits) {
    return "";
  }

  const parts = [
    "+7 (",
    digits.slice(0, 3),
    digits.length > 3 ? ") " : "",
    digits.slice(3, 6),
    digits.length > 6 ? "-" : "",
    digits.slice(6, 8),
    digits.length > 8 ? "-" : "",
    digits.slice(8, 10),
  ];

  return parts.join("");
}
