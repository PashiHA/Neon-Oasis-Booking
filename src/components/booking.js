import React, { useEffect, useMemo, useState } from "react";
import "./booking.css";

export default function Booking() {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const capacity = useMemo(
    () => ({
      VR: 4,
      PS5: 2,
      Billiard: 2,
      Autosim: 2,
      PC: 10, // ✅ ПК
    }),
    []
  );

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",        // ✅ email добавили
    service: "",
    date: todayStr,
    time: "",
    quantity: 1,
  });

  const [success, setSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [bookingsList, setBookingsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState({date:"", ready:false, error:false});
  const available = availability.ready && availability.date === formData.date;

  // Public API returns slot counts only, never client contacts or edit tokens.
  useEffect(() => {
    const controller = new AbortController();
    const date = formData.date;
    setAvailability({date, ready:false, error:false});
    let pending = false;
    async function refresh() {
      if (pending || controller.signal.aborted || !date) return;
      pending = true;
      try {
        const response = await fetch(`/api/bookings/availability?date=${encodeURIComponent(date)}`, {signal:controller.signal, cache:'no-store'});
        if (!response.ok) throw new Error('Unavailable');
        const data = await response.json();
        if (!Array.isArray(data.slots)) throw new Error('Invalid response');
        if (!controller.signal.aborted) { setBookingsList(data.slots); setAvailability({date, ready:true, error:false}); }
      } catch { if (!controller.signal.aborted) setAvailability({date, ready:false, error:true}); }
      finally { pending = false; }
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { controller.abort(); clearInterval(timer); };
  }, [formData.date]);

  const timeslots = useMemo(() => {
    const slots = [];
    let hour = 12;
    let minute = 0;
    while (hour < 24) {
      slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
      minute += 30;
      if (minute === 60) { minute = 0; hour += 1; }
    }
    return slots;
  }, []);

  const countForSlot = (service, date, time) =>
    bookingsList
      .filter((b) => b.service === service && b.date === date && b.time === time)
      .reduce((sum, b) => sum + (Number(b.quantity) || 1), 0);

  const getCurrentSlot = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = now.getMinutes() < 30 ? "00" : "30";
    return `${hh}:${mm}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSuccess(false);
    setSuccessMsg("");

    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: name === "quantity" ? Number(value) : value,
      };

      if (name === "service") {
        next.time = "";
        next.quantity = 1;
      }
      if (name === "date") {
        next.time = "";
      }
      return next;
    });
  };

  const sendBooking = async (e) => {
    e.preventDefault();

    if (!formData.service || !formData.date || !formData.time) {
      alert("Выберите развлечение, дату и время.");
      return;
    }

    if (!available) { alert("Занятость пока недоступна. Попробуйте ещё раз."); return; }
    // Клиентская проверка для удобства (финальная будет на сервере)
    const max = capacity[formData.service] || 1;
    const used = countForSlot(formData.service, formData.date, formData.time);
    if (used + formData.quantity > max) {
      alert(`На выбранный таймслот осталось только ${Math.max(0, max - used)} мест`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          quantity: Number(formData.quantity) || 1,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data?.error || "Ошибка отправки бронирования");
        return;
      }

      setSuccess(true);
      setSuccessMsg(
        data?.emailSent
          ? "Бронирование отправлено! Ссылка для изменения отправлена на e-mail."
          : "Бронирование отправлено! (E-mail не указан — ссылка показана на экране.)"
      );

      // можно показать ссылку прямо на странице (если хочешь)
      if (data?.editUrl) {
        console.log("Edit URL:", data.editUrl);
      }
       console.log("SENDING:", {
    name: formData.name,
    phone: formData.phone,
    email: formData.email,
    service: formData.service,
    date: formData.date,
    time: formData.time,
    quantity: formData.quantity,
     });
      setFormData({
        name: "",
        phone: "",
        email: "",
        service: "",
        date: todayStr,
        time: "",
        quantity: 1,
      });
    } catch (err) {
      console.error(err);
      alert("Ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = () => {
    if (!formData.service) return null;

    const todayLocal = new Date().toISOString().split("T")[0];
    const currentSlot = getCurrentSlot();

    return (
      <div className="calendar-grid">
        {timeslots
          .filter((ts) => formData.date !== todayLocal || ts >= currentSlot)
          .map((ts) => {
            const max = capacity[formData.service] || 1;
            const used = countForSlot(formData.service, formData.date, ts);
            const free = max - used;
            const isFull = free <= 0;

            return (
              <button
                type="button"
                key={ts}
                className={`calendar-cell ${isFull ? "full" : "free"} ${formData.time === ts ? "selected" : ""}`}
                disabled={isFull}
                onClick={() => setFormData((f) => ({ ...f, time: ts }))}
              >
                <div className="time-label">{ts}</div>
                <div className="free-count">{isFull ? "—" : `${free} свободно`}</div>
              </button>
            );
          })}
      </div>
    );
  };

  return (
    <div className="booking-form-container">
      <div className="booking-intro"><div className="eyebrow">NEON OASIS / BOOKING</div><h1>Твоя следующая <span>игра.</span></h1><p>Выбери развлечение, дату и свободное время. Заполни контакты, чтобы забронировать место.</p></div>
      <form onSubmit={sendBooking} className="booking-form">
        <h2>Оформление бронирования</h2>
        <p className="booking-step-note">Контакты и параметры сеанса</p>

        <label>
          Имя:
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </label>

        <label>
          Телефон:
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
        </label>

        <label>
          E-mail (для ссылки на изменение):
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@example.com"
          />
        </label>

        <label>
          Развлечение:
          <select name="service" value={formData.service} onChange={handleChange} required>
            <option value="">Выбери</option>
            <option value="VR">VR</option>
            <option value="PS5">PlayStation 5</option>
            <option value="Billiard">Бильярд</option>
            <option value="Autosim">Автосимулятор</option>
            <option value="PC">Компьютеры (10 ПК)</option>
          </select>
        </label>

        <label>
          Кол-во мест:
          <select
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
            disabled={!formData.service}
          >
            {Array.from({ length: capacity[formData.service] || 1 }, (_, i) => i + 1).map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </label>

        <label>
          Дата брони:
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
        </label>

        {formData.service && <div className="booking-calendar-heading"><strong>Доступное время</strong><span>Выбери один таймслот</span></div>}
        {formData.service && !available && <p role="status">{availability.error ? "Не удалось загрузить занятость. Повторяем запрос…" : "Загружаем свободные места…"}</p>}
        {available && renderCalendar()}

        <button type="submit" disabled={!available || !formData.time || loading}>
          {loading ? "Отправка..." : "Подтвердить бронирование"}
        </button>

        {success && <div className="success">{successMsg || "Бронирование отправлено!"}</div>}
      </form>

      <p className="notice">
        Если Вы не приходите в течение 15 минут, бронь автоматически отменяется.
      </p>
    </div>
  );
}
