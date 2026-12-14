// ===== 1. Полотно і елементи сторінки =====
const polotno = document.getElementById("polotno");
const ctx = polotno.getContext("2d");      // "пензлик", яким малюємо на canvas
const SHYRYNA = polotno.width;
const VYSOTA = polotno.height;

const ekran = document.getElementById("ekran");

// ===== 2. Об'єкти гри =====

// Стан гри
const gra = {
    rakhunok: 0,
    zhyttya: 3,
    riven: 1,
    shvydkist: 2,        // швидкість падіння предметів
    ide: false,          // чи йде гра зараз
    pauza: false,
    lichylnyk: 0,        // лічильник кадрів, щоб знати, коли кидати новий предмет
    spalakh: 0           // скільки кадрів ще показувати червоний спалах після удару
};

// Ведмедик
const vedmedyk = {
    x: SHYRYNA / 2 - 35,
    y: VYSOTA - 76,
    shyryna: 70,
    vysota: 76,
    krok: 7              // на скільки пікселів зсувається за один кадр
};

// Масиви
let predmety = [];       // подарунки й бурульки, що падають
let napysy = [];         // написи "+1", "+5", "−1", які спливають
let snizhynky = [];      // сніжинки на фоні

// Кольори коробок подарунків
const koloryPodarunkiv = ["#8b1e3f", "#1f5f4e", "#24345e", "#5a2a6e"];

// Які клавіші/кнопки зараз натиснуті
let vlivo = false;
let vpravo = false;

// Найкращий результат беремо з пам'яті браузера
let rekord = Number(localStorage.getItem("rekordPodarunky")) || 0;
document.getElementById("rekord").innerHTML = rekord;


// ===== 3. Сніг на фоні =====
for (let i = 0; i < 45; i++) {
    snizhynky.push({
        x: Math.random() * SHYRYNA,
        y: Math.random() * VYSOTA,
        rozmir: Math.random() * 2 + 0.5,
        shvydkist: Math.random() * 0.6 + 0.2
    });
}

function malyuvatySnig() {
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    for (let i = 0; i < snizhynky.length; i++) {
        const s = snizhynky[i];
        s.y = s.y + s.shvydkist;
        if (s.y > VYSOTA) {          // сніжинка впала — повертаємо її нагору
            s.y = 0;
            s.x = Math.random() * SHYRYNA;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.rozmir, 0, Math.PI * 2);
        ctx.fill();
    }
}


// ===== 4. Функції малювання =====

// Фон поля
function malyuvatyFon() {
    const gradient = ctx.createLinearGradient(0, 0, 0, VYSOTA);
    gradient.addColorStop(0, "#151a2e");
    gradient.addColorStop(1, "#0b0d17");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, SHYRYNA, VYSOTA);

    // Тонка золота лінія "підлоги"
    ctx.fillStyle = "rgba(212, 175, 55, 0.35)";
    ctx.fillRect(0, VYSOTA - 2, SHYRYNA, 2);
}

