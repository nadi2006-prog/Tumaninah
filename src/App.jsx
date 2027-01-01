import { useEffect, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";

const LockMessages = registerPlugin("LockMessages");
import "./App.css";

const navItems = [
  { id: "home", label: "الرئيسية", icon: "home" },
  { id: "quran", label: "القرآن", icon: "book" },
  { id: "azkar", label: "الأذكار", icon: "spark" },
  { id: "tasbeeh", label: "المسبحة", icon: "beads" },
  { id: "lock", label: "شاشة القفل", icon: "lock" },
];

function Icon({ name, size = 22 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-7h6v7" /></>,
    book: <><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 6h8M8 10h7" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z" /></>,
    beads: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M12 3.5V1M17.8 5.5l1.5-1.5M20.5 12H23" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    moon: <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v3" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [splashLeaving, setSplashLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = setTimeout(() => setSplashLeaving(true), 5000);
    const hideTimer = setTimeout(() => setShowSplash(false), 5600);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    LockMessages.getStatus()
      .then(status => {
        setLockEnabled(!!status.enabled);
        if (status.mode) setLockMode(status.mode);
        if (status.intervalMinutes) setLockInterval(status.intervalMinutes);
      })
      .catch(() => {});
  }, []);

  const [active, setActive] = useState("home");
  const [count, setCount] = useState(0);
  const [lockMode, setLockMode] = useState("all");
  const [lockInterval, setLockInterval] = useState(30);
  const [lockEnabled, setLockEnabled] = useState(false);
  const [lockBusy, setLockBusy] = useState(false);
  const [lockMessage, setLockMessage] = useState("");

  async function startLockMessages() {
    if (!Capacitor.isNativePlatform()) {
      setLockMessage("هذه الميزة تعمل بعد تثبيت التطبيق على هاتف Android.");
      return;
    }

    setLockBusy(true);
    setLockMessage("");

    try {
      const permission = await LockMessages.requestNotificationPermission();

      if (!permission.granted) {
        setLockMessage("إذن الإشعارات غير مفعّل. اسمح للتطبيق بإرسال الإشعارات من إعدادات الهاتف.");
        return;
      }

      await LockMessages.schedule({
        intervalMinutes: lockInterval,
        mode: lockMode
      });

      setLockEnabled(true);
      setLockMessage("تم تشغيل رسائل الطمأنينة بنجاح.");
    } catch (error) {
      setLockMessage("تعذّر تشغيل الرسائل. تأكد من أذونات الإشعارات وحاول مجدداً.");
    } finally {
      setLockBusy(false);
    }
  }

  async function stopLockMessages() {
    setLockBusy(true);
    try {
      if (Capacitor.isNativePlatform()) {
        await LockMessages.cancel();
      }
      setLockEnabled(false);
      setLockMessage("تم إيقاف الرسائل المتجددة.");
    } catch (error) {
      setLockMessage("تعذّر إيقاف الرسائل حالياً.");
    } finally {
      setLockBusy(false);
    }
  }

  const pages = {
    quran: {
      title: "القرآن الكريم",
      desc: "اقرأ آيات الله بتدبر وطمأنينة.",
      items: ["سورة الفاتحة", "سورة البقرة", "سورة آل عمران", "سورة الكهف"],
    },
    azkar: {
      title: "الأذكار",
      desc: "اجعل لسانك عامراً بذكر الله.",
      items: ["أذكار الصباح", "أذكار المساء", "أذكار النوم", "أذكار بعد الصلاة"],
    },
  };

  return (
    <div className="app-shell" dir="rtl">
      {showSplash && (
        <div className={`splash-screen ${splashLeaving ? "is-leaving" : ""}`}>
          <div className="splash-glow" />
          <div className="splash-logo-wrap">
            <div className="splash-orbit" />
            <svg className="splash-logo" viewBox="0 0 120 120" role="img" aria-label="هلال طمأنينة">
              <defs>
                <linearGradient id="silverMoon" x1="25%" y1="10%" x2="80%" y2="90%">
                  <stop offset="0%" stopColor="#ffffff"/>
                  <stop offset="45%" stopColor="#dce8f7"/>
                  <stop offset="100%" stopColor="#829bb9"/>
                </linearGradient>
                <radialGradient id="moonAura">
                  <stop offset="0%" stopColor="#9bbde8" stopOpacity=".35"/>
                  <stop offset="100%" stopColor="#9bbde8" stopOpacity="0"/>
                </radialGradient>
                <filter id="moonGlow">
                  <feGaussianBlur stdDeviation="3" result="blur"/>
                  <feMerge>
                    <feMergeNode in="blur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <circle cx="60" cy="60" r="57" fill="url(#moonAura)"/>
              <path d="M77 17 C48 20 30 45 35 72 C40 99 68 111 91 96 C73 101 52 89 47 68 C41 45 55 25 77 17Z"
                fill="url(#silverMoon)" filter="url(#moonGlow)"/>
              <path d="M86 25 L89 32 L96 35 L89 38 L86 45 L83 38 L76 35 L83 32Z"
                fill="#e7f0fc"/>
              <circle cx="29" cy="43" r="2" fill="#dce8f7"/>
              <circle cx="92" cy="75" r="1.8" fill="#dce8f7"/>
            </svg>
          </div>
          <div className="splash-title">طَمَأْنِينَة</div>
          <div className="splash-subtitle">T A M A N I N A</div>
          <div className="splash-line" />
        </div>
      )}
      <header className="topbar">
        <div className="brand">
          <img src="/icon.png" alt="أيقونة طمأنينة" />
          <div>
            <h1>طمأنينة</h1>
            <span>TAMANINA</span>
          </div>
        </div>
        <button className="header-action" aria-label="بحث">
          <Icon name="search" size={21} />
        </button>
      </header>

      {active === "home" && (
        <main className="main-content">
          <section className="welcome">
            <div className="welcome-copy">
              <span className="eyebrow">مساحة لروحك</span>
              <h2>اقترب من الله،<br />تطمئن روحك.</h2>
              <p>لحظات من الذكر والسكينة<br />تجعل يومك أكثر نوراً.</p>
            </div>
            <div className="moon-art" aria-hidden="true">
              <span className="celestial-body sun-body" />
              <span className="celestial-body moon-body" />
              <span className="star star-one">✦</span>
              <span className="star star-two">✧</span>
              <span className="star star-three">·</span>
            </div>
            <div className="welcome-bottom">وَاذْكُر رَّبَّكَ إِذَا نَسِيتَ</div>
          </section>

          <section className="prayer-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">عبادتك اليومية</span>
                <h3>مواقيت الصلاة</h3>
              </div>
              <span className="location-label">مواقيت مدينتك</span>
            </div>
            <div className="prayer-card">
              <div className="prayer-icon photo-art prayer-photo" />
              <div className="prayer-info">
                <strong>حافظ على صلاتك</strong>
                <span>تابع أوقات الصلاة حسب موقعك</span>
              </div>
              <Icon name="arrow" size={19} />
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading">
              <div>
                <span className="section-kicker">نور يومك</span>
                <h3>رفيق عبادتك</h3>
              </div>
            </div>
            <div className="feature-grid">
              <button className="feature-card quran-card" onClick={() => setActive("quran")}>
                <div className="feature-art photo-art quran-photo" />
                <strong>القرآن الكريم</strong>
                <span>وردك اليومي من القرآن</span>
                <div className="feature-arrow"><Icon name="arrow" size={17} /></div>
              </button>
              <button className="feature-card azkar-card" onClick={() => setActive("azkar")}>
                <div className="feature-art photo-art mosque-photo" />
                <strong>الأذكار</strong>
                <span>حصّن يومك بذكر الله</span>
                <div className="feature-arrow"><Icon name="arrow" size={17} /></div>
              </button>
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading">
              <div>
                <span className="section-kicker">لحظة سكينة</span>
                <h3>مسبحة إلكترونية</h3>
              </div>
              <button className="text-link" onClick={() => setActive("tasbeeh")}>افتح المسبحة</button>
            </div>
            <button className="tasbeeh-preview" onClick={() => setActive("tasbeeh")}>
              <div className="tasbeeh-symbol photo-art tasbeeh-photo" />
              <div><strong>سبّح واذكر الله</strong><span>لحظات بسيطة من الذكر</span></div>
              <Icon name="arrow" size={19} />
            </button>
          </section>
        </main>
      )}

      {active === "quran" && (
        <main className="subpage">
          <span className="section-kicker">كلام الله</span>
          <h2>{pages.quran.title}</h2>
          <p>{pages.quran.desc}</p>
          <div className="list-panel">
            {pages.quran.items.map((item, i) => (
              <button className="list-row" key={item}>
                <span className="list-number">{String(i + 1).padStart(2, "0")}</span>
                <strong>{item}</strong>
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>
        </main>
      )}

      {active === "azkar" && (
        <main className="subpage">
          <span className="section-kicker">ذكر الله حياة القلوب</span>
          <h2>{pages.azkar.title}</h2>
          <p>{pages.azkar.desc}</p>
          <div className="list-panel">
            {pages.azkar.items.map((item, i) => (
              <button className="list-row" key={item}>
                <span className="list-number">{String(i + 1).padStart(2, "0")}</span>
                <strong>{item}</strong>
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>
        </main>
      )}

      {active === "tasbeeh" && (
        <main className="subpage tasbeeh-page">
          <span className="section-kicker">لحظات من الذكر</span>
          <h2>المسبحة الإلكترونية</h2>
          <p>سبّح الله واجعل قلبك عامراً بذكره.</p>
          <div className="counter-panel">
            <span>عدد التسبيحات</span>
            <strong>{count}</strong>
            <button className="count-button" onClick={() => setCount(count + 1)}>تسبيح</button>
            <button className="reset-button" onClick={() => setCount(0)}>إعادة التصفير</button>
          </div>
        </main>
      )}

      {active === "lock" && (
        <main className="subpage lock-page">
          <span className="section-kicker">ذكر يرافق يومك</span>
          <h2>رسائل شاشة القفل</h2>
          <p>اجعل شاشة هاتفك تذكّرك بالله بآية أو ذكر يتجدد تلقائياً.</p>

          <section className="lock-hero">
            <div className="lock-hero-icon">
              <Icon name="lock" size={32} />
            </div>
            <strong>لحظة طمأنينة</strong>
            <span>رسالة إيمانية تظهر ضمن إشعارات هاتفك</span>
            <div className={lockEnabled ? "lock-status enabled" : "lock-status"}>
              {lockEnabled ? "الرسائل مفعّلة" : "الرسائل متوقفة"}
            </div>
          </section>

          <section className="lock-settings">
            <h3>محتوى الرسائل</h3>
            <div className="lock-options">
              <button className={lockMode === "all" ? "lock-option selected" : "lock-option"} onClick={() => setLockMode("all")}>القرآن والأذكار</button>
              <button className={lockMode === "quran" ? "lock-option selected" : "lock-option"} onClick={() => setLockMode("quran")}>آيات قرآنية</button>
              <button className={lockMode === "azkar" ? "lock-option selected" : "lock-option"} onClick={() => setLockMode("azkar")}>الأذكار</button>
            </div>

            <h3>فترة تجدد الرسالة</h3>
            <div className="lock-options interval-options">
              {[15, 30, 60].map(value => (
                <button key={value} className={lockInterval === value ? "lock-option selected" : "lock-option"} onClick={() => setLockInterval(value)}>
                  {value} دقيقة
                </button>
              ))}
            </div>

            <button className="lock-main-button" disabled={lockBusy} onClick={lockEnabled ? stopLockMessages : startLockMessages}>
              {lockBusy ? "يرجى الانتظار..." : lockEnabled ? "إيقاف الرسائل" : "تفعيل رسائل الطمأنينة"}
            </button>

            {lockMessage && <p className="lock-feedback">{lockMessage}</p>}
          </section>

          <p className="lock-note">
            تنبيه: قد يؤخر Android ظهور بعض الرسائل عند تفعيل توفير البطارية. ويعتمد ظهورها على شاشة القفل على إعدادات الإشعارات والخصوصية في هاتفك.
          </p>
        </main>
      )}

      <nav className="bottom-nav">
        {navItems.map(item => (
          <button key={item.id}
            className={active === item.id ? "nav-item active" : "nav-item"}
            onClick={() => setActive(item.id)}>
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
