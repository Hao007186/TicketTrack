/** FareWatch 字標。onDark 用在深色底（導覽列、首頁主視覺），否則用在淺色底。 */
export function Wordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="font-latin text-[26px] leading-none font-semibold tracking-[0.08em]">
      <span className={onDark ? "text-on-night" : "text-night"}>Fare</span>
      <span className={onDark ? "text-gold" : "text-hit"}>Watch</span>
    </span>
  );
}
