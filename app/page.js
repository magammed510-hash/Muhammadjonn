"use client";
import { useState, useEffect, useRef } from "react";
import {
  ShoppingBasket,
  Search,
  Plus,
  Minus,
  History,
  X,
  Sun,
  Moon,
  Store,
  ArrowUpRight,
} from "lucide-react";
import products from "./products.json";
import { line, money } from "./catalog";
const categories = {
  all: "Ҳама",
  grocery: "Хӯрокворӣ",
  drinks: "Нӯшокиҳо",
  sweets: "Шириниҳо",
};
function Card({ p, add }) {
  const [v, V] = useState(0),
    [f, F] = useState(0),
    a = p.variants[v];
  return (
    <article>
      <div className="photo">
        <img src={"/" + p.id + ".jpg"} alt={p.name} />
        {a.oldPrice && (
          <small>−{Math.round(100 - (100 * a.price) / a.oldPrice)}%</small>
        )}
      </div>
      <h3>{p.name}</h3>
      <div className="options">
        {p.variants.map((b, i) => (
          <button key={i} className={i === v ? "on" : ""} onClick={() => V(i)}>
            {b.label}
          </button>
        ))}
      </div>
      {!!p.flavors.length && (
        <select
          aria-label="Намуд"
          value={f}
          onChange={(e) => F(+e.target.value)}
        >
          {p.flavors.map((b, i) => (
            <option key={i} value={i}>
              {b.value}
            </option>
          ))}
        </select>
      )}
      <footer>
        <b>
          {a.oldPrice && <del>{a.oldPrice} сом</del>}
          {a.price} сом
        </b>
        <button
          className="green"
          aria-label={"Илова " + p.name}
          onClick={() => add({ id: p.id, v, f, q: 1 })}
        >
          <Plus />
        </button>
      </footer>
    </article>
  );
}
function validate(data) {
  if (
    !Array.isArray(data) ||
    data.some(
      (o) =>
        !o ||
        typeof o.id !== "string" ||
        typeof o.products !== "string" ||
        typeof o.date !== "string" ||
        !Number.isFinite(+o.total),
    )
  )
    throw Error();
  return data;
}
const historyKey = "market_all_orders";
export default function Home() {
  const [cat, C] = useState("all"),
    [query, Q] = useState(""),
    [cart, B] = useState([]),
    [dark, D] = useState(false),
    [orders, O] = useState([]),
    [mode, M] = useState(""),
    [busy, S] = useState(false),
    [link, L] = useState(""),
    [warning, W] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    try {
      D(localStorage.dark_theme === "true");
      const saved = JSON.parse(localStorage.rahimov_cart || "[]");
      saved.forEach(line);
      B(saved);
      O(validate(JSON.parse(localStorage.getItem(historyKey) ?? "[]")));
    } catch {
      W("Хондани маълумоти маҳаллӣ имкон надошт.");
    }
  }, []);
  function save(k, value) {
    try {
      localStorage.setItem(k, JSON.stringify(value));
    } catch {
      W("Сабт дар браузер имкон надошт.");
    }
  }
  function update(item, delta) {
    const next = cart.map((a) => ({ ...a }));
    const found = next.find(
      (a) => a.id === item.id && a.v === item.v && a.f === item.f,
    );
    if (found) found.q = Math.min(99, found.q + delta);
    else next.push(item);
    const list = next.filter((a) => a.q > 0);
    B(list);
    save("rahimov_cart", list);
    L("");
  }
  function open(m) {
    M(m);
    ref.current.showModal();
  }
  function merge(data) {
    const current = validate(
      JSON.parse(localStorage.getItem(historyKey) ?? "[]"),
    );
    const merged = [
      ...current,
      ...validate(data).filter((a) => !current.some((b) => b.id === a.id)),
    ];
    localStorage.setItem(historyKey, JSON.stringify(merged));
    O(merged);
  }
  async function checkout(e) {
    e.preventDefault();
    const { name, phone, address } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    S(true);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cart),
      });
      if (!res.ok) throw Error();
      const { products, total } = await res.json();
      L(
        "https://wa.me/992900210802?text=" +
          encodeURIComponent(
            [name, phone, address, products, "Ҳамагӣ " + total + " сом"].join(
              "\n",
            ),
          ),
      );
      try {
        merge([
          {
            id: "ORD-" + Date.now(),
            name,
            phone,
            address,
            products,
            total,
            date: new Date().toLocaleString(),
            status: "draft",
          },
        ]);
      } catch {
        alert("Таърих сабт нашуд. Маълумоти пешина ҳифз шуд.");
      }
    } catch {
      alert("Нархро санҷида натавонистем. Боз кӯшиш кунед.");
    } finally {
      S(false);
    }
  }
  const filtered = products.filter(
    (p) =>
      (cat === "all" || cat === p.category) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className={dark ? "dark" : ""}>
      <main>
        <header>
          <strong>
            <Store /> Раҳимов
          </strong>
          <label>
            <Search />
            <input
              type="search"
              placeholder="Ҷустуҷӯи маҳсулот"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
          </label>
          <button
            aria-label="Ранги саҳифа"
            onClick={() => {
              D(!dark);
              save("dark_theme", !dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button aria-label="Таърих" onClick={() => open("Таърих")}>
            <History />
          </button>
          <button className="green" onClick={() => open("Сабад")}>
            <ShoppingBasket /> Сабад · {cart.reduce((n, a) => n + a.q, 0)}
          </button>
        </header>
        {warning && <p>{warning}</p>}
        <section>
          <span>SUPERMARKET / РАҲИМОВ</span>
          <h1>
            Хариди ҳаррӯза
            <br />
            аз хона
          </h1>
          <a href="https://wa.me/992900210802">
            Тамос дар WhatsApp <ArrowUpRight />
          </a>
        </section>
        <nav>
          {Object.entries(categories).map(([k, title]) => (
            <button
              key={k}
              className={cat === k ? "green" : ""}
              onClick={() => C(k)}
            >
              {title}
            </button>
          ))}
        </nav>
        <h2>
          {cat === "all" ? "Ҳамаи маҳсулот" : categories[cat]} ·{" "}
          {filtered.length}
        </h2>
        <div className="grid">
          {filtered.map((p) => (
            <Card key={p.id} p={p} add={(a) => update(a, 1)} />
          ))}
        </div>
        {!filtered.length && <p>Маҳсулот ёфт нашуд.</p>}
        <dialog ref={ref}>
          <footer>
            <h2>{mode}</h2>
            <button aria-label="Пӯшидан" onClick={() => ref.current.close()}>
              <X />
            </button>
          </footer>
          {mode === "Таърих" ? (
            <>
              <p>Таърихи ин браузер</p>
              <label>
                Ворид кардани таърих
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    try {
                      const file = e.target.files[0];
                      if (file.size > 5000000) throw Error();
                      merge(JSON.parse(await file.text()));
                    } catch {
                      alert("Файл ворид нашуд.");
                    }
                  }}
                />
              </label>
              {orders
                .slice()
                .reverse()
                .map((o, i) => (
                  <p key={i}>
                    {o.date} ·{" "}
                    {o.status === "draft" ? "Лоиҳа" : String(o.status ?? "")}
                    <br />
                    {o.products}
                    <br />
                    <b>{+o.total} сом</b>
                  </p>
                ))}
            </>
          ) : !cart.length ? (
            <p>Сабад холӣ аст.</p>
          ) : (
            <>
              {cart.map((a, i) => (
                <footer key={i}>
                  <div>
                    {line(a).title}
                    <br />
                    {money(line(a).amount)}
                  </div>
                  <button
                    disabled={busy}
                    aria-label="Кам"
                    onClick={() => update(a, -1)}
                  >
                    <Minus />
                  </button>
                  {a.q}
                  <button
                    disabled={busy}
                    aria-label="Зиёд"
                    onClick={() => update(a, 1)}
                  >
                    <Plus />
                  </button>
                </footer>
              ))}
              <h3>
                Ҳамагӣ {money(cart.reduce((n, a) => n + line(a).amount, 0))}
              </h3>
              <form onSubmit={checkout} onChange={() => L("")}>
                <input required name="name" placeholder="Ном" maxLength="60" />
                <input
                  required
                  name="phone"
                  type="tel"
                  placeholder="Телефон"
                  pattern="[+]?[0-9 ]{9,16}"
                />
                <input
                  required
                  name="address"
                  placeholder="Суроға"
                  maxLength="160"
                />
                {link ? (
                  <a
                    className="green"
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ирсол дар WhatsApp ↗
                  </a>
                ) : (
                  <button disabled={busy} className="green">
                    Омода кардани фармоиш
                  </button>
                )}
                <small>
                  Лоиҳа дар ин браузер мемонад. Ирсолро дар WhatsApp тасдиқ
                  кунед.
                </small>
              </form>
            </>
          )}
        </dialog>
      </main>
    </div>
  );
}