// Ведмедик — золота фігурка, як ялинкова прикраса
function malyuvatyVedmedyka() {
    const cx = vedmedyk.x + vedmedyk.shyryna / 2;   // центр по горизонталі
    const y = vedmedyk.y;

    // Золотий градієнт для фігурки
    const zoloto = ctx.createLinearGradient(0, y, 0, y + vedmedyk.vysota);
    zoloto.addColorStop(0, "#fbe7a1");
    zoloto.addColorStop(0.5, "#d4af37");
    zoloto.addColorStop(1, "#8a6a1f");

    ctx.save();
    ctx.shadowColor = "rgba(245, 215, 122, 0.6)";   // м'яке сяйво навколо
    ctx.shadowBlur = 18;
    ctx.fillStyle = zoloto;

    // Тулуб (видно лише верхню частину)
    ctx.beginPath();
    ctx.ellipse(cx, y + 72, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Вушка
    ctx.beginPath();
    ctx.arc(cx - 19, y + 12, 10, 0, Math.PI * 2);
    ctx.arc(cx + 19, y + 12, 10, 0, Math.PI * 2);
    ctx.fill();

    // Голова
    ctx.beginPath();
    ctx.arc(cx, y + 30, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Внутрішня частина вушок
    ctx.fillStyle = "#8a6a1f";
    ctx.beginPath();
    ctx.arc(cx - 19, y + 12, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 19, y + 12, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Мордочка
    ctx.fillStyle = "#fdf1c8";
    ctx.beginPath();
    ctx.ellipse(cx, y + 37, 10, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Носик і очі
    ctx.fillStyle = "#1a1408";
    ctx.beginPath();
    ctx.ellipse(cx, y + 33.5, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 8, y + 25, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 8, y + 25, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Метелик (бабочка) на шиї
    ctx.fillStyle = "#8b1e3f";
    ctx.beginPath();
    ctx.moveTo(cx, y + 56);
    ctx.lineTo(cx - 12, y + 50);
    ctx.lineTo(cx - 12, y + 62);
    ctx.closePath();
    ctx.moveTo(cx, y + 56);
    ctx.lineTo(cx + 12, y + 50);
    ctx.lineTo(cx + 12, y + 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f5d77a";
    ctx.beginPath();
    ctx.arc(cx, y + 56, 3, 0, Math.PI * 2);
    ctx.fill();
}

// Подарунок: коробка, золота стрічка і бантик
function malyuvatyPodarunok(p) {
    const r = p.rozmir;
    let korobka = p.kolir;
    let strichka = "#f5d77a";
    if (p.zolotyj) {                 // золотий подарунок — навпаки
        korobka = "#d4af37";
        strichka = "#fdf6e3";
    }

    ctx.save();
    if (p.zolotyj) {
        ctx.shadowColor = "#f5d77a";
        ctx.shadowBlur = 20;
    }
    ctx.fillStyle = korobka;
    ctx.fillRect(p.x, p.y + 8, r, r - 8);
    ctx.restore();

    // Кришка трохи ширша
    ctx.fillStyle = korobka;
    ctx.fillRect(p.x - 2, p.y + 6, r + 4, 7);

    // Стрічки
    ctx.fillStyle = strichka;
    ctx.fillRect(p.x + r / 2 - 3, p.y + 6, 6, r - 6);
    ctx.fillRect(p.x - 2, p.y + 8, r + 4, 3);

    // Бантик з двох петельок
    ctx.strokeStyle = strichka;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(p.x + r / 2 - 6, p.y + 3, 6, 3.5, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(p.x + r / 2 + 6, p.y + 3, 6, 3.5, 0.4, 0, Math.PI * 2);
    ctx.stroke();
}

// Бурулька: льодяний трикутник вістрям донизу
function malyuvatyBurulku(p) {
    const led = ctx.createLinearGradient(0, p.y, 0, p.y + p.rozmir);
    led.addColorStop(0, "#eaf6ff");
    led.addColorStop(1, "rgba(150, 200, 235, 0.25)");

    ctx.fillStyle = led;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.shyryna, p.y);
    ctx.lineTo(p.x + p.shyryna / 2, p.y + p.rozmir);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 1;
    ctx.stroke();
}

// Написи "+1", "−1", що піднімаються і зникають
function malyuvatyNapysy() {
    ctx.font = "600 22px 'Playfair Display', Georgia, serif";
    ctx.textAlign = "center";
    for (let i = napysy.length - 1; i >= 0; i--) {
        const n = napysy[i];
        ctx.globalAlpha = n.zhyttya / 40;
        ctx.fillStyle = n.kolir;
        ctx.fillText(n.tekst, n.x, n.y);
        ctx.globalAlpha = 1;
        n.y = n.y - 1;
        n.zhyttya = n.zhyttya - 1;
        if (n.zhyttya <= 0) {
            napysy.splice(i, 1);     // видаляємо напис з масиву
        }
    }
}


// ===== 5. Логіка гри =====

// Створює новий предмет угорі поля
function stvorytyPredmet() {
    // Чим вищий рівень, тим більше бурульок (але не більше 40%)
    let shansBurulky = 0.2 + gra.riven * 0.03;
    if (shansBurulky > 0.4) {
        shansBurulky = 0.4;
    }

    if (Math.random() < shansBurulky) {
        predmety.push({
            typ: "burulka",
            x: Math.random() * (SHYRYNA - 20),
            y: -45,
            shyryna: 18,
            rozmir: 42,
            shvydkist: gra.shvydkist + Math.random() * 1.5
        });
    } else {
        const kolir = koloryPodarunkiv[Math.floor(Math.random() * koloryPodarunkiv.length)];
        predmety.push({
            typ: "podarunok",
            x: Math.random() * (SHYRYNA - 40) + 2,
            y: -40,
            shyryna: 34,
            rozmir: 34,
            kolir: kolir,
            zolotyj: Math.random() < 0.1,          // 10% подарунків — золоті
            shvydkist: gra.shvydkist + Math.random()
        });
    }
}

// Перевіряє, чи предмет торкнувся ведмедика (перетин прямокутників)
function zitknennya(p) {
    return p.x < vedmedyk.x + vedmedyk.shyryna - 8 &&
           p.x + p.shyryna > vedmedyk.x + 8 &&
           p.y + p.rozmir > vedmedyk.y + 6 &&
           p.y < vedmedyk.y + vedmedyk.vysota;
}

// Додає напис, що спливає
function dodatyNapys(tekst, x, y, kolir) {
    napysy.push({ tekst: tekst, x: x, y: y, kolir: kolir, zhyttya: 40 });
}

// Виводить показники на сторінку
function onovytyPanel() {
    document.getElementById("rakhunok").innerHTML = gra.rakhunok;
    document.getElementById("zhyttya").innerHTML = gra.zhyttya;
    document.getElementById("riven").innerHTML = gra.riven;
    document.getElementById("rekord").innerHTML = rekord;
}

// Рух ведмедика
function rukhatyVedmedyka() {
    if (vlivo) {
        vedmedyk.x = vedmedyk.x - vedmedyk.krok;
    }
    if (vpravo) {
        vedmedyk.x = vedmedyk.x + vedmedyk.krok;
    }
    // Не даємо вийти за межі поля
    if (vedmedyk.x < 0) {
        vedmedyk.x = 0;
    }
    if (vedmedyk.x > SHYRYNA - vedmedyk.shyryna) {
        vedmedyk.x = SHYRYNA - vedmedyk.shyryna;
    }
}

// Рух предметів і перевірка, що з ними сталося
function rukhatyPredmety() {
    // Перебираємо з кінця, бо будемо видаляти елементи з масиву
    for (let i = predmety.length - 1; i >= 0; i--) {
        const p = predmety[i];
        p.y = p.y + p.shvydkist;

        if (zitknennya(p)) {
            if (p.typ === "podarunok") {
                let ochky = 1;
                if (p.zolotyj) {
                    ochky = 5;
                }
                gra.rakhunok = gra.rakhunok + ochky;
                dodatyNapys("+" + ochky, p.x + 17, p.y, "#f5d77a");
            } else {
                gra.zhyttya = gra.zhyttya - 1;
                gra.spalakh = 12;
                dodatyNapys("−1", p.x + 9, p.y, "#ff8fa3");
            }
            predmety.splice(i, 1);
            onovytyPanel();
        } else if (p.y > VYSOTA) {
            predmety.splice(i, 1);   // предмет упав на підлогу — просто прибираємо
        }
    }
}

// Кожні 10 очок — новий рівень і більша швидкість
function perevirytyRiven() {
    const novyjRiven = Math.floor(gra.rakhunok / 10) + 1;
    if (novyjRiven > gra.riven) {
        gra.riven = novyjRiven;
        gra.shvydkist = gra.shvydkist + 0.4;
        dodatyNapys("Рівень " + gra.riven, SHYRYNA / 2, VYSOTA / 2, "#f5d77a");
        onovytyPanel();
    }
}

// Головний цикл: виконується приблизно 60 разів на секунду
function cykl() {
    if (gra.ide && !gra.pauza) {
        gra.lichylnyk++;

        // Новий предмет: спочатку раз на 50 кадрів, далі частіше
        let interval = 50 - gra.riven * 3;
        if (interval < 20) {
            interval = 20;
        }
        if (gra.lichylnyk % interval === 0) {
            stvorytyPredmet();
        }

        rukhatyVedmedyka();
        rukhatyPredmety();
        perevirytyRiven();

        if (gra.zhyttya <= 0) {
            kinetsGry();
        }
    }

    // Малюємо все заново в кожному кадрі
    malyuvatyFon();
    malyuvatySnig();
    for (let i = 0; i < predmety.length; i++) {
        if (predmety[i].typ === "podarunok") {
            malyuvatyPodarunok(predmety[i]);
        } else {
            malyuvatyBurulku(predmety[i]);
        }
    }
    malyuvatyVedmedyka();
    malyuvatyNapysy();

    // Червоний спалах після удару бурулькою
    if (gra.spalakh > 0) {
        ctx.fillStyle = "rgba(209, 73, 91, " + gra.spalakh / 40 + ")";
        ctx.fillRect(0, 0, SHYRYNA, VYSOTA);
        gra.spalakh--;
    }

    requestAnimationFrame(cykl);
}


// ===== 6. Старт, пауза, кінець гри =====

function pokazatyEkran(malyj, zagolovok, tekst, knopka) {
    document.getElementById("ekranMalyj").innerHTML = malyj;
    document.getElementById("ekranZagolovok").innerHTML = zagolovok;
    document.getElementById("ekranTekst").innerHTML = tekst;
    document.getElementById("knopkaEkran").innerHTML = knopka;
    ekran.classList.remove("skhovanyj");
}

function pochatyGru() {
    gra.rakhunok = 0;
    gra.zhyttya = 3;
    gra.riven = 1;
    gra.shvydkist = 2;
    gra.lichylnyk = 0;
    gra.spalakh = 0;
    gra.ide = true;
    gra.pauza = false;
    predmety = [];
    napysy = [];
    vedmedyk.x = SHYRYNA / 2 - vedmedyk.shyryna / 2;
    document.getElementById("knopkaPauza").innerHTML = "Пауза";
    ekran.classList.add("skhovanyj");
    onovytyPanel();
}

function pauza() {
    if (!gra.ide) {
        return;                      // якщо гра не йде, ставити на паузу нічого
    }
    gra.pauza = !gra.pauza;
    if (gra.pauza) {
        document.getElementById("knopkaPauza").innerHTML = "Продовжити";
        pokazatyEkran("Пауза", "Гру зупинено", "Рахунок: " + gra.rakhunok, "Продовжити");
    } else {
        document.getElementById("knopkaPauza").innerHTML = "Пауза";
        ekran.classList.add("skhovanyj");
    }
}

function kinetsGry() {
    gra.ide = false;
    let tekst = "Ваш рахунок: " + gra.rakhunok;
    if (gra.rakhunok > rekord) {
        rekord = gra.rakhunok;
        localStorage.setItem("rekordPodarunky", rekord);   // зберігаємо рекорд
        tekst = tekst + "<br>Це новий рекорд!";
    } else {
        tekst = tekst + "<br>Рекорд: " + rekord;
    }
    onovytyPanel();
    pokazatyEkran("Кінець гри", "Святковий підсумок", tekst, "Грати знову");
}

// Кнопка на екрані-повідомленні: або старт, або продовження після паузи
function knopkaEkranu() {
    if (gra.pauza) {
        pauza();
    } else {
        pochatyGru();
    }
}


// ===== 7. Події =====

document.getElementById("knopkaStart").addEventListener("click", function () {
    if (!gra.ide) {
        pochatyGru();
    }
});
document.getElementById("knopkaPauza").addEventListener("click", pauza);
document.getElementById("knopkaZnovu").addEventListener("click", pochatyGru);
document.getElementById("knopkaEkran").addEventListener("click", knopkaEkranu);

// Клавіатура
document.addEventListener("keydown", function (podiya) {
    if (podiya.key === "ArrowLeft") {
        vlivo = true;
    }
    if (podiya.key === "ArrowRight") {
        vpravo = true;
    }
    if (podiya.key === " ") {
        podiya.preventDefault();     // щоб пробіл не прокручував сторінку
        pauza();
    }
});

document.addEventListener("keyup", function (podiya) {
    if (podiya.key === "ArrowLeft") {
        vlivo = false;
    }
    if (podiya.key === "ArrowRight") {
        vpravo = false;
    }
});

// Кнопки ◀ ▶ для телефона: рухаємось, поки кнопку тримають
const knopkaLivoruch = document.getElementById("knopkaLivoruch");
const knopkaPravoruch = document.getElementById("knopkaPravoruch");

knopkaLivoruch.addEventListener("pointerdown", function () { vlivo = true; });
knopkaLivoruch.addEventListener("pointerup", function () { vlivo = false; });
knopkaLivoruch.addEventListener("pointerleave", function () { vlivo = false; });
knopkaPravoruch.addEventListener("pointerdown", function () { vpravo = true; });
knopkaPravoruch.addEventListener("pointerup", function () { vpravo = false; });
knopkaPravoruch.addEventListener("pointerleave", function () { vpravo = false; });

// Рух пальцем по полю: ведмедик іде за пальцем
polotno.addEventListener("touchmove", function (podiya) {
    const ramka = polotno.getBoundingClientRect();
    const masshtab = SHYRYNA / ramka.width;     // полотно на екрані може бути меншим
    const palecX = (podiya.touches[0].clientX - ramka.left) * masshtab;
    vedmedyk.x = palecX - vedmedyk.shyryna / 2;
});


// Запускаємо малювання (гра почнеться після натискання "Почати гру")
cykl();
