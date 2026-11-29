import { useEffect, useState } from "react";
import {
  Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend,
  RadialLinearScale, PointElement, LineElement, Filler,
} from "chart.js";
import { Bar, Doughnut, Radar } from "react-chartjs-2";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, RadialLinearScale, PointElement, LineElement, Filler);

function useTokens() {
  const [t, setT] = useState({ c1: "#7c5cff", c2: "#5b8cff", c3: "#34d399", c4: "#fbbf24", c5: "#f472b6", fg: "#ddd", grid: "rgba(255,255,255,.08)" });
  useEffect(() => {
    const s = getComputedStyle(document.documentElement);
    const g = (n: string) => s.getPropertyValue(n).trim();
    setT({ c1: g("--chart-1"), c2: g("--chart-2"), c3: g("--chart-3"), c4: g("--chart-4"), c5: g("--chart-5"), fg: g("--muted-foreground"), grid: g("--border") });
  }, []);
  return t;
}

export function ScoresBarChart({ labels, values }: { labels: string[]; values: number[] }) {
  const t = useTokens();
  return (
    <Bar
      data={{ labels, datasets: [{ label: "Score", data: values, backgroundColor: [t.c1, t.c2, t.c3, t.c4, t.c5], borderRadius: 8 }] }}
      options={{
        responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: { y: { min: 0, max: 100, ticks: { color: t.fg }, grid: { color: t.grid } }, x: { ticks: { color: t.fg }, grid: { display: false } } },
      }}
    />
  );
}

export function SkillsDoughnut({ labels, values }: { labels: string[]; values: number[] }) {
  const t = useTokens();
  return (
    <Doughnut
      data={{ labels, datasets: [{ data: values, backgroundColor: [t.c1, t.c2, t.c3, t.c5], borderWidth: 0 }] }}
      options={{ responsive: true, maintainAspectRatio: false, cutout: "65%", plugins: { legend: { position: "bottom", labels: { color: t.fg } } } }}
    />
  );
}

export function ScoresRadar({ labels, values }: { labels: string[]; values: number[] }) {
  const t = useTokens();
  return (
    <Radar
      data={{ labels, datasets: [{ label: "Score", data: values, borderColor: t.c1, backgroundColor: "rgba(124,92,255,0.25)", pointBackgroundColor: t.c2 }] }}
      options={{
        responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: t.grid }, angleLines: { color: t.grid }, pointLabels: { color: t.fg } } },
      }}
    />
  );
}

export function TrendBar({ labels, values }: { labels: string[]; values: number[] }) {
  const t = useTokens();
  return (
    <Bar
      data={{ labels, datasets: [{ label: "Overall score", data: values, backgroundColor: t.c2, borderRadius: 6 }] }}
      options={{
        responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: { y: { min: 0, max: 100, ticks: { color: t.fg }, grid: { color: t.grid } }, x: { ticks: { color: t.fg }, grid: { display: false } } },
      }}
    />
  );
}
