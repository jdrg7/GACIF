import { Tomas } from "../../components/ui/Tomas";
import { TomasWelcomeTips } from "../../components/home/TomasWelcomeTips";

export function HomePage() {
  return (
    <main className="flex min-h-full items-center justify-center overflow-hidden bg-white px-5 py-8 sm:px-8 lg:px-10">
      <div className="grid w-full max-w-6xl grid-cols-1 items-center gap-2 sm:gap-5 lg:grid-cols-[minmax(300px,0.78fr)_minmax(0,1.22fr)] lg:gap-8">
        <section
          aria-label="Tomás da la bienvenida"
          className="relative mx-auto h-[400px] w-full max-w-[390px] sm:h-[450px] lg:h-[500px]">
          <div
            className="pointer-events-none absolute bottom-3 left-1/2 h-52 w-64 -translate-x-1/2 rounded-full bg-brand-green/45 blur-3xl"
            aria-hidden="true"
          />
          <TomasWelcomeTips className="tomas-speech-bubble--anchored absolute bottom-[228px] left-1/2 z-20 w-[min(330px,88vw)] -translate-x-1/2 sm:bottom-[274px] lg:bottom-[324px]" />
          <Tomas
            size="lg"
            className="absolute bottom-0 left-1/2 z-10 !h-[240px] max-h-[240px] -translate-x-1/2 drop-shadow-[0_18px_22px_rgba(29,29,29,0.16)] sm:!h-[280px] sm:max-h-[280px] lg:!h-[330px] lg:max-h-[330px]"
          />
        </section>

        <section
          aria-label="Logo GACI"
          className="flex min-h-[220px] items-center justify-center sm:min-h-[280px] lg:min-h-[460px]">
          <img
            src="/images/gaci-logo.png"
            alt="GACI — Gestión Automatizada de Costos de Importación"
            className="h-auto w-full max-w-[640px] object-contain"
          />
        </section>
      </div>
    </main>
  );
}
