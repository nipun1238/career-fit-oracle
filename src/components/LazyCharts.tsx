import { lazy, Suspense, type ComponentProps } from "react";
import { ClientOnly } from "@tanstack/react-router";

const Mod = {
  ScoresBarChart: lazy(() => import("./Charts").then((m) => ({ default: m.ScoresBarChart }))),
  SkillsDoughnut: lazy(() => import("./Charts").then((m) => ({ default: m.SkillsDoughnut }))),
  ScoresRadar: lazy(() => import("./Charts").then((m) => ({ default: m.ScoresRadar }))),
  TrendBar: lazy(() => import("./Charts").then((m) => ({ default: m.TrendBar }))),
};
type P = ComponentProps<typeof Mod.ScoresBarChart>;
const fallback = <div className="size-full animate-pulse rounded-xl bg-muted/50" />;

export function Chart({ kind, ...p }: P & { kind: keyof typeof Mod }) {
  const C = Mod[kind];
  return (
    <ClientOnly fallback={fallback}>
      <Suspense fallback={fallback}>
        <C {...p} />
      </Suspense>
    </ClientOnly>
  );
}
