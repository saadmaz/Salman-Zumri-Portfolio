import { mountCrowd } from "../src/lib/crowd";

mountCrowd(document.querySelector<HTMLCanvasElement>(".crowd canvas")!);

document.querySelector(".theme-toggle")!.addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the theme then lasts for this visit only.
  }
});
