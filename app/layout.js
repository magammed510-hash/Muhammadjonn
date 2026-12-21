import "./style.css";
export const metadata = {
  title: "Раҳимов • SuperMarket",
  description: "Маҳсулотро интихоб кунед ва тавассути WhatsApp фармоиш диҳед.",
};
export default function Layout({ children }) {
  return (
    <html lang="tg">
      <body>{children}</body>
    </html>
  );
}
