import { useEffect, useRef, useState } from "react";
import { X, Send, Star } from "lucide-react";
import { MASTERS, ADDRESSES, PRICE_ITEMS } from "./salonData";

type Message = {
  id: string;
  from: "bot" | "user";
  text: string;
};

type QuickReply = {
  label: string;
  action: () => void;
};

type Pose = "idle" | "wave" | "think";

const POSES: Record<Pose, string> = {
  idle: "/avatar/avatar1.png",
  wave: "/avatar/avatar2.png",
  think: "/avatar/avatar1.png",
};

const WHATSAPP_NUMBER = "79057872227";
const TYPING_DELAY = 650;
const IDLE_WAVE_INTERVAL = 5000;
const IDLE_WAVE_DURATION = 1100;

export const OPEN_BOOKING_EVENT = "ngb-open-booking";

export function openBookingAssistant() {
  window.dispatchEvent(new Event(OPEN_BOOKING_EVENT));
}

const SERVICES = PRICE_ITEMS.map((item) => item.title);

const NAME_VALID = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s-]{1,49}$/;
const PHONE_ALLOWED_CHARS = /^[0-9+()\-\s]+$/;
const TIME_VALID = /^([01]\d|2[0-3]):([0-5]\d)$/;
const BOOKING_OPEN_TIME = "10:00";
const BOOKING_CLOSE_TIME = "21:30";

type BookingStep =
  | "name"
  | "phone"
  | "address"
  | "master"
  | "date"
  | "time"
  | "comment"
  | "confirm"
  | null;

type BookingData = {
  service: string;
  name: string;
  phone: string;
  address: string;
  master: string;
  date: string;
  time: string;
  comment: string;
};

let messageIdCounter = 0;
function nextId() {
  messageIdCounter += 1;
  return `m-${messageIdCounter}`;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

function parseBookingDate(raw: string): Date | null {
  const text = raw.trim().toLowerCase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (text === "сегодня") return today;
  if (text === "завтра") {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d;
  }

  let m = text.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?$/);
  if (m) {
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10);
    const year = m[3] ? parseInt(m[3], 10) : today.getFullYear();
    const d = new Date(year, month - 1, day);
    if (d.getDate() !== day || d.getMonth() !== month - 1) return null;
    return d;
  }

  m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const year = parseInt(m[1], 10);
    const month = parseInt(m[2], 10);
    const day = parseInt(m[3], 10);
    const d = new Date(year, month - 1, day);
    if (d.getDate() !== day || d.getMonth() !== month - 1) return null;
    return d;
  }

  return null;
}

function formatBookingDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function AvatarFigure({ pose, className }: { pose: Pose; className?: string }) {
  return (
    <img
      src={POSES[pose]}
      alt="Виртуальный помощник"
      className={`pointer-events-none select-none drop-shadow-[0_18px_30px_rgba(47,62,78,0.35)] transition-opacity duration-200 ${className ?? ""}`}
    />
  );
}

function AvatarFace({ pose, size = 36 }: { pose: Pose; size?: number }) {
  return (
    <div
      className="overflow-hidden rounded-full shrink-0"
      style={{ width: size, height: size, backgroundColor: "#E8DDD3" }}
    >
      <img
        src={POSES[pose]}
        alt=""
        className="w-full h-full object-cover transition-opacity duration-200"
      />
    </div>
  );
}

