import { line, money } from "../../catalog";
export async function POST(req) {
  try {
    if (req.headers.get("content-type") !== "application/json" || !req.body)
      throw Error();
    let size = 0,
      body = "";
    for await (const chunk of req.body) {
      size += chunk.length;
      if (size > 8192) throw Error();
      body += Buffer.from(chunk).toString();
    }
    const items = JSON.parse(body);
    if (!Array.isArray(items) || !items.length || items.length > 40)
      throw Error();
    let total = 0;
    const products = items
      .map((item) => {
        const { title, amount } = line(item);
        total += amount;
        return title + " × " + item.q + " — " + money(amount);
      })
      .join("\n");
    return Response.json({ products, total: total / 100 });
  } catch {
    return Response.json({ error: "Invalid cart" }, { status: 400 });
  }
}
