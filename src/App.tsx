import { useEffect, useState } from "react";

import Preloader from "./components/Preloader";
import Motion from "./components/Motion";
import Navbar from "./components/Navbar";
import Cursor from "./components/Cursor";
import Hero from "./components/Hero";

import Learn from "./sections/Learn";
import Build from "./sections/Build";
import Explore from "./sections/Explore";
import Evolve from "./sections/Evolve";

import {
  destroySmoothScroll,
  initSmoothScroll,
  lockScroll,
  prefersReducedMotion,
  refreshScrollTriggers,
  scrollToTarget,
} from "./lib/scroll";

export default function App() {
  const [booted, setBooted] = useState(
    () => prefersReducedMotion(),
  );

  useEffect(() => {
    const reduced = prefersReducedMotion();

    const previous =
      window.history.scrollRestoration;

    if (!reduced) {
      initSmoothScroll();
    }

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    return () => {
      if (!reduced) {
        destroySmoothScroll();
      }

      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = previous;
      }
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    lockScroll(!booted);

    root.classList.toggle(
      "is-booting",
      !booted,
    );

    return () => {
      lockScroll(false);

      root.classList.remove("is-booting");
    };
  }, [booted]);

  useEffect(() => {
    if (!booted) return;

    let active = true;

    const refresh = () => {
      if (active) {
        refreshScrollTriggers();
      }
    };

    const timers = [
      320,
      1200,
      2600,
    ].map((delay) =>
      window.setTimeout(refresh, delay),
    );

    window.addEventListener("load", refresh);

    document.fonts?.ready
      .then(refresh)
      .catch(() => undefined);

    const id = window.location.hash.slice(1);

    const target = id
      ? document.getElementById(id)
      : null;

    if (target) {
      timers.push(
        window.setTimeout(
          () => scrollToTarget(target, -60),
          520,
        ),
      );
    }

    return () => {
      active = false;

      timers.forEach((timer) =>
        window.clearTimeout(timer),
      );

      window.removeEventListener(
        "load",
        refresh,
      );
    };
  }, [booted]);

  return (
    <>
      {!booted && (
        <Preloader
          onDone={() => setBooted(true)}
        />
      )}

      <a
        className="sr-only"
        href="#main"
      >
        Skip to content
      </a>

      <Cursor />

      {booted && <Motion />}

      <Navbar />

      <main id="main">
        <Hero booted={booted} />

        <Learn />

        <Build />

        <Explore />

        <Evolve />
      </main>
    </>
  );
}