export function AIAvatarAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [feedbackMode, setFeedbackMode] = useState(false);
  const [bookingStep, setBookingStep] = useState<BookingStep>(null);
  const [bookingData, setBookingData] = useState<Partial<BookingData>>({});
  const [isTyping, setIsTyping] = useState(false);
  const [pose, setPose] = useState<Pose>("wave");
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // idle "alive" loop: rest, then a little wave, on repeat — paused while the bot is "thinking"
  useEffect(() => {
    if (isTyping) return;
    setPose("idle");
    const interval = setInterval(() => {
      setPose("wave");
      setTimeout(() => setPose("idle"), IDLE_WAVE_DURATION);
    }, IDLE_WAVE_INTERVAL);
    return () => clearInterval(interval);
  }, [isTyping]);

  const addUserMessage = (text: string) => {
    setMessages((prev) => [...prev, { id: nextId(), from: "user", text }]);
  };

  // shows the "thinking" pose + typing dots for a beat before the reply lands, so the avatar feels present, not instant
  const respond = (text: string, replies: QuickReply[], delay = TYPING_DELAY) => {
    setIsTyping(true);
    setPose("think");
    setQuickReplies([]);
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: nextId(), from: "bot", text }]);
      setQuickReplies(replies);
      setIsTyping(false);
    }, delay);
  };

  const showMainMenu = (text = "Чем ещё могу помочь?") => {
    setFeedbackMode(false);
    respond(text, [
      { label: "Рассказать о салоне", action: handleAbout },
      { label: "Помочь с записью", action: startBooking },
      { label: "Оставить отзыв", action: handleFeedbackStart },
      { label: "Контакты и адрес", action: handleContacts },
    ]);
  };

  const handleAbout = () => {
    addUserMessage("Расскажи о салоне");
    setIsTyping(true);
    setPose("think");
    setQuickReplies([]);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          from: "bot",
          text: "✨ Next Generation Beauty - концептуальная точка Москвы для тинейджеров и центиалов.\n\nМы создали пространство, где каждый гость может выразить свою индивидуальность и быть услышанным.",
        },
      ]);
    }, 400);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          from: "bot",
          text: "💇 В нашем меню:\n\n✂️ Стрижки - прически от стилистов NGB отлично выглядят и не требуют сложного ухода\n\n🎨 Окрашивания - шатуш, балаяж, эйртач, мелирование. Мы работаем во всех направлениях\n\n💆 Уходы - премиальная косметика и уход за волосами\n\n💅 Нейл-сервис - следим за трендами и делаем дизайн любой сложности\n\n💄 Мейкап - образы под любое мероприятие",
        },
      ]);
    }, 1000);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          from: "bot",
          text: "⭐ Звездное окружение - NGB выбирают знаменитости!\nК нам приходят Ксения Бородина, Полина Гагарина, Эвелина Бледанс",
        },
      ]);
    }, 1600);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          from: "bot",
          text: "🌟 И это еще не все!\n\n📸 Фотосессии - крутые съемки с яркими образами, где можно почувствовать себя звездой\n\n💅🏻 Выездной бьюти-бар - идеально для фотосессий, свадеб и дней рождений\n\n🎂 Праздники в салоне - берем организацию торжеств на себя!",
        },
      ]);
      setIsTyping(false);
      setQuickReplies([
        {
          label: "Посмотреть услуги и цены",
          action: () => {
            scrollToSection("services");
            showMainMenu();
          },
        },
        {
          label: "Посмотреть мастеров",
          action: () => {
            scrollToSection("masters");
            showMainMenu();
          },
        },
        { label: "Назад в меню", action: () => showMainMenu() },
      ]);
    }, 2200);
  };

  const cancelBooking = () => {
    addUserMessage("Отмена записи");
    setBookingStep(null);
    setBookingData({});
    showMainMenu();
  };

  const startBooking = () => {
    addUserMessage("Хочу записаться");
    setBookingData({});
    setBookingStep(null);
    respond("Отлично! Какая услуга вас интересует?", [
      ...SERVICES.map((s) => ({ label: s, action: () => chooseService(s) })),
      { label: "Назад в меню", action: () => showMainMenu() },
    ]);
  };

  const chooseService = (service: string) => {
    addUserMessage(service);
    setBookingData({ service });
    setBookingStep("name");
    respond("Как вас зовут? Напишите имя (и фамилию).", [
      { label: "Отмена", action: cancelBooking },
    ]);
  };

  const chooseAddress = (address: string) => {
    addUserMessage(address);
    setBookingData((d) => ({ ...d, address }));
    setBookingStep("master");
    respond("Кого из мастеров вы предпочитаете?", [
      ...MASTERS.map((m) => ({ label: m.name, action: () => chooseMaster(m.name) })),
      { label: "Отмена", action: cancelBooking },
    ]);
  };

  const chooseMaster = (master: string) => {
    addUserMessage(master);
    setBookingData((d) => ({ ...d, master }));
    setBookingStep("date");
    respond(
      "На какую дату записать? Укажите дату в формате ДД.ММ.ГГГГ (например, 15.07.2026) или напишите «сегодня»/«завтра».",
      [{ label: "Отмена", action: cancelBooking }],
    );
  };

  const chooseComment = (comment: string) => {
    if (comment) addUserMessage(comment);
    setBookingData((d) => ({ ...d, comment }));
    setBookingStep("confirm");
  };

  const confirmBooking = (data: BookingData) => {
    addUserMessage("Подтвердить запись");
    setBookingStep(null);
    setBookingData({});
    respond(
      `🎉 Готово! Записала вас на «${data.service}» к мастеру ${data.master}, ${data.date} в ${data.time}. Адрес: ${data.address}. Ждём вас, ${data.name}!`,
      [
        { label: "Рассказать о салоне", action: handleAbout },
        { label: "Контакты и адрес", action: handleContacts },
        { label: "Назад в меню", action: () => showMainMenu() },
      ],
    );
  };

  const handleBookingInput = (text: string) => {
    const trimmed = text.trim();

    if (bookingStep === "name") {
      if (!NAME_VALID.test(trimmed)) {
        addUserMessage(text);
        respond(
          "Хм, имя должно содержать только буквы (можно с пробелом или дефисом), не короче двух символов. Попробуйте ещё раз, например: Анна Иванова",
          [{ label: "Отмена", action: cancelBooking }],
        );
        return;
      }
      addUserMessage(trimmed);
      setBookingData((d) => ({ ...d, name: trimmed }));
      setBookingStep("phone");
      respond("Спасибо! Теперь укажите номер телефона, например: +7 999 123-45-67", [
        { label: "Отмена", action: cancelBooking },
      ]);
      return;
    }

    if (bookingStep === "phone") {
      const digits = trimmed.replace(/\D/g, "");
      if (!PHONE_ALLOWED_CHARS.test(trimmed) || digits.length < 10) {
        addUserMessage(text);
        respond("Похоже, номер указан некорректно. Введите номер в формате +7 999 123-45-67", [
          { label: "Отмена", action: cancelBooking },
        ]);
        return;
      }
      addUserMessage(trimmed);
      setBookingData((d) => ({ ...d, phone: trimmed }));
      setBookingStep("address");
      respond("В каком салоне вам удобно?", [
        ...ADDRESSES.map((a) => ({ label: a, action: () => chooseAddress(a) })),
        { label: "Отмена", action: cancelBooking },
      ]);
      return;
    }

    if (bookingStep === "address") {
      const match = ADDRESSES.find((a) => a.toLowerCase().includes(trimmed.toLowerCase()));
      addUserMessage(text);
      if (!match) {
        respond("Пожалуйста, выберите один из адресов на кнопках ниже.", [
          ...ADDRESSES.map((a) => ({ label: a, action: () => chooseAddress(a) })),
          { label: "Отмена", action: cancelBooking },
        ]);
        return;
      }
      setBookingData((d) => ({ ...d, address: match }));
      setBookingStep("master");
      respond("Кого из мастеров вы предпочитаете?", [
        ...MASTERS.map((m) => ({ label: m.name, action: () => chooseMaster(m.name) })),
        { label: "Отмена", action: cancelBooking },
      ]);
      return;
    }

    if (bookingStep === "master") {
      const match = MASTERS.find((m) => m.name.toLowerCase().includes(trimmed.toLowerCase()));
      addUserMessage(text);
      if (!match) {
        respond("Пожалуйста, выберите мастера из списка ниже.", [
          ...MASTERS.map((m) => ({ label: m.name, action: () => chooseMaster(m.name) })),
          { label: "Отмена", action: cancelBooking },
        ]);
        return;
      }
      setBookingData((d) => ({ ...d, master: match.name }));
      setBookingStep("date");
      respond(
        "На какую дату записать? Укажите дату в формате ДД.ММ.ГГГГ (например, 15.07.2026) или напишите «сегодня»/«завтра».",
        [{ label: "Отмена", action: cancelBooking }],
      );
      return;
    }

    if (bookingStep === "date") {
      const parsed = parseBookingDate(trimmed);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      addUserMessage(text);
      if (!parsed || parsed < today) {
        respond(
          "Не получилось распознать дату. Введите дату в формате ДД.ММ.ГГГГ (например, 15.07.2026) или напишите «завтра».",
          [{ label: "Отмена", action: cancelBooking }],
        );
        return;
      }
      setBookingData((d) => ({ ...d, date: formatBookingDate(parsed) }));
      setBookingStep("time");
      respond(
        "Во сколько вам удобно? Мы работаем с 10:00 до 22:00. Укажите время в формате ЧЧ:ММ.",
        [{ label: "Отмена", action: cancelBooking }],
      );
      return;
    }

    if (bookingStep === "time") {
      addUserMessage(text);
      if (
        !TIME_VALID.test(trimmed) ||
        trimmed < BOOKING_OPEN_TIME ||
        trimmed > BOOKING_CLOSE_TIME
      ) {
        respond("Укажите время в формате ЧЧ:ММ в пределах с 10:00 до 21:30, например: 14:30", [
          { label: "Отмена", action: cancelBooking },
        ]);
        return;
      }
      setBookingData((d) => ({ ...d, time: trimmed }));
      setBookingStep("comment");
      respond(
        "Хотите что-то добавить (пожелания мастеру)? Напишите комментарий или нажмите «Без комментария».",
        [
          { label: "Без комментария", action: () => chooseComment("") },
          { label: "Отмена", action: cancelBooking },
        ],
      );
      return;
    }

    if (bookingStep === "comment") {
      chooseComment(trimmed);
      return;
    }

    if (bookingStep === "confirm") {
      addUserMessage(text);
      respond("Пожалуйста, используйте кнопки ниже, чтобы подтвердить запись или начать заново.", [
        { label: "Подтвердить запись", action: () => confirmBooking(bookingData as BookingData) },
        { label: "Начать заново", action: () => startBooking() },
      ]);
    }
  };

  const handleContacts = () => {
    addUserMessage("Контакты и адрес");
    respond(
      "Мы находимся по адресу: Театральный проезд 5/1, Москва. Телефон: +7 (905) 787-22-27. Работаем ежедневно с 10:00 до 22:00.",
      [
        {
          label: "Открыть карту",
          action: () => {
            scrollToSection("contacts");
            showMainMenu();
          },
        },
        { label: "Назад в меню", action: () => showMainMenu() },
      ],
    );
  };

  const handleFeedbackStart = () => {
    addUserMessage("Хочу оставить отзыв");
    setFeedbackMode(true);
    respond(
      "Буду рада обратной связи! Напишите ваш отзыв в поле ниже, и я отправлю его администратору в WhatsApp.",
      [{ label: "Отмена", action: () => showMainMenu() }],
    );
  };

  const submitFeedback = (text: string) => {
    addUserMessage(text);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Отзыв с сайта: ${text}`)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setFeedbackMode(false);
    respond(
      "Спасибо за отзыв! Я открыла WhatsApp с готовым сообщением — просто отправьте его администратору.",
      [
        { label: "Рассказать о салоне", action: handleAbout },
        { label: "Помочь с записью", action: startBooking },
        { label: "Контакты и адрес", action: handleContacts },
      ],
    );
  };

  const handleFreeText = (text: string) => {
    if (feedbackMode) {
      submitFeedback(text);
      return;
    }
    if (bookingStep) {
      handleBookingInput(text);
      return;
    }
    const lower = text.toLowerCase();
    if (lower.includes("запис")) {
      startBooking();
    } else if (
      lower.includes("адрес") ||
      lower.includes("телефон") ||
      lower.includes("контакт") ||
      lower.includes("час")
    ) {
      handleContacts();
    } else if (lower.includes("отзыв")) {
      handleFeedbackStart();
    } else if (lower.includes("салон") || lower.includes("услуг") || lower.includes("цен")) {
      handleAbout();
    } else {
      addUserMessage(text);
      showMainMenu(
        "Я могу рассказать о салоне, помочь с записью или передать ваш отзыв администратору. Выберите вариант ниже:",
      );
    }
  };

  // reads bookingData only once the "comment" step's state update has actually committed,
  // so the summary can't show stale/missing fields (e.g. time getting dropped)
  useEffect(() => {
    if (bookingStep !== "confirm") return;
    const data = bookingData as BookingData;
    respond(
      `Проверьте, всё верно?\n\nУслуга: ${data.service}\nИмя: ${data.name}\nТелефон: ${data.phone}\nАдрес: ${data.address}\nМастер: ${data.master}\nДата: ${data.date}\nВремя: ${data.time}${data.comment ? `\nКомментарий: ${data.comment}` : ""}`,
      [
        { label: "Подтвердить запись", action: () => confirmBooking(data) },
        { label: "Начать заново", action: () => startBooking() },
      ],
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingStep]);

  // lets header/hero/services CTAs open the chat and jump straight into the booking flow
  useEffect(() => {
    const handler = () => {
      setIsOpen(true);
      startBooking();
    };
    window.addEventListener(OPEN_BOOKING_EVENT, handler);
    return () => window.removeEventListener(OPEN_BOOKING_EVENT, handler);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, quickReplies, isTyping]);

  const openPanel = () => {
    setIsOpen(true);
    if (messages.length === 0) {
      respond("Здравствуйте! 👋 Я — Мастер, виртуальный помощник NGB.STUDIO. Чем могу помочь?", [
        { label: "Рассказать о салоне", action: handleAbout },
        { label: "Помочь с записью", action: startBooking },
        { label: "Оставить отзыв", action: handleFeedbackStart },
        { label: "Контакты и адрес", action: handleContacts },
      ]);
    }
  };

  const onSubmitInput = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    handleFreeText(text);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-2">
      {isOpen && (
        <div className="flex h-[480px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[0_30px_80px_-20px_rgba(47,62,78,0.45)] border border-border/70">
          <div
            className="flex items-center justify-between gap-3 px-4 py-3"
            style={{ backgroundColor: "#2F3E4E" }}
          >
            <div className="flex items-center gap-3">
              <AvatarFace pose={pose} size={36} />
              <div className="text-white">
                <div className="text-sm font-medium">Мастер · NGB.STUDIO</div>
                <div className="text-[11px] text-white/60">{isTyping ? "печатает…" : "онлайн"}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Закрыть"
              className="grid h-8 w-8 place-items-center rounded-full text-white/80 hover:bg-white/10 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#FAFBFC]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.from === "bot" && <AvatarFace pose="idle" size={24} />}
                <div
                  className={`max-w-[230px] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === "bot" ? "ml-2" : ""} ${
                    m.from === "user"
                      ? "text-white"
                      : "bg-white border border-border/70 text-[#1a1a1a]"
                  }`}
                  style={m.from === "user" ? { backgroundColor: "#8CC6E8" } : undefined}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <AvatarFace pose="think" size={24} />
                <div className="ml-2 flex items-center gap-1 rounded-2xl border border-border/70 bg-white px-4 py-3">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#8CC6E8] animate-assistant-typing-dot"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#8CC6E8] animate-assistant-typing-dot"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#8CC6E8] animate-assistant-typing-dot"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}
            {!isTyping && quickReplies.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1 animate-assistant-pop-in">
                {quickReplies.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={q.action}
                    className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[#BFDFF2]"
                    style={{ borderColor: "#8CC6E8", color: "#2F3E4E" }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={onSubmitInput}
            className="flex items-center gap-2 border-t border-border/60 px-3 py-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={feedbackMode ? "Напишите ваш отзыв…" : "Напишите вопрос…"}
              className="flex-1 rounded-full border border-border bg-white px-4 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-[#8CC6E8]"
            />
            <button
              type="submit"
              aria-label="Отправить"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition-colors"
              style={{ backgroundColor: "#8CC6E8" }}
            >
              {feedbackMode ? <Star className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={openPanel}
          aria-label="Открыть помощника"
          className="group relative flex flex-col items-end"
        >
          <div className="mb-1 mr-2 rounded-2xl bg-white px-4 py-2 text-xs font-medium text-[#2F3E4E] shadow-[0_10px_30px_-10px_rgba(47,62,78,0.4)] opacity-0 group-hover:opacity-100 transition-opacity">
            Нужна помощь? 💬
          </div>
          <div className="animate-assistant-bob">
            <AvatarFigure pose={pose} className="h-[150px] w-auto" />
          </div>
        </button>
      )}
    </div>
  );
}
