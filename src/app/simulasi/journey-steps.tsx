import Link from "next/link";

import { JOURNEY_STEPS, SIMULATION_PATH, simulationHref } from "@/lib/simulation/order-journey";

import styles from "./simulasi.module.css";

/** The five steps of the walkthrough; each one is a link, so it can be shown in any order. */
export function JourneySteps({ current, design }: { current: (typeof JOURNEY_STEPS)[number]["label"]; design?: string }) {
  return (
    <nav aria-label="Langkah simulasi">
      <ol className={styles.steps}>
        {JOURNEY_STEPS.map((step, index) => (
          <li key={step.label}>
            <Link
              href={simulationHref(step.path.slice(SIMULATION_PATH.length), { desain: design })}
              aria-current={step.label === current ? "step" : undefined}
            >
              <span>{index + 1}</span>{step.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
