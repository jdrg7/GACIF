import { Tomas } from "../../components/ui/Tomas";
import { TomasWelcomeTips } from "../../components/home/TomasWelcomeTips";

/** Variante visual: logo centrado y Tomás como acompañante pequeño a un costado. */
export function HomePageConcept() {
  return (
    <main className="flex min-h-full items-center justify-center bg-white px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
      <div className="relative flex min-h-[600px] w-full max-w-6xl flex-col items-center justify-center sm:min-h-[640px] xl:min-h-[600px]">
        <img
          src="/images/gaci-logo.png"
          alt="GACI — Gestión Automatizada de Costos de Importación"
          className="h-auto w-[min(680px,88vw)] -translate-y-8 object-contain sm:-translate-y-10 xl:w-[700px] xl:translate-y-0"
        />

        <section
          aria-label="Tomás da la bienvenida"
          className="relative mt-1 h-[330px] w-full max-w-[320px] sm:h-[360px] xl:absolute xl:bottom-0 xl:right-0 xl:mt-0 xl:h-[380px] xl:w-[200px] xl:max-w-none">
          <div
            className="pointer-events-none absolute bottom-1 left-1/2 h-40 w-48 -translate-x-1/2 rounded-full bg-brand-green/35 blur-3xl"
            aria-hidden="true"
          />
          <TomasWelcomeTips className="tomas-speech-bubble--anchored absolute bottom-[214px] left-1/2 z-20 w-[min(290px,86vw)] -translate-x-1/2 xl:bottom-[236px] xl:left-auto xl:right-0 xl:w-[220px] xl:translate-x-0" />
          <Tomas
            size="md"
            className="absolute bottom-0 left-1/2 z-10 !h-[205px] max-h-[205px] -translate-x-1/2 drop-shadow-[0_14px_18px_rgba(29,29,29,0.14)] sm:!h-[225px] sm:max-h-[225px] xl:!h-[245px] xl:max-h-[245px]"
          />
        </section>
      </div>
    </main>
  );
}
